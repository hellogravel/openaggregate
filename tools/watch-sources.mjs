// Read public documents only. Cache fingerprints, never the publications. Node 22.
// node tools/watch-sources.mjs --out /path/to/watch [--inventory-only] [--id src-…] [--limit 5]
// Restore state.json before each run. --refresh bypasses validators. --strict exits
// 2 on a change or error after writing the reports. Operational failures exit 1.
import { createHash } from 'node:crypto';
import { lookup } from 'node:dns';
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { get } from 'node:https';
import { BlockList, isIP } from 'node:net';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { DIAGRAMS } from '../site/src/data/diagrams.js';
import { PROJECTS } from '../site/src/data/projects.js';
import { UPDATES } from '../site/src/data/updates.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => readFileSync(join(root, path), 'utf8');
const hash = text => createHash('sha256').update(text).digest('hex');
const month = 28 * 86400_000;
const denied = /(^|\.)(astm\.org|aashto\.org|store\.transportation\.org|csagroup\.org|bsigroup\.com|iso\.org|standards\.org\.au)$/i;
const copies = new Set(['archive.lib.msu.edu', 'www.kcare.k-state.edu']);

export function inventory() {
  const { sources } = JSON.parse(read('data/sources.json'));
  const { standards } = JSON.parse(read('data/standards.json'));
  const byId = new Map(sources.map(s => [s.id, s.url]));
  const entries = new Map();
  const unavailable = [];
  // Deduplicate by document, not record ID. Some sources and standards with
  // the same ID point at different documents, and PDFs have page fragments.
  function add(raw, type, id, title, skip) {
    if (!raw) {
      unavailable.push({ type, id, title, reason: skip || 'no URL' });
      return;
    }
    const u = new URL(raw);
    u.hash = '';
    const url = u.href;
    const item = entries.get(url) || { url, references: [] };
    if (!item.references.some(ref => ref.type === type && ref.id === id && ref.title === title)) {
      item.references.push({ type, id, title });
    }
    const reason = skip || (copies.has(u.hostname) ? 'third-party copy' :
      denied.test(u.hostname) || /\b(?:AASHTO|ASTM)\b/i.test(title) ? 'restricted' : null);
    if (reason) item.skip = reason;
    entries.set(url, item);
  }
  for (const s of sources) {
    add(s.url, 'source', s.id, s.title);
    if (s.mirror_url) add(s.mirror_url, 'mirror', s.id, s.title, 'mirror');
  }
  for (const s of standards) add(s.url, 'standard', s.id, s.title, s.access === 'free' ? null : s.access || 'unknown');
  for (const p of PROJECTS) add(p.source.url, 'project', p.slug, p.source.name);
  for (const d of DIAGRAMS) {
    const guides = new Set([d.guide, ...(d.layers || []).map(layer => layer.guide)]);
    for (const guide of guides) if (guide) add(guide, 'diagram', d.slug, d.short);
  }
  for (const u of UPDATES) {
    for (const [label, ref] of u.references) {
      add(byId.get(ref) || ref, 'update', u.slug, label);
    }
  }
  // The gallery and diagram package also cite guides outside the registry.
  for (const [, label, url] of read('gallery/SOURCES.md').matchAll(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g)) {
    add(url, 'gallery', 'gallery-' + hash(url).slice(0, 10), label);
  }
  for (const [url] of read('packages/diagrams/src/specs.ts').matchAll(/https?:\/\/[^\s]+/g)) {
    add(url, 'diagram-specs', 'diagram-' + hash(url).slice(0, 10), 'packages/diagrams/src/specs.ts');
  }
  // Follow the publication indexes too. A new edition may have a new URL.
  const pilot = JSON.parse(read('docs/earn-the-answer/data/2026-12-22-firecrawl-pilot.json'));
  for (const { body } of pilot) {
    for (const target of body.targets) for (const url of target.urls) {
      add(url, 'publisher', 'publisher-' + hash(url).slice(0, 10), body.name);
    }
  }
  const all = [...entries.values()].sort((a,b) => a.url.localeCompare(b.url));
  return { targets: all.filter(x => !x.skip), skipped: all.filter(x => x.skip), unavailable };
}

