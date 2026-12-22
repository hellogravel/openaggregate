import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Readable } from 'node:stream';
import { test } from 'node:test';
import { inventory, observe, scan } from '../tools/watch-sources.mjs';
import { DIAGRAMS } from '../site/src/data/diagrams.js';

const target = { url: 'https://agency.example/edition.pdf', references: [{ id: 'agency-book' }] };
const doc = '%PDF-1.7\nIllustrative bytes A\n%%EOF';
const etag = '"fixed"';
const now = Date.parse('2026-12-22T12:00:00Z');
function response(statusCode, text = '', headers = {}) {
  const bytes = Buffer.from(text);
  return Object.assign(Readable.from([bytes.subarray(0, 3), bytes.subarray(3)]), { statusCode, headers });
}
const pdf = () => response(200, doc, { etag });
const first = async () => (await observe(target, null, { send: pdf, now })).snapshot;

test('inventory covers both registries including aliases, skips paid standards and mirrors', () => {
  const { targets, skipped, unavailable } = inventory();
  const urls = targets.map(t => t.url);
  assert.equal(urls.length, new Set(urls).size);
  assert.ok(urls.every(url => url.startsWith('https://') && !url.includes('#')));
  const refs = targets.flatMap(t => t.references);
  const allRefs = [...targets,...skipped].flatMap(t => t.references).concat(unavailable);
  for (const kind of ['source','standard']) {
    const rows = JSON.parse(readFileSync(new URL('../data/' + kind + 's.json', import.meta.url)))[kind + 's'];
    assert.deepEqual(allRefs.filter(r => r.type === kind).map(r => r.id).sort(), rows.map(r => r.id).sort());
    for (const row of rows) {
      if (row.mirror_url) assert.ok(!urls.includes(row.mirror_url));
      if (kind === 'standard' && row.access !== 'free') assert.ok(!urls.includes(row.url));
    }
  }
  assert.equal(targets.filter(t => t.references.some(r => r.id === 'src-vdot-road-bridge-2020')).length, 2);
  for (const type of ['gallery','diagram','diagram-specs','project','publisher','update']) {
    assert.ok(refs.some(r => r.type === type));
  }
  assert.ok(targets.some(t => t.references.some(r => r.id === 'oklahoma-bioretention') && t.url.endsWith('.pdf')));
  assert.ok(skipped.some(t => t.references.some(r => r.id === 'src-usga-putting-green-2018')));
  for (const d of DIAGRAMS) {
    for (const { guide } of [d, ...(d.layers || [])]) {
      if (!guide) continue;
      const item = targets.find(t => t.url === guide.split('#')[0]);
      assert.equal(item?.references.filter(r => r.type === 'diagram' && r.id === d.slug).length, 1);
    }
  }
});

test('baseline and conditional 304 keep the last full-read timestamp', async () => {
  const original = await first();
  const result = await observe(target, original, { now: now + 86400_000, send: (url, headers) => {
    assert.equal(headers['if-none-match'], etag);
    return response(304);
  } });
  assert.equal(result.status, 'unchanged');
  assert.equal(result.snapshot.downloaded, original.downloaded);
  assert.notEqual(result.snapshot.checked, original.checked);
  assert.equal(result.snapshot.sha256, original.sha256);
  await assert.rejects(observe(target, null, { send: () => response(304) }), /HTTP 304/);
});

test('Last-Modified is sent when ETag is unavailable, and PDF generators must return PDFs', async () => {
  const generated = { url: 'https://agency.example/?create-tek-pdf=1&filename=edition' };
  const modified = new Date(now).toUTCString();
  const { snapshot } = await observe(generated, null, { now, send: () => response(200, doc, { 'last-modified': modified }) });
  const result = await observe(generated, snapshot, { now, send: (url, headers) => {
    assert.equal(headers['if-modified-since'], modified);
    return response(304);
  } });
  assert.equal(result.status, 'unchanged');
  await assert.rejects(observe(generated, null, {
    send: () => response(200, '<html>' + doc.repeat(4) + '</html>', { 'content-type': 'text/html' }),
  }), /Expected PDF/);
});

