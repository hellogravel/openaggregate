import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { compareSheet, parseSheet, percentPassing } from '../site/src/lib/sieve-check.js';

const data = file => JSON.parse(readFileSync(new URL(`../data/${file}.json`, import.meta.url), 'utf8'));
const { sieves } = data('sieves');
const ky = data('materials/57-stone').gradations.find(g => g.spec === 'us-ky-size-57');
const tx = data('materials/dense-graded-base').gradations.find(g => g.spec === 'us-tx-247-grade-1-2');

test('accepts 0% and 100%, distinguishes blank from invalid, rejects ranges and signs', () => {
  assert.equal(percentPassing('0%'), 0);
  assert.equal(percentPassing(' 100.0 % '), 100);
  assert.equal(percentPassing('.5'), 0.5);
  assert.equal(percentPassing(' '), null);
  for (const raw of ['100.01', '-1', '10–15', '0x10', '1e1', '10% more', 'Infinity', '1,5', '9%%']) {
    assert.ok(Number.isNaN(percentPassing(raw)), raw);
  }
});

test('the full sieve registry round-trips, including mixed fractions and micrometres', () => {
  const parsed = parseSheet(sieves.map(s => s.label + '\t0').join('\r\n'), sieves);
  assert.deepEqual(parsed.errors, []);
  assert.deepEqual([...parsed.values.keys()], sieves.map(s => s.id));
});

test('matches a supplied sheet by sieve, flags extras, keeps missing rows and includes boundary values', () => {
  const parsed = parseSheet('Sieve,% passing\n#4,12%\n1-1/2" 100\n1 in\t95\n0.5 inches,24.9\nNo. 200;2', sieves);
  assert.deepEqual(parsed.errors, []);
  const { rows, extras } = compareSheet(ky, parsed.values);
  assert.deepEqual(rows.map(r => r.state), ['within', 'within', 'below', 'above', 'missing']);
  assert.deepEqual([...extras], [['no-200', '2']]);
  assert.equal(parsed.values.size, 5);
});

test('never equates metric sieves to US designations, including No. 200', () => {
  const parsed = parseSheet('75 µm,10\n4.75 mm,11\n19mm,70\nNo. 200,5', sieves);
  assert.deepEqual(parsed.errors, []);
  const { rows, extras } = compareSheet(tx, parsed.values);
  assert.deepEqual([...extras.keys()], ['mm-0-075', 'mm-4-75', 'mm-19']);
  assert.deepEqual(rows.filter(r => r.conditional).map(r => r.sieve), ['no-200']);
  assert.equal(rows.find(r => r.conditional).state, 'within');
  assert.equal(rows.find(r => r.sieve === 'no-4').state, 'missing');
});

test('refuses ambiguous, repeated, malformed or retained columns', () => {
  for (const sheet of ['', '4,90', '3/4,89', '#4,98\nNo. 4,90', '1/2 in 0\n0.5 in 2',
    '0.075mm,1\n75um,2', 'No. 4,5,7', '1 in,', 'No. 4\t\t2', '#4 101', 'Sieve,% retained\n1 in,95']) {
    assert.ok(parseSheet(sheet, sieves).errors.length, sheet);
  }
});

test('one-sided limits and increasing percent passing across invalid and missing rows', () => {
  const result = compareSheet({ sieves: [
    { sieve: 'in-1', min: 95 }, { sieve: 'no-4', max: 60 },
    { sieve: 'no-8', max: 20 }, { sieve: 'no-200', max: 10 },
  ] }, new Map([['in-1', '95'], ['no-4', 'bad'], ['no-200', '96']]));
  assert.deepEqual(result.rows.map(r => r.state), ['within', 'invalid', 'missing', 'above']);
  assert.deepEqual(result.rows.map(r => r.rises), [false, false, false, true]);
});

test('only converts cumulative retention when selected and rejects conflicting sheet headers', () => {
  const parse = sheet => parseSheet(sheet, sieves, 'cumulative-retained');
  const result = parse('Sieve,Cumulative % retained\n1 in,0\n#4,90.1%\n#200,100');
  assert.deepEqual(result.errors, []);
  assert.deepEqual([...result.values.values()], ['100', '9.9', '0']);
  assert.ok(parse('Sieve,% retained\n#4,75').errors.length);
  assert.ok(parse('Sieve,Passing\n#4,75').errors.length);
  assert.ok(parseSheet('Sieve,Cumulative % retained\n#4,75', sieves).errors.length);
  assert.ok(parse('#4,100.1').errors.length);
});