// Restrict connections to public HTTPS. Check the address used by the socket
// itself, including after a redirect. Restrict redirects to the same publisher.
const blocked = new BlockList();
for (const cidr of ['0.0.0.0/8','10.0.0.0/8','100.64.0.0/10','127.0.0.0/8','169.254.0.0/16',
  '172.16.0.0/12','192.0.0.0/24','192.0.2.0/24','192.168.0.0/16','198.18.0.0/15',
  '198.51.100.0/24','203.0.113.0/24','224.0.0.0/3']) {
  const [ip, bits] = cidr.split('/');
  blocked.addSubnet(ip, Number(bits));
}
function publicLookup(host, options, callback) {
  lookup(host, { family: 4 }, (err, ip) => {
    if (err) return callback(err);
    if (blocked.check(ip)) return callback(new Error('Non-public address refused'));
    callback(null, ip, 4);
  });
}

function request(url, headers, signal) {
  return new Promise((resolve, reject) => {
    get(url, { headers, signal, agent: false, family: 4, lookup: publicLookup }, resolve).on('error', reject);
  });
}

function allowed(url, original) {
  if (url.protocol !== 'https:' || url.username || url.password || url.port ||
      isIP(url.hostname) || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(url.hostname) ||
      denied.test(url.hostname) || copies.has(url.hostname) ||
      url.hostname.replace(/^www\./,'') !== original.hostname.replace(/^www\./,'')) {
    throw new Error('Blocked URL or cross-host redirect');
  }
}

