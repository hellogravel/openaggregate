// Shared loading and validation for OpenAggregate data. MIT licensed.
import { readFileSync, readdirSync } from 'node:fs';
import { join, basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const CREDIT = 'OpenAggregate (openaggregate.org)';
export const DATA_LICENSE = 'CC-BY-4.0';
export const ATTRIBUTION = `${CREDIT}. Data licensed ${DATA_LICENSE}: https://creativecommons.org/licenses/by/4.0/`;

// Standards bodies whose text we never copy and whose names stay out of product names.
const RESTRICTED = /\b(ASTM|AASHTO)\b/i;

const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));

// Small RFC 4180 CSV reader: returns one object per row, keyed by the header.
export function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows.filter((r) => r.length > 1 || r[0]);
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? '').trim()])));
}

export function loadSchemas(root = ROOT) {
  const ajv = new Ajv2020({ allErrors: true, strict: true, strictRequired: false });
  return {
    material: ajv.compile(readJson(join(root, 'schema/material.schema.json'))),
    sources: ajv.compile(readJson(join(root, 'schema/sources.schema.json'))),
    standards: ajv.compile(readJson(join(root, 'schema/standards.schema.json'))),
    crosswalk: ajv.compile(readJson(join(root, 'schema/crosswalk.schema.json'))),
    terms: ajv.compile(readJson(join(root, 'schema/terms.schema.json'))),
    soilTexture: ajv.compile(readJson(join(root, 'schema/soil-texture.schema.json'))),
    sizeSystems: ajv.compile(readJson(join(root, 'schema/size-systems.schema.json'))),
  };
}

export function loadData(root = ROOT, materialsDir = join(root, 'data/materials')) {
  const sources = readJson(join(root, 'data/sources.json'));
  const sieves = readJson(join(root, 'data/sieves.json'));
  const standards = readJson(join(root, 'data/standards.json'));
  const crosswalk = readJson(join(root, 'data/crosswalk.json'));
  const terms = readJson(join(root, 'data/terms.json'));
  const soilTexture = readJson(join(root, 'data/soil-texture.json'));
  const sizeSystems = readJson(join(root, 'data/size-systems.json'));
  const materials = readdirSync(materialsDir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => ({ file: join(materialsDir, f), record: readJson(join(materialsDir, f)) }));
  return { sources, sieves, standards, crosswalk, terms, soilTexture, sizeSystems, materials };
}

// Rule: no source, no number. Every JSON number must sit inside an object that
// carries a `citation`, or be nested under one (e.g. sieve rows under a gradation).
export function findUnsourcedNumbers(node, path = '', cited = false) {
  const out = [];
  if (typeof node === 'number') {
    if (!cited) out.push(path || '(root)');
  } else if (Array.isArray(node)) {
    node.forEach((v, i) => out.push(...findUnsourcedNumbers(v, `${path}[${i}]`, cited)));
  } else if (node && typeof node === 'object') {
    const here = cited || (node.citation && typeof node.citation === 'object');
    for (const [k, v] of Object.entries(node)) {
      if (k === 'citation') continue; // citations hold no numbers by schema
      out.push(...findUnsourcedNumbers(v, path ? `${path}.${k}` : k, here));
    }
  }
  return out;
}

function* citations(node, path = '') {
  if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i++) yield* citations(node[i], `${path}[${i}]`);
  } else if (node && typeof node === 'object') {
    if (node.citation && typeof node.citation === 'object') yield [path, node.citation];
    for (const [k, v] of Object.entries(node)) {
      if (k !== 'citation') yield* citations(v, path ? `${path}.${k}` : k);
    }
    if (node.summary_citation) yield [`${path}.summary_citation`, node.summary_citation];
    if (node.stated_by && typeof node.stated_by === 'object') yield [`${path}.stated_by`, node.stated_by];
    if (Array.isArray(node.evidence)) {
      for (let i = 0; i < node.evidence.length; i++) yield [`${path}.evidence[${i}]`, node.evidence[i]];
    }
  }
}

const fmtAjv = (errs) => (errs || []).map((e) => `${e.instancePath || '(root)'} ${e.message}${e.params?.allowedValues ? ` (${e.params.allowedValues.join(', ')})` : ''}`);

