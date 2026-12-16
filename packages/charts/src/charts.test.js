import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gradationChart, gradationChartForRecord, bandsFromRecord, openingMm } from './index.js';

const root = new URL('../../../', import.meta.url);
const read = (p) => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const { sieves } = read('data/sieves.json');
const { sources } = read('data/sources.json');

test('openingMm reads inches or millimetres', () => {
  assert.equal(openingMm({ opening_in: 1 }), 25.4);
  assert.equal(openingMm({ opening_mm: 4.75 }), 4.75);
  assert.equal(openingMm({}), undefined);
});

test('chart for #57 draws one band per spec with credit and notice', () => {
  const rec = read('data/materials/57-stone.json');
  const svg = gradationChartForRecord(rec, sieves, { sources });
  assert.match(svg, /^<svg /);
  assert.match(svg, /<\/svg>$/);
  assert.equal((svg.match(/data-band=/g) || []).length, rec.gradations.length);
  assert.match(svg, /OpenAggregate \(openaggregate\.org\)/);
  assert.match(svg, /published state specification prevails/);
  assert.doesNotMatch(svg, /NaN|undefined/);
});

test('spec filter and Spanish labels', () => {
  const rec = read('data/materials/57-stone.json');
  const svg = gradationChartForRecord(rec, sieves, { specs: ['us-va-size-57'], locale: 'es' });
  assert.equal((svg.match(/data-band=/g) || []).length, 1);
  assert.match(svg, /Porcentaje que pasa/);
});

test('every record with a band charts cleanly', () => {
  const dir = new URL('data/materials/', root);
  const files = ['dense-graded-base', 'concrete-sand', 'drainage-aggregate', 'riprap', '8-stone'];
  for (const id of files) {
    const rec = JSON.parse(readFileSync(new URL(`${id}.json`, dir), 'utf8'));
    for (const b of bandsFromRecord(rec, { sources })) {
      const svg = gradationChart({ sieves, bands: [b], title: b.label });
      assert.doesNotMatch(svg, /NaN|undefined/, `${id} ${b.key}`);
    }
  }
});

test('text is escaped', () => {
  const svg = gradationChart({
    title: 'A <b> & "c"',
    sieves: [{ id: 'a', label: 'A', opening_mm: 10 }, { id: 'b', label: 'B', opening_mm: 1 }],
    bands: [{ label: '<x>', rows: [{ sieve: 'a', min: 90, max: 100 }, { sieve: 'b', max: 10 }] }],
  });
  assert.doesNotMatch(svg, /<b>|<x>/);
});

test('refuses an empty chart', () => {
  assert.throws(() => gradationChart({ sieves, bands: [] }));
});
