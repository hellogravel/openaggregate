// Printable paper objects: true-size geometry, fitted pages and well-formed PDFs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../tools/lib.mjs';
import { buildAll, OBJECTS, LANGS, PAPERS } from '../tools/print/objects.mjs';
import { PAPER, MM_PER_IN } from '../tools/print/draw.mjs';

const data = loadData();
const sieveById = new Map(data.sieves.sieves.map((s) => [s.id, s]));
const pages = buildAll(data); // throws if any page's content runs into its footer
const close = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-6, `${msg}: ${a} != ${b}`);

test('every object is built in every language and paper size', () => {
  assert.equal(pages.length, OBJECTS.length * LANGS.length * PAPERS.length);
});

test('sizing card openings equal the cited sieve openings', () => {
  for (const p of pages.filter((x) => x.id === 'stone-sizing-card')) {
    const holes = p.page.ops.filter((o) => o.role?.startsWith('hole:'));
    assert.ok(holes.length >= 7, p.file);
    for (const h of holes) {
      const s = sieveById.get(h.role.slice(5));
      const mm = s.opening_mm ?? s.opening_in * MM_PER_IN;
      close(h.w, mm, `${p.file} ${s.id} width`);
      close(h.h, mm, `${p.file} ${s.id} height`);
    }
    close(holes.find((h) => h.role === 'hole:no-4').w, 4.75, 'No. 4 is 4.75 mm');
  }
});

test('slope blocks are drop = slope x level length', () => {
  const p = pages.find((x) => x.file === 'slope-card.en.letter');
  const block = (id, L) => p.page.ops.find((o) => o.role === `block:${id}:${L}`);
  close(block('quarter', 48).h, 1 * MM_PER_IN, '1/4 in per ft on 4 ft = 1 in');
  close(block('two-pct', 24).h, 0.48 * MM_PER_IN, '2% on 2 ft = 0.48 in');
});

test('size chart squares are the band sieve openings', () => {
  const p = pages.find((x) => x.file === 'stone-size-chart.en.a4');
  const sq = (k) => p.page.ops.find((o) => o.role === k);
  close(sq('top:57').w, 25.4, '#57 nearly all pass 1 in');
  close(sq('bottom:57').w, 4.75, '#57 most stay on No. 4');
  close(sq('largest:57').w, 1.5 * 25.4, '#57 none larger than 1 1/2 in');
});

test('PDFs have the right page size and a valid cross-reference table', () => {
  for (const p of pages) {
    const pdf = p.page.toPdf(p.title);
    const s = pdf.toString('latin1');
    assert.ok(s.startsWith('%PDF-1.4'), p.file);
    const box = s.match(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/);
    const pt = (mm) => (mm * 72) / MM_PER_IN;
    assert.ok(Math.abs(+box[1] - pt(PAPER[p.paper].w)) < 0.01 && Math.abs(+box[2] - pt(PAPER[p.paper].h)) < 0.01, `${p.file} MediaBox`);
    const startxref = +s.match(/startxref\n(\d+)/)[1];
    assert.ok(s.slice(startxref).startsWith('xref'), `${p.file} startxref`);
    const offsets = [...s.slice(startxref).matchAll(/^(\d{10}) 00000 n $/gm)].map((m) => +m[1]);
    offsets.forEach((o, i) => assert.ok(s.slice(o).startsWith(`${i + 1} 0 obj`), `${p.file} object ${i + 1}`));
    assert.doesNotMatch(s, /[^\x00-\xff]/, `${p.file} has only single-byte text`);
  }
});

test('every page carries the credit line and every cited source is known', () => {
  const ids = new Set(data.sources.sources.map((s) => s.id));
  for (const p of pages) {
    assert.ok(p.page.ops.some((o) => o.t === 'text' && o.s.startsWith('OpenAggregate (openaggregate.org).')), p.file);
    for (const c of p.cites) assert.ok(ids.has(c.source), `${p.file}: ${c.source}`);
  }
});
