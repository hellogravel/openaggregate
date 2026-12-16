#!/usr/bin/env node
// Import spec names and gradation bands from research CSVs into one material record.
// Usage: node tools/import-spec-csv.mjs <material-id> <spec-names.csv> <gradations.csv> [sources.csv]
// Replaces names.spec and gradations in data/materials/<id>.json; merges new sources into data/sources.json.
// Run npm run validate afterwards. MIT licensed.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib.mjs';

function parseCsv(text) {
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
const readCsv = (p) => parseCsv(readFileSync(p, 'utf8'));

const ROLE = {
  base: 'base',
  'base (alternate)': 'base-alternate',
  'subbase used as base layer': 'subbase-used-as-base',
  'gravel base/subbase': 'base-or-subbase',
  'base or subbase (contract names the grading)': 'base-or-subbase',
  'non-structural': 'non-structural',
};
const DERIVATION = { '': undefined, 'from-percent-retained': 'from-percent-retained', 'target-plus-minus': 'from-target-and-tolerance' };

// Map free-text provenance notes onto the public read_from enum.
function readFrom(v) {
  const s = v.toLowerCase();
  if (s.includes('county-hosted') || s.includes('repo pilot row')) return 'unofficial-copy';
  if (s.includes('wiki')) return 'agency-web-page';
  if (s.includes('older-volume')) return 'older-edition';
  if (s.startsWith('2026-12-16 search excerpt')) return 'search-excerpt';
  if (s.includes('official-pdf') || s.startsWith('re-read')) return 'official-document';
  throw new Error(`unmapped verified_by value: ${v}`);
}

const [id, namesCsv, gradCsv, sourcesCsv] = process.argv.slice(2);
if (!id || !namesCsv || !gradCsv) {
  console.error('Usage: node tools/import-spec-csv.mjs <material-id> <spec-names.csv> <gradations.csv> [sources.csv]');
  process.exit(2);
}

const recPath = join(ROOT, 'data/materials', `${id}.json`);
const rec = JSON.parse(readFileSync(recPath, 'utf8'));
const names = readCsv(namesCsv);
const grads = readCsv(gradCsv);

const spec = [];
const gradations = [];
for (const n of names) {
  const citation = { source: n.source, locator: n.locator, checked: n.checked };
  if (n.verified_by) citation.read_from = readFrom(n.verified_by);
  if (!(n.row_role in ROLE)) throw new Error(`unmapped row_role: ${n.row_role}`);
  if (!(n.values_derived in DERIVATION)) throw new Error(`unmapped values_derived: ${n.values_derived}`);
  const s = {
    key: n.key, jurisdiction: n.jurisdiction, agency: n.agency, designation: n.designation,
    ...(n.spec_section && { spec_section: n.spec_section }),
    role: ROLE[n.row_role], match: n.match, citation,
    ...(n.note && { note: n.note }),
  };
  spec.push(s);
  const rows = grads.filter((g) => g.spec_key === n.key);
  if (!rows.length) continue;
  const derivation = DERIVATION[n.values_derived];
  gradations.push({
    spec: n.key,
    basis: n.basis,
    system: rows[0].system || 'US',
    ...(derivation && { derivation }),
    citation,
    sieves: rows.map((g) => ({
      sieve: g.sieve,
      ...(g.min !== '' && { min: Number(g.min) }),
      ...(g.max !== '' && { max: Number(g.max) }),
    })),
  });
}
const orphan = grads.filter((g) => !names.some((n) => n.key === g.spec_key));
if (orphan.length) throw new Error(`gradation rows with no spec row: ${[...new Set(orphan.map((g) => g.spec_key))].join(', ')}`);

rec.names.spec = spec;
rec.gradations = gradations;
writeFileSync(recPath, JSON.stringify(rec, null, 2) + '\n');

let added = 0;
if (sourcesCsv) {
  const srcPath = join(ROOT, 'data/sources.json');
  const reg = JSON.parse(readFileSync(srcPath, 'utf8'));
  const have = new Set(reg.sources.map((s) => s.id));
  for (const s of readCsv(sourcesCsv)) {
    if (have.has(s.id)) continue;
    reg.sources.push({
      id: s.id, title: s.title, publisher: s.publisher,
      ...(s.jurisdiction && { jurisdiction: s.jurisdiction }),
      type: s.type, edition: s.edition, url: s.url, accessed: s.accessed,
    });
    added++;
  }
  reg.sources.sort((a, b) => a.id.localeCompare(b.id));
  writeFileSync(srcPath, JSON.stringify(reg, null, 2) + '\n');
}
console.log(`${id}: ${spec.length} spec names, ${gradations.length} gradation bands; ${added} source(s) added`);
