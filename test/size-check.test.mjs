// Stone size check: every object size is cited, and bands read into sensible sizes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { findUnsourcedNumbers, ROOT } from '../tools/lib.mjs';
import { COMPARE_OBJECTS, drawnSize } from '../site/src/data/compare-objects.js';
import { readBand } from '../site/src/lib/size-band.js';

const read = (p) => JSON.parse(readFileSync(`${ROOT}/${p}`, 'utf8'));
const sourceIds = new Set(read('data/sources.json').sources.map((s) => s.id));
const sieves = read('data/sieves.json').sieves;
const sieveById = new Map(sieves.map((s) => [s.id, s]));

test('every compare object size is cited to a known source', () => {
  for (const o of COMPARE_OBJECTS) {
    assert.deepEqual(findUnsourcedNumbers(o), [], o.id);
    assert.ok(sourceIds.has(o.citation.source), `${o.id}: unknown source ${o.citation.source}`);
    assert.ok(o.citation.locator && o.citation.checked, o.id);
  }
});

test('quarter is drawn at the US Mint diameter; baseball from circumference', () => {
  const q = COMPARE_OBJECTS.find((o) => o.id === 'quarter');
  assert.equal(drawnSize(q).w, 0.955);
  const b = COMPARE_OBJECTS.find((o) => o.id === 'baseball');
  assert.ok(Math.abs(drawnSize(b).w - 9 / Math.PI) < 1e-9);
});

test('a #57 band reads as 1 1/2 in, 1 in and No. 4', () => {
  const r = read('data/materials/57-stone.json');
  const g = r.gradations.find((x) => x.spec === 'us-ky-size-57');
  const band = readBand(g, sieveById);
  assert.equal(band.largest.sieve, 'in-1-1-2');
  assert.equal(band.top.sieve, 'in-1');
  assert.equal(band.bottom.sieve, 'no-4');
});

test('every gradation on file reads into largest >= top > bottom', () => {
  for (const f of ['57-stone', 'dense-graded-base', 'concrete-sand', 'riprap', '8-stone']) {
    for (const g of read(`data/materials/${f}.json`).gradations) {
      const b = readBand(g, sieveById);
      if (!b) continue;
      assert.equal(g.sieves.find((r) => r.sieve === b.largest.sieve).min, 100, `${f} ${g.spec}`);
      assert.ok(b.largest.in >= b.top.in, `${f} ${g.spec}`);
      if (b.bottom) assert.ok(b.top.in > b.bottom.in, `${f} ${g.spec}`);
    }
  }
});

test('a band with no 100 percent sieve is skipped, not given a largest size', () => {
  const g = { sieves: [{ sieve: 'no-200', max: 20 }] };
  assert.equal(readBand(g, sieveById), null);
});
