import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { amountLimits, depthLimits, coverage, coveragePairs, displayQuantity } from '../site/src/lib/coverage.js';

const data = (name) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const weights = data('terms').terms.find((t) => t.id === 'unit-weight').values;
const pairs = coveragePairs(weights);
const base = pairs.find((p) => p.name === 'Crushed surfacing base course (WSDOT)');

test('every choice has both densities on the same published row', () => {
  const sources = new Set(data('sources').sources.map((s) => s.id));
  assert.equal(pairs.length, 13);
  for (const p of pairs) {
    assert.ok(sources.has(p.citation.source) && p.citation.locator);
    assert.ok(p.compacted >= p.loose);
    const rows = weights.filter((w) => w.citation.source === p.citation.source && w.citation.locator === p.citation.locator);
    for (const condition of ['loose', 'compacted']) {
      const row = rows.find((w) => w.condition === condition);
      assert.equal(row.unit, 'lb/yd3');
      assert.equal(row.low, p[condition]);
      assert.equal(row.high, p[condition]);
    }
  }
});

test('ten truck yards of dry WSDOT base and the equivalent short tons cover the same area', () => {
  const result = coverage(base, 10, 'yards', 4);
  assert.equal(result.pounds, 29500);
  assert.equal(result.finishedYards, 29500 / 3700);
  assert.equal(displayQuantity(result.squareFeet, 0), '646');
  assert.deepEqual(result, coverage(base, 14.75, 'tons', 4));
  assert.equal(coverage(base, 10, 'yards', 8).squareFeet, result.squareFeet / 2);
  assert.equal(coverage(base, 1.85, 'tons', 12).squareFeet, 27);
});

test('moisture and grading stay separate, including equal loose and compacted density', () => {
  const sand = pairs.find((p) => p.name === 'Sand, dry');
  const wet = pairs.find((p) => p.name === 'Gravel, wet, uniformly graded');
  assert.equal(coverage(sand, 1, 'yards', 1).squareFeet, 259);
  assert.equal(coverage(wet, 1, 'yards', 1).squareFeet, 324);
  const dryLoose = weights.find((w) => w.label === 'Sand, dry: loose');
  const wetCompacted = weights.find((w) => w.label === 'Sand, wet: in embankment');
  assert.deepEqual(coveragePairs([dryLoose, wetCompacted]), []);
});

test('missing, ambiguous, mismatched or unsupported values produce no choice', () => {
  const loose = weights.find((w) => w.label === 'Sand, dry: loose');
  const compacted = weights.find((w) => w.label === 'Sand, dry: in embankment');
  assert.deepEqual(coveragePairs([loose]), []);
  assert.deepEqual(coveragePairs([loose, compacted, compacted]), []);
  for (const change of [
    { condition: 'estimating' }, { condition: 'bank' }, { label: 'Sand, wet: in embankment' },
    { unit: 'lb/ft3' }, { high: 4000 }, { low: 0, high: 0 }, { scope: 'other' },
    { citation: undefined }, { citation: { ...loose.citation, source: 'other' } },
    { citation: { ...loose.citation, locator: 'other' } },
  ]) {
    assert.deepEqual(coveragePairs([loose, { ...compacted, ...change }]), []);
  }
});

test('reject bad quantities, depth, units and extreme densities without showing a spurious result', () => {
  for (const bad of [NaN, Infinity, -Infinity, null, '', '10', 0, -1, 1e-100, 1e100]) {
    assert.equal(coverage(base, bad, 'tons', 4), null);
    assert.equal(coverage(base, 10, 'yards', bad), null);
  }
  assert.equal(coverage(base, 10, 'tonnes', 4), null);
  assert.equal(coverage(undefined, 10, 'yards', 4), null);
  assert.equal(coverage({ ...base, compacted: 0 }, 10, 'yards', 4), null);
  assert.equal(coverage({ ...base, loose: Number.MAX_VALUE }, 10, 'yards', 4), null);
  assert.equal(coverage({ ...base, compacted: Number.MIN_VALUE }, 10, 'yards', 4), null);
  const small = coverage(base, amountLimits.min, 'tons', depthLimits.max);
  assert.notEqual(displayQuantity(small.squareFeet, 0), '0');
  assert.ok(Number.isFinite(coverage(base, amountLimits.max, 'yards', depthLimits.min).squareFeet));
});