export function validateAll({ root = ROOT, materialsDir, today = new Date().toISOString().slice(0, 10) } = {}) {
  const schemas = loadSchemas(root);
  const { sources, sieves, standards, crosswalk, terms, soilTexture, sizeSystems, materials } = loadData(root, materialsDir);
  const errors = [];
  const warnings = [];
  const err = (where, msg) => errors.push(`${where}: ${msg}`);
  const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

  if (!schemas.sources(sources)) fmtAjv(schemas.sources.errors).forEach((m) => err('data/sources.json', m));
  const sourceIds = new Set();
  for (const s of sources.sources || []) {
    if (sourceIds.has(s.id)) err('data/sources.json', `duplicate source id ${s.id}`);
    sourceIds.add(s.id);
    if (RESTRICTED.test(s.publisher) || RESTRICTED.test(s.title)) {
      err('data/sources.json', `${s.id}: ASTM/AASHTO publications are not accepted as sources; cite the public agency spec that adopts them`);
    }
  }

  // The standards catalog may name ASTM/AASHTO (it lists them so readers can find them),
  // but it carries no numbers and is never a citation target.
  if (!schemas.standards(standards)) fmtAjv(schemas.standards.errors).forEach((m) => err('data/standards.json', m));
  const standardIds = new Set();
  for (const s of standards.standards || []) {
    if (standardIds.has(s.id)) err('data/standards.json', `duplicate standard id ${s.id}`);
    standardIds.add(s.id);
    if (s.access !== 'unknown' && !s.url) err('data/standards.json', `${s.id}: a ${s.access} document needs a url (free: the document; paid: the store)`);
    if (s.link_checked && s.link_checked > today) err('data/standards.json', `${s.id}: link_checked ${s.link_checked} is in the future`);
    if (s.id.startsWith('src-') && !sourceIds.has(s.id)) err('data/standards.json', `${s.id}: src- ids must match a source in data/sources.json`);
  }
  for (const p of findUnsourcedNumbers(standards)) err('data/standards.json', `number at ${p}: the catalog holds no numbers (prices stay off the site)`);
  if (!schemas.crosswalk(crosswalk)) fmtAjv(schemas.crosswalk.errors).forEach((m) => err('data/crosswalk.json', m));
  (crosswalk.rows || []).forEach((r, i) => {
    if (!standardIds.has(r.standard)) err('data/crosswalk.json', `rows[${i}]: unknown standard ${r.standard}`);
  });
  for (const p of findUnsourcedNumbers(crosswalk)) err('data/crosswalk.json', `number at ${p}: the crosswalk holds no numbers`);

  // States that grade coarse stone without size numbers: every entry cites the page it was read from.
  const ssw = 'data/size-systems.json';
  if (!schemas.sizeSystems(sizeSystems)) fmtAjv(schemas.sizeSystems.errors).forEach((m) => err(ssw, m));
  const seenStates = new Set();
  for (const s of sizeSystems.states || []) {
    if (seenStates.has(s.jurisdiction)) err(ssw, `${s.jurisdiction}: listed twice`);
    seenStates.add(s.jurisdiction);
    if (!sourceIds.has(s.citation.source)) err(ssw, `${s.jurisdiction}: unknown source ${s.citation.source}`);
    if (s.citation.checked > today) err(ssw, `${s.jurisdiction}: checked date ${s.citation.checked} is in the future`);
    if (s.gradings) {
      const g = s.gradings;
      if (!sourceIds.has(g.citation.source)) err(ssw, `${s.jurisdiction}: gradings cite unknown source ${g.citation.source}`);
      if (g.citation.checked > today) err(ssw, `${s.jurisdiction}: gradings checked date ${g.citation.checked} is in the future`);
      const names = new Set();
      for (const it of g.items) {
        if (names.has(it.designation)) err(ssw, `${s.jurisdiction}: grading ${it.designation} listed twice`);
        names.add(it.designation);
        for (const r of it.sieves) {
          if (!(sieves.sieves || []).some((x) => x.id === r.sieve)) err(ssw, `${s.jurisdiction} ${it.designation}: unknown sieve ${r.sieve}`);
          if (r.min > r.max) err(ssw, `${s.jurisdiction} ${it.designation} ${r.sieve}: min above max`);
        }
      }
    }
  }
  for (const p of findUnsourcedNumbers(sizeSystems)) err(ssw, `unsourced number at ${p} (no source, no number)`);

  // Sieve openings follow the same rule as records: no source, no number.
  for (const p of findUnsourcedNumbers(sieves)) err('data/sieves.json', `unsourced number at ${p} (no source, no number)`);
  for (const [p, c] of citations(sieves)) {
    if (!sourceIds.has(c.source)) err('data/sieves.json', `${p}: unknown source ${c.source}`);
    if (c.checked > today) err('data/sieves.json', `${p}: checked date ${c.checked} is in the future`);
  }
  let prevOpening = Infinity;
  for (const s of sieves.sieves || []) {
    if (s.opening_in === undefined) continue;
    if (!(s.opening_in > 0) || s.opening_in >= prevOpening) err('data/sieves.json', `${s.id}: opening_in must be positive and smaller than the sieve above it`);
    prevOpening = s.opening_in;
  }
  // Metric sieves follow the US list, coarsest first, and are never mixed into a US band.
  let prevMm = Infinity;
  let seenMetric = false;
  for (const s of sieves.sieves || []) {
    if (s.system !== 'metric') {
      if (seenMetric) err('data/sieves.json', `${s.id}: US sieves must come before the metric sieves`);
      continue;
    }
    seenMetric = true;
    if (!/^mm-/.test(s.id)) err('data/sieves.json', `${s.id}: metric sieve ids start with mm-`);
    if (!(s.opening_mm > 0) || s.opening_mm >= prevMm) err('data/sieves.json', `${s.id}: opening_mm must be positive and smaller than the metric sieve above it`);
    prevMm = s.opening_mm;
  }
  const sieveSystem = new Map((sieves.sieves || []).map((s) => [s.id, s.system === 'metric' ? 'metric' : 'US']));

  const sieveOrder = new Map((sieves.sieves || []).map((s, i) => [s.id, i]));
  const ids = new Set(materials.map((m) => m.record.id));
  const seen = new Set();

  for (const { file, record } of materials) {
    const where = `data/materials/${basename(file)}`;
    if (!schemas.material(record)) {
      fmtAjv(schemas.material.errors).forEach((m) => err(where, m));
      continue;
    }
    if (`${record.id}.json` !== basename(file)) err(where, `file name must be ${record.id}.json`);
    if (seen.has(record.id)) err(where, `duplicate id ${record.id}`);
    seen.add(record.id);

    for (const p of findUnsourcedNumbers(record)) err(where, `unsourced number at ${p} (no source, no number)`);

    if (record.status === 'active' && ![...citations(record)].length) err(where, 'active material needs a citation');
    for (const [p, c] of citations(record)) {
      if (!sourceIds.has(c.source)) err(where, `${p}: unknown source ${c.source}`);
      if (c.checked > today) err(where, `${p}: checked date ${c.checked} is in the future`);
    }

    const names = [record.title, ...record.names.consumer.map((n) => n.name), ...(record.names.trade || []).map((n) => n.name)];
    for (const n of names) if (RESTRICTED.test(n)) err(where, `"${n}": no ASTM/AASHTO in display, consumer or trade names`);

    const specKeys = new Set();
    for (const s of record.names.spec || []) {
      if (specKeys.has(s.key)) err(where, `duplicate spec key ${s.key}`);
      specKeys.add(s.key);
    }

    (record.gradations || []).forEach((g, gi) => {
      const gp = `gradations[${gi}]`;
      if (!specKeys.has(g.spec)) err(where, `${gp}.spec "${g.spec}" matches no names.spec key`);
      let prevIdx = -1;
      let prev = null;
      const seenSieves = new Set();
      g.sieves.forEach((row, ri) => {
        const rp = `${gp}.sieves[${ri}]`;
        if (!sieveOrder.has(row.sieve)) return err(where, `${rp}: unknown sieve ${row.sieve}`);
        if (seenSieves.has(row.sieve)) err(where, `${rp}: sieve ${row.sieve} listed twice`);
        seenSieves.add(row.sieve);
        if (row.min !== undefined && row.max !== undefined && row.min > row.max) err(where, `${rp}: min ${row.min} > max ${row.max}`);
        const want = g.system === 'metric' ? 'metric' : 'US';
        if (sieveSystem.get(row.sieve) !== want) err(where, `${rp}: sieve ${row.sieve} is not a ${want} sieve; a band uses one sieve system`);
        const idx = sieveOrder.get(row.sieve);
        if (idx < prevIdx) err(where, `${rp}: list sieves coarsest first`);
        // A finer sieve cannot pass more than a coarser one.
        if (prev && row.min !== undefined && prev.max !== undefined && row.min > prev.max) {
          err(where, `${rp}: min ${row.min}% passing exceeds coarser sieve ${prev.sieve} max ${prev.max}%`);
        }
        prevIdx = idx;
        prev = row;
      });
    });

    for (const [key, list] of Object.entries(record.properties || {})) {
      list.forEach((q, i) => {
        if (q.exclusive_high && (q.high === undefined || q.low !== undefined)) err(where, `properties.${key}[${i}]: exclusive_high requires only an upper limit`);
        if (q.low !== undefined && q.high !== undefined && q.low > q.high) err(where, `properties.${key}[${i}]: low > high`);
      });
    }

    (record.related_standards || []).forEach((rs, i) => {
      if (rs.spec && !specKeys.has(rs.spec)) err(where, `related_standards[${i}].spec "${rs.spec}" matches no names.spec key`);
    });

    (record.review || []).forEach((rv, i) => {
      for (const s of rv.sources) if (!sourceIds.has(s)) err(where, `review[${i}]: unknown source ${s}`);
      if (rv.date > today) err(where, `review[${i}]: date ${rv.date} is in the future`);
    });

    // Decision 0004: reviewed means every cited value was re-read in the official document.
    if (record.status === 'reviewed') {
      if (!(record.review || []).length) err(where, 'status reviewed needs a review entry (decision 0004)');
      for (const [p, c] of citations(record)) {
        if (p.endsWith('stated_by') || p.includes('.evidence[')) continue; // trade-name evidence and related-standard pointers are not spec values
        if (c.read_from !== 'official-document') err(where, `${p}: status reviewed needs read_from official-document (decision 0004)`);
      }
    }

    for (const r of record.related || []) if (!ids.has(r.id)) err(where, `related id ${r.id} does not exist`);
    for (const [key, list] of Object.entries(record.properties || {})) {
      list.forEach((q, i) => { if (q.kind === 'derived' && !/derived/i.test(q.scope)) warn(where, `properties.${key}[${i}]: a derived value should say how it was derived`); });
    }
    if (record.status === 'deprecated' && !record.replaced_by) warn(where, 'deprecated without replaced_by');
    if (record.replaced_by && !ids.has(record.replaced_by)) err(where, `replaced_by ${record.replaced_by} does not exist`);
    if (!(record.names.spec || []).length) warn(where, 'no spec names yet');
  }

  // Terms: definitions plus cited numbers. Same rule: no source, no number.
  const tw = 'data/terms.json';
  if (!schemas.terms(terms)) fmtAjv(schemas.terms.errors).forEach((m) => err(tw, m));
  const termIds = new Set();
  for (const t of terms.terms || []) {
    if (termIds.has(t.id)) err(tw, `duplicate term id ${t.id}`);
    termIds.add(t.id);
  }
  for (const p of findUnsourcedNumbers(terms)) err(tw, `unsourced number at ${p} (no source, no number)`);
  (terms.terms || []).forEach((t, ti) => {
    for (const s of t.see_also || []) if (!termIds.has(s)) err(tw, `${t.id}: see_also ${s} is not a term id`);
    (t.values || []).forEach((q, i) => {
      const p = `${t.id}.values[${i}]`;
      if (!sourceIds.has(q.citation.source)) err(tw, `${p}: unknown source ${q.citation.source}`);
      if (q.citation.checked > today) err(tw, `${p}: checked date ${q.citation.checked} is in the future`);
      if (q.low !== undefined && q.high !== undefined && q.low > q.high) err(tw, `${p}: low > high`);
      if (q.kind === 'derived' && !/derived|ratio of|exact/i.test(q.scope)) err(tw, `${p}: a derived value must say how it was derived`);
      // Links to material records are checked against the repository's records (tests swap in a fixture folder).
      if (!materialsDir) for (const m of q.materials || []) if (!ids.has(m)) err(tw, `${p}: material ${m} does not exist`);
      if (t.id === 'unit-weight' && !q.condition) err(tw, `${p}: a unit weight needs its condition`);
    });
  });

  // Soil texture reference: USDA separates and classes. Same rule: no source, no number.
  const sw = 'data/soil-texture.json';
  if (!schemas.soilTexture(soilTexture)) fmtAjv(schemas.soilTexture.errors).forEach((m) => err(sw, m));
  for (const p of findUnsourcedNumbers(soilTexture)) err(sw, `unsourced number at ${p} (no source, no number)`);
  for (const [p, c] of citations(soilTexture)) {
    if (!sourceIds.has(c.source)) err(sw, `${p}: unknown source ${c.source}`);
    if (c.checked > today) err(sw, `${p}: checked date ${c.checked} is in the future`);
  }
  const textureIds = new Set();
  for (const x of [...(soilTexture.separates || []), ...(soilTexture.classes || [])]) {
    if (textureIds.has(x.id)) err(sw, `duplicate id ${x.id}`);
    textureIds.add(x.id);
  }
  let prevSep = Infinity;
  for (const x of soilTexture.separates || []) {
    if (x.min_mm !== undefined && x.max_mm !== undefined && x.min_mm >= x.max_mm) err(sw, `${x.id}: min_mm must be below max_mm`);
    const top = x.max_mm ?? Infinity;
    if (top > prevSep) err(sw, `${x.id}: list separates coarsest first`);
    prevSep = x.min_mm ?? 0;
  }

  return { errors, warnings, count: materials.length, terms: termIds.size };
}
