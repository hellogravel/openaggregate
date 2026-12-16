#!/usr/bin/env node
// Import the standards list and the standards crosswalk from research CSVs.
// Usage: node tools/import-standards.mjs <standards-list.csv> <standards-crosswalk.csv>
// Writes data/standards.json and data/crosswalk.json. Run npm run validate afterwards. MIT licensed.
//
// These files are a catalog of documents, not sources of numbers. They name ASTM, AASHTO,
// EN, CSA, AS and ISO documents so readers can find them; we never quote them, and they stay
// out of data/sources.json, which the validator keeps to public documents we cite.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, parseCsv } from './lib.mjs';

const [listCsv, crosswalkCsv] = process.argv.slice(2);
if (!listCsv || !crosswalkCsv) {
  console.error('Usage: node tools/import-standards.mjs <standards-list.csv> <standards-crosswalk.csv>');
  process.exit(1);
}
const readCsv = (p) => parseCsv(readFileSync(p, 'utf8'));
const opt = (o, k, v) => { if (v) o[k] = v; return o; };

const standards = readCsv(listCsv).map((r) => {
  const access = r.access.startsWith('free') ? 'free' : r.access === 'paid' ? 'paid' : r.access;
  const s = { id: r.id, scope: r.scope, jurisdiction: r.jurisdiction, publisher: r.publisher };
  opt(s, 'designation', r.designation);
  s.title = r.title;
  opt(s, 'edition', r.edition);
  opt(s, 'covers', r.covers);
  s.access = r.url ? access : 'unknown';
  if (r.access === 'free (expected)') s.access_note = 'Expected to be free; not yet confirmed.';
  opt(s, 'url', r.url);
  // A paid row whose link is a store home page, not the product page, is not "checked".
  opt(s, 'link_checked', r.link_checked);
  opt(s, 'note', r.note);
  return s;
});

const crosswalk = readCsv(crosswalkCsv).map((r) => {
  const c = { concept: r.concept, system: r.system, scope: r.scope, designation: r.designation, standard: r.standard_id };
  opt(c, 'locator', r.locator);
  c.relationship = r.relationship;
  opt(c, 'note', r.note);
  return c;
});

writeFileSync(
  join(ROOT, 'data/standards.json'),
  JSON.stringify({ $schema: '../schema/standards.schema.json', note: 'A catalog of aggregate specifications and standards: where to get each one and whether it is free. Paid documents are listed with a store link and never quoted. This is not a list of sources: numbers cite data/sources.json.', standards }, null, 2) + '\n',
);
writeFileSync(
  join(ROOT, 'data/crosswalk.json'),
  JSON.stringify({ $schema: '../schema/crosswalk.schema.json', note: 'What each system calls the same material or test. Same job does not mean same grading: compare bands on the material pages.', rows: crosswalk }, null, 2) + '\n',
);
console.log(`Wrote ${standards.length} standards and ${crosswalk.length} crosswalk rows.`);