async function fingerprint(res, expected) {
  const digest = createHash('sha256');
  const rendered = [];
  let size = 0;
  let start = Buffer.alloc(0), end = Buffer.alloc(0);
  const type = (res.headers['content-type'] || '').split(';')[0].toLowerCase();
  if (res.headers['content-encoding'] && res.headers['content-encoding'] !== 'identity') throw new Error('Unexpected encoding');
  for await (const chunk of res) {
    size += chunk.length;
    if (size > 160 * 1024 ** 2) throw new Error('Document exceeds 160 MiB');
    if (start.length < 1024) start = Buffer.concat([start,chunk.subarray(0,1024)]).subarray(0,1024);
    end = Buffer.concat([end,chunk.subarray(-2048)]).subarray(-2048);
    if (size <= 5 * 1024 ** 2) rendered.push(chunk);
    digest.update(chunk);
  }
  if (!size || (res.headers['content-length'] && +res.headers['content-length'] !== size)) throw new Error('Empty or incomplete response');
  const pdf = start.toString('latin1').trimStart().startsWith('%PDF-');
  const docx = start.subarray(0,4).equals(Buffer.from([80,75,3,4]));
  if (pdf && !end.includes('%%EOF')) throw new Error('Incomplete PDF');
  if (!pdf && (expected === 'pdf' || type === 'application/pdf')) throw new Error('Expected PDF');
  if (expected === 'docx' && (!docx || !end.includes(Buffer.from([80,75,5,6])))) throw new Error('Invalid DOCX');
  const sha256 = digest.digest('hex');
  if (pdf || expected === 'docx') return { kind: pdf ? 'pdf' : 'docx', size, sha256, fingerprint: sha256 };
  if (!['text/html','application/xhtml+xml','text/plain'].includes(type)) throw new Error('Unexpected media type');
  if (size > 5 * 1024 ** 2) throw new Error('Page exceeds 5 MiB');
  const html = Buffer.concat(rendered).toString('utf8')
    .replace(/<!--[^]*?-->|<(script|style|noscript)\b[^>]*>[^]*?<\/\1\s*>/gi, ' ');
  if (/<title[^>]*>[^<]*(access denied|just a moment|captcha|sign in|log in|not found|forbidden|request rejected)|<input[^>]+type=["']?password/i.test(html)) {
    throw new Error('Login, challenge or error page');
  }
  // Compare visible text and links, ignoring scripts, nonces and formatting.
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const links = [...html.matchAll(/\bhref\s*=\s*["']([^"']+)["']/gi)].map(m => m[1]);
  if (text.length < 80) throw new Error('Insufficient page text');
  // The NYSDOT selector stores the publication dates in an element attribute.
  const editions = [...html.matchAll(/<dam-form-viewer\b[^>]*?\bvalue="([^"]+)"/gi)].map(m => m[1]);
  const fields = editions.length ? [text, links, editions] : [text, links];
  return { kind: 'page', size, sha256, fingerprint: hash(JSON.stringify(fields)),
    ...(editions.some(s => s.includes('publicationDate')) ? { editionSelector: true } : {}) };
}

export async function observe(target, previous, { send = request, now = Date.now(), refresh = false, timeout = 90_000 } = {}) {
  const original = new URL(target.url);
  let url = original;
  const signal = AbortSignal.timeout(timeout);
  const checked = new Date(now).toISOString();
  const conditional = previous && !refresh && now - Date.parse(previous.downloaded) < month;
  for (let redirects = 0; redirects <= 4; redirects++) {
    allowed(url, original);
    const headers = { 'user-agent': 'OpenAggregate/1.0 (+https://openaggregate.org/about/)', 'accept-encoding': 'identity' };
    if (conditional && previous.finalUrl === url.href) {
      if (previous.etag) headers['if-none-match'] = previous.etag;
      else if (previous.modified) headers['if-modified-since'] = previous.modified;
    }
    const res = await send(url, headers, signal);
    try {
      if ([301,302,303,307,308].includes(res.statusCode) && res.headers.location) {
        url = new URL(res.headers.location, url);
        url.hash = '';
        continue;
      }
      if (res.statusCode === 304 && (headers['if-none-match'] || headers['if-modified-since'])) {
        return { status: 'unchanged', snapshot: { ...previous, checked } };
      }
      if (res.statusCode !== 200) throw new Error('HTTP ' + res.statusCode);
      const paths = [original.pathname, url.pathname];
      const expected = paths.some(p => /\.pdf$/i.test(p)) || original.searchParams.get('create-tek-pdf') === '1' ? 'pdf' :
        paths.some(p => /\.docx$/i.test(p)) ? 'docx' : previous?.kind;
      const content = await fingerprint(res, expected);
      const snapshot = { ...content, checked, downloaded: checked, finalUrl: url.href,
        etag: res.headers.etag, modified: res.headers['last-modified'] };
      const status = !previous ? 'baseline' :
        previous.fingerprint !== content.fingerprint || previous.finalUrl !== url.href ? 'changed' : 'unchanged';
      if (original.hostname === 'dot.ny.gov' && original.pathname === '/business/standards/specifications' && !content.editionSelector) {
        throw new Error('Missing NYSDOT publication selector');
      }
      return { status, snapshot };
    } finally {
      res.destroy();
    }
  }
  throw new Error('Too many redirects');
}

function signalError(error) {
  if (error.name === 'TimeoutError' || error.cause?.name === 'TimeoutError') return 'Request timed out';
  return error.cause?.code || error.code || error.message;
}

export async function scan(targets, state, options = {}) {
  const byHost = new Map();
  for (const t of targets) {
    const host = new URL(t.url).hostname.replace(/^www\./, '');
    if (!byHost.has(host)) byHost.set(host, []);
    byHost.get(host).push(t);
  }
  const queue = [...byHost.values()];
  const results = [];
  async function worker() {
    while (queue.length) {
      const group = queue.shift();
      let blockedByHost = false;
      for (const [index, target] of group.entries()) {
        const { url, references } = target;
        const previous = state[url];
        const row = { url, ids: [...new Set(references.map(ref => ref.id))], previous };
        try {
          if (blockedByHost) throw new Error('Deferred after host refusal');
          if (index) await delay(options.delayMs ?? 1200);
          const result = await observe(target, previous, options);
          state[url] = result.snapshot;
          results.push({ ...row, ...result });
        } catch (error) {
          const message = signalError(error);
          if (/HTTP (403|429|503)/.test(message)) blockedByHost = true;
          results.push({ ...row, status: 'error', error: String(message) });
        }
      }
    }
  }
  await Promise.all(Array.from({ length: 3 }, worker));
  results.sort((a,b) => a.url.localeCompare(b.url));
  const counts = { baseline: 0, unchanged: 0, changed: 0, error: 0 };
  for (const row of results) counts[row.status]++;
  return { finished: new Date().toISOString(), counts, results };
}

function summary({ counts, results }) {
  const lines = ['## OpenAggregate document checks', '',
    Object.entries(counts).map(([key,n]) => n + ' ' + key).join(' · '), '',
    'Inspect changed files against the cited edition and table before editing. Errors preserve the last successful fingerprint.', ''];
  for (const r of results.filter(r => ['changed', 'error'].includes(r.status))) {
    const reason = r.status === 'error' ? r.error : r.previous.fingerprint === r.snapshot.fingerprint ?
      'Destination changed' : r.previous.fingerprint.slice(0,10) + ' → ' + r.snapshot.fingerprint.slice(0,10);
    lines.push('- [' + r.ids.join(', ') + '](<' + r.url + '>) · ' + reason.replace(/[\r\n<>]/g, ' '));
  }
  return lines.join('\n') + '\n';
}

function save(path, value) {
  const tmp = path + '.' + process.pid + '.tmp';
  writeFileSync(tmp, typeof value === 'string' ? value : JSON.stringify(value, null, 2) + '\n');
  renameSync(tmp, path);
}

async function main() {
  const { values: opts } = parseArgs({ options: {
    out: { type: 'string' }, id: { type: 'string', multiple: true }, limit: { type: 'string' },
    'inventory-only': { type: 'boolean' }, strict: { type: 'boolean' }, refresh: { type: 'boolean' },
  } });
  if (!opts.out) throw new Error('Usage: node tools/watch-sources.mjs --out DIR [--inventory-only] [--id ID] [--limit N] [--refresh] [--strict]');
  const list = inventory();
  mkdirSync(opts.out, { recursive: true });
  save(join(opts.out, 'inventory.json'), list);
  const { targets, skipped, unavailable } = list;
  console.log(targets.length + ' public targets, ' + skipped.length + ' excluded URLs, ' + unavailable.length + ' without URLs');
  if (opts['inventory-only']) return;
  for (const id of opts.id || []) {
    if (!targets.some(t => t.references.some(r => r.id === id))) throw new Error('Unknown or excluded ID: ' + id);
  }
  if (opts.limit !== undefined && !/^[1-9]\d*$/.test(opts.limit)) throw new Error('Expected a positive integer for --limit');
  const selected = targets.filter(t => !opts.id || t.references.some(r => opts.id.includes(r.id))).slice(0, opts.limit ?? targets.length);
  const path = join(opts.out, 'state.json');
  let state = {};
  try {
    state = JSON.parse(readFileSync(path, 'utf8'));
    if (!state || typeof state !== 'object' || Array.isArray(state) ||
        Object.values(state).some(s => !/^[a-f0-9]{64}$/.test(s?.fingerprint))) throw new Error('Invalid document watch state');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const report = await scan(selected, state, opts);
  save(join(opts.out, 'report.json'), report);
  save(join(opts.out, 'summary.md'), summary(report));
  save(path, state);
  console.log(report.counts);
  if (opts.strict && (report.counts.changed || report.counts.error)) process.exitCode = 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
