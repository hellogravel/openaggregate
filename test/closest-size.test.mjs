// Closest printed size number for a state's own grading: the comparison rule and the data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ROOT, findUnsourcedNumbers } from '../tools/lib.mjs';
import { bandGap, closestSizes } from '../site/src/lib/closest-size.js';

const read = (p) => JSON.parse(readFileSync(`${ROOT}/${p}`, 'utf8'));
const opening = new Map(read('data/sieves.json').sieves.filter((s) => s.opening_in).map((s) => [s.id, s.opening_in]));
const kyBand = (id) => read(`data/materials/${id}.json`).gradations.find((g) => /^us-ky-/.test(g.spec)).sieves;

test('a band is 0 points from itself', () => {
  const b = kyBand('57-stone');
  assert.equal(bandGap(b, b, opening).gap, 0);
});

test('sieves finer than No. 8 are left out of the gap', () => {
  const b = kyBand('57-stone');
  const withFines = [...b, { sieve: 'no-200', min: 0, max: 1.5 }];
  assert.equal(bandGap(withFines, b, opening).gap, 0);
});

test('Michigan 6AA reads closest to 57, never as the same band', () => {
  const mi = read('data/size-systems.json').states.find((s) => s.jurisdiction === 'US-MI');
  const g = mi.gradings.items.find((i) => i.designation === '6AA');
  const sizes = ['57-stone', '67-stone', '467-stone'].map((id) => ({ n: id.split('-')[0], sieves: kyBand(id) }));
  const r = closestSizes(g.sieves, sizes, opening);
  assert.equal(r[0].n, '57');
  assert.ok(r[0].gap > 0 && r[0].gap < 5, `gap ${r[0].gap}`);
});

test('every own-grading number sits under a citation', () => {
  const d = read('data/size-systems.json');
  assert.deepEqual(findUnsourcedNumbers(d), []);
  assert.ok(d.states.filter((s) => s.gradings).length >= 16);
});

test('a one-sided limit counts as 0 or 100, not as a missing row', () => {
  const a = [{ sieve: 'in-1-2', min: 100, max: 100 }, { sieve: 'in-3-8', min: 40, max: 70 }, { sieve: 'no-4', max: 15 }];
  const b = [{ sieve: 'in-1-2', min: 100, max: 100 }, { sieve: 'in-3-8', min: 40, max: 70 }, { sieve: 'no-4', min: 0, max: 15 }];
  assert.equal(bandGap(a, b, opening).gap, 0);
});