test('detects replacement bytes behind the same URL, size and ETag, including forced monthly refresh', async () => {
  const original = await first();
  for (const opts of [{ now, refresh: true }, { now: now + 28 * 86400_000 }]) {
    const result = await observe(target, original, { ...opts, send: (url, headers) => {
      assert.equal(headers['if-none-match'], undefined);
      return response(200, doc.replace('A','B'), { etag });
    } });
    assert.equal(result.status, 'changed');
    assert.equal(result.snapshot.size, original.size);
    assert.notEqual(result.snapshot.sha256, original.sha256);
  }
  assert.equal((await observe(target, original, { now, send: pdf })).status, 'unchanged');
});

test('page text and changed document links matter, script-only churn does not', async () => {
  const page = { url: 'https://agency.example/editions/' };
  const html = '<html><script>tokenA</script><main>' + 'Publication list '.repeat(8) + '<a href="/2026.pdf">Edition</a></main></html>';
  const send = body => () => response(200, body, { 'content-type':'text/html' });
  const { snapshot } = await observe(page, null, { send: send(html) });
  assert.equal((await observe(page, snapshot, { send: send(html.replace('tokenA','tokenB')) })).status, 'unchanged');
  assert.equal((await observe(page, snapshot, { send: send(html.replace('2026.pdf','2027.pdf')) })).status, 'changed');
  assert.equal((await observe(page, snapshot, { send: send(html.replace('Edition','Revision')) })).status, 'changed');
  await assert.rejects(observe(page, snapshot, { send: send('<title>Access Denied</title>' + html) }), /challenge/);
});

test('bad documents, login pages, partial bodies and timeouts preserve successful state', async () => {
  const original = await first();
  for (const send of [
    () => response(200, 'Not a PDF', { 'content-type':'text/html' }),
    () => response(200, '%PDF-1.7 truncated'),
    () => response(200, doc, { 'content-length': '10000' }),
    () => response(206, doc),
    () => response(404),
    () => { throw new Error('Request timed out'); },
  ]) {
    const state = { [target.url]: original };
    const { counts, results } = await scan([target], state, { send, now });
    assert.equal(counts.error, 1);
    assert.ok(results[0].error);
    assert.deepEqual(state[target.url], original);
  }
});

test('redirects cannot fetch another host or reuse its validation headers', async () => {
  const original = await first();
  let calls = 0;
  const redirect = location => response(302, '', { location });
  const result = await observe(target, original, { now, send: (url, headers) => {
    if (++calls === 1) return redirect('/new-book.pdf');
    assert.equal(headers['if-none-match'], undefined);
    return pdf();
  } });
  assert.equal(result.status, 'changed');
  assert.equal(calls, 2);
  for (const location of ['https://store.astm.org/book','http://agency.example/book','https://127.0.0.1/','https://unrelated.example/']) {
    let requests = 0;
    await assert.rejects(observe(target, null, { send: () => { requests++; return redirect(location); } }), /Blocked/);
    assert.equal(requests, 1);
  }
});

test('a host refusal defers its remaining URLs but other publishers still get checked', async () => {
  const items = [target, { ...target, url: 'https://agency.example/other.pdf' }, { ...target, url: 'https://other.example/book.pdf' }];
  const visited = [];
  const state = {};
  const { counts } = await scan(items, state, { send: url => {
    visited.push(url.href);
    return url.hostname === 'agency.example' ? response(429) : pdf();
  } });
  assert.equal(counts.error, 2);
  assert.equal(counts.baseline, 1);
  assert.deepEqual(visited, [target.url, items[2].url]);
  assert.deepEqual(Object.keys(state), [items[2].url]);
});


test('NYSDOT detects edition changes even when the visible page text is identical', async () => {
  const target = { url: 'https://dot.ny.gov/business/standards/specifications' };
  const page = selector => async () => response(200, 'Standard specifications '.repeat(8) + selector, { 'content-type': 'text/html' });
  const selector = year => '<dam-form-viewer value="publicationDate ' + year + '"></dam-form-viewer>';
  const a = await observe(target, null, { send: page(selector(2026)), now });
  const b = await observe(target, a.snapshot, { send: page(selector(2027)), now });
  assert.equal(b.status, 'changed');
  await assert.rejects(observe(target, b.snapshot, { send: page(''), now }), /Missing NYSDOT/);
});
