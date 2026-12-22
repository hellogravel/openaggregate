import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ROOT, validateAll, findUnsourcedNumbers } from '../tools/lib.mjs';

const base = () => JSON.parse(readFileSync(join(ROOT, 'test/fixtures/valid.json'), 'utf8'));

function run(record, file = `${record.id}.json`) {
  const dir = mkdtempSync(join(tmpdir(), 'oa-'));
  try {
    writeFileSync(join(dir, file), JSON.stringify(record));
    return validateAll({ materialsDir: dir });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
const has = (res, re) => res.errors.some((e) => re.test(e));

test('the repository data is valid', () => {
  const res = validateAll();
  assert.deepEqual(res.errors, []);
});

test('active descriptions require a registered and dated source', () => {
  const { id, schema_version, title, summary, names, category, notice } = base();
  const r = { id, schema_version, title, summary, category, notice, names: { consumer: names.consumer }, status: 'active' };
  assert.ok(has(run(r), /active material needs a citation/));
  r.summary_citation = names.spec[0].citation;
  assert.deepEqual(run(r).errors, []);
  r.summary_citation.source = 'src-does-not-exist';
  assert.ok(has(run(r), /unknown source/));
});

test('an exclusive maximum cannot also be a fixed value', () => {
  const r = base();
  Object.assign(r.properties.angle_of_repose[0], { low: 25, high: 25, exclusive_high: true });
  assert.ok(has(run(r), /exclusive_high/));
});

test('valid fixture passes', () => {
  assert.deepEqual(run(base()).errors, []);
});

test('a number without a citation is rejected by the walker', () => {
  assert.deepEqual(findUnsourcedNumbers({ a: { b: 3 } }), ['a.b']);
  assert.deepEqual(findUnsourcedNumbers({ citation: {}, rows: [{ v: 3 }] }), []);
});

test('a property without a citation is rejected', () => {
  const r = base();
  delete r.properties.angle_of_repose[0].citation;
  assert.ok(has(run(r), /citation/));
});

test('a gradation without a citation is rejected', () => {
  const r = base();
  delete r.gradations[0].citation;
  assert.ok(has(run(r), /citation/));
});

test('an unknown source id is rejected', () => {
  const r = base();
  r.gradations[0].citation.source = 'src-made-up';
  assert.ok(has(run(r), /unknown source src-made-up/));
});

test('a spec name needs a citation', () => {
  const r = base();
  delete r.names.spec[0].citation;
  assert.ok(has(run(r), /citation/));
});

test('ASTM or AASHTO in a display name is rejected', () => {
  const r = base();
  r.title = 'AASHTO base';
  assert.ok(has(run(r), /ASTM\/AASHTO/));
});

test('gradation must point at a spec key', () => {
  const r = base();
  r.gradations[0].spec = 'us-zz-nope';
  assert.ok(has(run(r), /matches no names.spec key/));
});

test('unknown sieve, reversed order and min > max are rejected', () => {
  const r = base();
  r.gradations[0].sieves = [
    { sieve: 'no-4', min: 10, max: 20 },
    { sieve: 'in-1', min: 90, max: 80 },
    { sieve: 'in-7', min: 1, max: 2 },
  ];
  const res = run(r);
  assert.ok(has(res, /coarsest first/));
  assert.ok(has(res, /min 90 > max 80/));
  assert.ok(has(res, /unknown sieve|pattern/));
});

test('a finer sieve passing more than a coarser one is rejected', () => {
  const r = base();
  r.gradations[0].sieves = [
    { sieve: 'in-1', min: 40, max: 50 },
    { sieve: 'no-4', min: 60, max: 70 },
  ];
  assert.ok(has(run(r), /exceeds coarser sieve/));
});

test('file name must match id', () => {
  assert.ok(has(run(base(), 'other.json'), /file name must be/));
});

test('the spec-prevails notice is required verbatim', () => {
  const r = base();
  r.notice = 'whatever';
  assert.ok(has(run(r), /notice/));
});

test('a future checked date is rejected', () => {
  const r = base();
  r.gradations[0].citation.checked = '2099-01-01';
  assert.ok(has(run(r), /in the future/));
});

test('derivation, role and read_from accept only known values', () => {
  const ok = base();
  ok.gradations[0].derivation = 'from-percent-retained';
  ok.gradations[0].citation.read_from = 'search-excerpt';
  ok.names.spec[0].role = 'subbase-used-as-base';
  assert.deepEqual(run(ok).errors, []);
  const bad = base();
  bad.gradations[0].derivation = 'guessed';
  bad.names.spec[0].role = 'driveway';
  bad.gradations[0].citation.read_from = 'memory';
  const res = run(bad);
  assert.ok(has(res, /derivation/));
  assert.ok(has(res, /role/));
  assert.ok(has(res, /read_from/));
});

test('match accepts only the designation labels, never the old equivalence words', () => {
  for (const m of ['designated-base', 'designated-other-layer', 'restricted-use', 'partial-overlap']) {
    const r = base();
    r.names.spec[0].match = m;
    assert.deepEqual(run(r).errors, [], m);
  }
  for (const m of ['exact', 'close', 'partial', 'equivalent']) {
    const r = base();
    r.names.spec[0].match = m;
    assert.ok(has(run(r), /match/), m);
  }
});

test('related standards are cited by reference and need an agency statement', () => {
  const r = base();
  r.related_standards = [{
    publisher: 'ASTM International', designation: 'ASTM D4791', title: 'Test method title',
    relationship: 'test method named by the agency spec', spec: 'us-va-test',
    stated_by: { source: 'src-vdot-road-bridge-2020', locator: 'test', checked: '2026-12-16' },
  }];
  assert.deepEqual(run(r).errors, []);
  const noStatement = structuredClone(r);
  delete noStatement.related_standards[0].stated_by;
  assert.ok(has(run(noStatement), /stated_by/));
  const badSource = structuredClone(r);
  badSource.related_standards[0].stated_by.source = 'src-made-up';
  assert.ok(has(run(badSource), /unknown source src-made-up/));
  const badKey = structuredClone(r);
  badKey.related_standards[0].spec = 'us-zz-nope';
  assert.ok(has(run(badKey), /matches no names.spec key/));
  const withNumber = structuredClone(r);
  withNumber.related_standards[0].max = 10;
  assert.ok(run(withNumber).errors.length > 0);
});

test('reviewed needs a review entry and every value read from the official document', () => {
  const r = base();
  r.status = 'reviewed';
  assert.ok(has(run(r), /needs a review entry/));
  assert.ok(has(run(r), /read_from official-document/));
  for (const c of [r.names.spec[0].citation, r.gradations[0].citation, r.properties.angle_of_repose[0].citation]) c.read_from = 'official-document';
  r.review = [{ date: '2026-12-16', method: 'official-document-reread', sources: ['src-vdot-road-bridge-2020'], by: 'test' }];
  assert.deepEqual(run(r).errors, []);
  r.gradations[0].citation.read_from = 'search-excerpt';
  assert.ok(has(run(r), /gradations\[0\].*read_from official-document/));
});

test('standards catalog and crosswalk load and cross-reference', async () => {
  const { loadData } = await import('../tools/lib.mjs');
  const { standards, crosswalk } = loadData();
  const ids = new Set(standards.standards.map((s) => s.id));
  assert.ok(standards.standards.length > 0);
  for (const r of crosswalk.rows) assert.ok(ids.has(r.standard), r.standard);
  // Paid documents are listed but never become sources.
  const { sources } = loadData();
  const srcIds = new Set(sources.sources.map((s) => s.id));
  for (const s of standards.standards.filter((x) => x.access === 'paid')) assert.ok(!srcIds.has(s.id), s.id);
});

test('a term value without a citation fails the terms schema', async () => {
  const { loadSchemas } = await import('../tools/lib.mjs');
  const { terms } = loadSchemas();
  const doc = { terms: [{ id: 'x', group: 'weight', term: 'X', definition: 'd', values: [{ label: 'l', low: 1, unit: 'lb', kind: 'measured', scope: 's' }] }] };
  assert.equal(terms(doc), false);
  doc.terms[0].values[0].citation = { source: 'src-nist-sp811-b8', locator: 'row', checked: '2026-12-16' };
  assert.equal(terms(doc), true);
});

test('every unit weight in the terms file names its condition and links real records', () => {
  const t = JSON.parse(readFileSync(join(ROOT, 'data/terms.json'), 'utf8'));
  const uw = t.terms.find((x) => x.id === 'unit-weight');
  assert.ok(uw.values.length > 0);
  for (const v of uw.values) assert.ok(['bank', 'loose', 'compacted', 'estimating'].includes(v.condition), v.label);
});

test('a US band may not use a metric sieve, and a metric band may not use a US sieve', () => {
  const r = base();
  r.gradations[0].sieves = [{ sieve: 'mm-31-5', min: 100, max: 100 }];
  assert.ok(has(run(r), /not a US sieve/));
  r.gradations[0].system = 'metric';
  assert.ok(!has(run(r), /not a (US|metric) sieve/));
  r.gradations[0].sieves = [{ sieve: 'in-1', min: 100, max: 100 }];
  assert.ok(has(run(r), /not a metric sieve/));
});

test('the soil texture file holds no unsourced number and lists the twelve USDA classes', async () => {
  const { loadData, findUnsourcedNumbers: f } = await import('../tools/lib.mjs');
  const { soilTexture } = loadData();
  assert.deepEqual(f(soilTexture), []);
  assert.equal(soilTexture.classes.length, 12);
});
