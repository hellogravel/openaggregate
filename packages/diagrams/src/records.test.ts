import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  MATERIAL_ART,
  NO_PARTICLE_PICTURE,
  generateStoneBedParticles,
  gradationCurve,
  pickBand,
  sieveOpeningIn,
  textureFromBand,
  type MaterialRecord,
  type RecordSieve,
} from './index';
import { composeRecordPicture, composeSizeChart } from '../scripts/build-gallery';

const REPO_ROOT = resolve(import.meta.dirname, '../../..');
const dir = resolve(REPO_ROOT, 'data/materials');
const records = readdirSync(dir)
  .filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(resolve(dir, f), 'utf8')) as MaterialRecord);
const sieveFile = JSON.parse(readFileSync(resolve(REPO_ROOT, 'data/sieves.json'), 'utf8')) as {
  sieves: (RecordSieve & { citation?: { source: string; locator: string } })[];
};
const sieves = new Map<string, RecordSieve>(sieveFile.sieves.map((s) => [s.id, s]));

describe('Sieve openings', () => {
  it('cites a public source for every numbered sieve opening and reads inch sieves from their own name', () => {
    for (const s of sieveFile.sieves) {
      if (s.opening_mm !== undefined) {
        expect(s.citation?.source, s.id).toMatch(/^src-/);
        expect(s.citation?.locator, s.id).toBeTruthy();
      }
      if (s.id.startsWith('in-')) expect(sieveOpeningIn(s), s.id).toBeGreaterThan(0);
    }
  });

  it('has an opening for every sieve a recorded band uses', () => {
    for (const r of records) {
      for (const g of r.gradations ?? []) {
        for (const row of g.sieves) expect(sieveOpeningIn(sieves.get(row.sieve)!), `${r.id} ${row.sieve}`).toBeGreaterThan(0);
      }
    }
  });
});

describe('Pictures drawn from material records', () => {
  it('has art direction and a Spanish name for every record', () => {
    for (const r of records.filter((x) => !NO_PARTICLE_PICTURE.has(x.category))) expect(MATERIAL_ART[r.id]?.es, r.id).toBeTruthy();
  });

  it('draws every record band inside its published limits (percent passing by drawn area)', () => {
    let checked = 0;
    for (const r of records.filter((x) => !NO_PARTICLE_PICTURE.has(x.category))) {
      const picked = pickBand(r);
      if (!picked) continue;
      const tex = textureFromBand(r.id, picked.gradation, sieves, MATERIAL_ART[r.id]);
      // A band with a single sieve row cannot be drawn; the record then gets an illustrative texture.
      if (picked.gradation.sieves.length >= 2) expect(tex, r.id).toBeDefined();
      if (!tex || tex.powder) continue;
      const curve = gradationCurve(tex.spec, tex.pxPerInch);
      // A patch big enough to hold a few hundred of the largest stones.
      const side = Math.max(1600, tex.spec.maxPassIn * tex.pxPerInch * 30);
      const particles = generateStoneBedParticles(tex.spec, { x: 0, y: 0, width: side, height: side * 0.75 }, tex.pxPerInch, 7);
      expect(particles.length, r.id).toBeGreaterThan(300);
      const area = (p: (typeof particles)[number]): number => p.sizePx * p.minorPx;
      const total = particles.reduce((n, p) => n + area(p), 0);
      for (const sieve of tex.spec.sieveLimits.filter((l) => l.openingIn > curve.cutoffIn)) {
        const passing = (particles.reduce((n, p) => n + (p.sizeIn <= sieve.openingIn ? area(p) : 0), 0) / total) * 100;
        const lo = Math.max(0, ((sieve.minPercent - curve.pCutoff) / (100 - curve.pCutoff)) * 100);
        const hi = Math.min(100, ((sieve.maxPercent - curve.pCutoff) / (100 - curve.pCutoff)) * 100);
        expect(passing, `${r.id} at ${sieve.sieveLabel}`).toBeGreaterThanOrEqual(lo - 2);
        expect(passing, `${r.id} at ${sieve.sieveLabel}`).toBeLessThanOrEqual(hi + 2);
      }
      for (const p of particles) expect(p.sizeIn, r.id).toBeLessThanOrEqual(tex.spec.maxPassIn + 0.001);
      checked++;
    }
    expect(checked).toBeGreaterThan(25);
  });

  it('gives every record a picture, and states no size where no band is on file', () => {
    for (const r of records) {
      for (const locale of ['en', 'es'] as const) {
        const pic = composeRecordPicture(r, sieves, locale, `t-${r.id}-${locale}`);
        expect(pic, r.id).toBeDefined();
        if (!pic) continue;
        const svg = pic.composed.svg;
        expect(svg).toContain('OpenAggregate (openaggregate.org)');
        expect(svg).not.toMatch(/Hello Gravel(?! \(maintainer\))|AASHTO|ASTM/);
        if (pic.kind === 'band') {
          expect(pickBand(r), r.id).toBeDefined();
          expect(svg).toContain('data-scale-primitive="scale-bar"');
          expect(pic.description).toContain(pickBand(r)!.gradation.citation.locator);
        } else {
          // No scale bar, no coin, and no number in the words under the picture.
          expect(svg, r.id).not.toContain('data-scale-primitive');
          if (pic.kind === 'illustrative') {
            const picked = pickBand(r);
            expect(picked && textureFromBand(r.id, picked.gradation, sieves, MATERIAL_ART[r.id]), r.id).toBeUndefined();
            expect(pic.description, r.id).not.toMatch(/\d/);
          }
        }
      }
    }
  });

  it('draws the size chart with one band per size number and names each source', () => {
    const chart = composeSizeChart(records, sieves, 'en', 't-chart');
    for (const r of records.filter((x) => /^\d+-stone$/.test(x.id))) {
      const picked = pickBand(r);
      if (picked) expect(chart.description, r.id).toContain(picked.spec.agency);
    }
    expect(chart.composed.svg).toContain('data-scale-primitive="scale-bar"');
  });
});
