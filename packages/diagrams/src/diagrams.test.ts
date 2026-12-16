import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  APPROVED_DIAGRAM_TEXT_PAIRS,
  DIAGRAM_COLORS,
  DIAGRAM_LABELS,
  DRIVEWAY_BUILD_SPECS,
  FRENCH_DRAIN_SPECS,
  GUIDE_SECTION_IDS,
  GUIDE_SECTION_MAX_CALLOUT_CHARS,
  GUIDE_SECTION_SPECS,
  PAVER_BASE_SPECS,
  RETAINING_WALL_SPECS,
  SCALE_BAR_IN,
  STATIC_DIAGRAM_IDS,
  STONE_SCALE_PX_PER_INCH,
  STONE_SPECS,
  TRUCK_ACCESS_SPECS,
  US_DIME_DIAMETER_IN,
  US_QUARTER_DIAMETER_IN,
  VOLUME_EQUIVALENCE_SPECS,
  DIAGRAM_VARS,
  gradationCurve,
  buildDrivewayCrossSectionDiagram,
  buildDrivewayStoneScaleDiagram,
  buildFrenchDrainDiagram,
  buildGuideSectionDiagram,
  buildIsometricLayerStackSvg,
  buildMaterialScaleCard,
  buildPaverBaseDiagram,
  buildRetainingWallDiagram,
  buildStoneSizeLadderDiagram,
  buildTruckAccessDiagram,
  buildVolumeScaleDiagram,
  contrastRatio,
  generateStoneBedParticles,
  isQuarterToInchScaleValid,
  meetsWcagAA,
  quarterDiameterPx,
  renderBackyardShovel,
  renderCarTire,
  renderCrownRunoffArrows,
  renderDiagramFigureHtml,
  renderDimensionBracket,
  renderDumpTruckEnvelope,
  renderGardenPlanter,
  renderGardenRake,
  renderHouseFoundation,
  renderMaterialPatch,
  renderPerforatedDrainPipe,
  renderPickupTruck,
  renderScaleBar,
  renderUsDime,
  renderUsQuarter,
  renderWorkBoots,
  renderedFontPx,
  resolveDiagram,
  roundCoord,
  scaleBarLengthPx,
  type CatalogScaleMaterialId,
  type MaterialTextureId,
} from './index';

const REPO_ROOT = resolve(import.meta.dirname, '../../..');

function collectLeafKeys(obj: unknown, prefix = ''): string[] {
  if (!obj || typeof obj !== 'object') return [];
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const next = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'string') {
      keys.push(next);
    } else if (v && typeof v === 'object') {
      keys.push(...collectLeafKeys(v, next));
    }
  }
  return keys.sort();
}

function collectLeafValues(obj: unknown): string[] {
  if (!obj || typeof obj !== 'object') return [];
  const vals: string[] = [];
  for (const v of Object.values(obj)) {
    if (typeof v === 'string') vals.push(v);
    else if (v && typeof v === 'object') vals.push(...collectLeafValues(v));
  }
  return vals;
}

/** Strips localized text nodes and dynamic pill sizing so EN/ES geometry parity is strictly verifiable. */
function stripLocaleTextFromSvg(svg: string): string {
  return svg
    .replace(/aria-label="[^"]*"/g, 'aria-label=""')
    .replace(/data-locale="[^"]*"/g, 'data-locale=""')
    .replace(/<text\b([^>]*)>[^<]*<\/text>/g, '<text$1></text>')
    .replace(/\bwidth="[\d.]+"/g, 'width="W"')
    .replace(/\bx="[\d.]+"/g, 'x="X"');
}

describe('Same-SVG 1:1 physical scale math', () => {
  it('enforces exact 0.955" U.S. quarter to 1.000" scale bar ratio at any pxPerInch', () => {
    expect(US_QUARTER_DIAMETER_IN).toBe(0.955);
    expect(SCALE_BAR_IN).toBe(1.0);

    for (const pxPerInch of [48, 68, 76, 96, 120]) {
      const qDiam = quarterDiameterPx(pxPerInch);
      const barLen = scaleBarLengthPx(pxPerInch, 1);
      expect(isQuarterToInchScaleValid(qDiam, barLen)).toBe(true);
      expect(Math.abs(qDiam / barLen - 0.955)).toBeLessThan(0.002);
    }
  });

  it('embeds matching pxPerInch scale cues inside every driveway stone scale, ladder, and catalog card SVG', () => {
    const allCards = [
      ...buildDrivewayStoneScaleDiagram('en').cards,
      ...buildStoneSizeLadderDiagram('en').cards,
      buildMaterialScaleCard('crushed-concrete', 'en'),
      buildMaterialScaleCard('decomposed-granite', 'en'),
      buildMaterialScaleCard('river-rock', 'en'),
    ];

    for (const card of allCards) {
      const quarterMatch = card.svg.match(
        /data-scale-primitive="us-quarter"[^>]*data-diameter-px="([\d.]+)"[^>]*data-px-per-inch="([\d.]+)"/,
      );
      const barMatch = card.svg.match(
        /data-scale-primitive="scale-bar"[^>]*data-length-px="([\d.]+)"[^>]*data-px-per-inch="([\d.]+)"/,
      );
      expect(quarterMatch).not.toBeNull();
      expect(barMatch).not.toBeNull();

      const qDiamPx = Number(quarterMatch![1]);
      const qScale = Number(quarterMatch![2]);
      const barLenPx = Number(barMatch![1]);
      const barScale = Number(barMatch![2]);

      expect(qScale).toBe(barScale);
      expect(qScale).toBe(STONE_SCALE_PX_PER_INCH);
      expect(isQuarterToInchScaleValid(qDiamPx, barLenPx)).toBe(true);
    }
  });

  it('draws every stone texture from its published gradation band (percent passing by drawn area)', () => {
    for (const id of Object.keys(STONE_SPECS) as (keyof typeof STONE_SPECS)[]) {
      const spec = STONE_SPECS[id];
      const curve = gradationCurve(id, STONE_SCALE_PX_PER_INCH);
      const particles = generateStoneBedParticles(id, { x: 0, y: 0, width: 1600, height: 1200 }, STONE_SCALE_PX_PER_INCH, 7);
      expect(particles.length).toBeGreaterThan(400);
      // In a plan view each size's share of the drawn area stands for its share of the volume,
      // so weight every stone by the area it is actually drawn with.
      const area = (p: (typeof particles)[number]): number => p.sizePx * p.minorPx;
      const total = particles.reduce((n, p) => n + area(p), 0);
      for (const sieve of spec.sieveLimits.filter((l) => l.openingIn > curve.cutoffIn)) {
        const passing = (particles.reduce((n, p) => n + (p.sizeIn <= sieve.openingIn ? area(p) : 0), 0) / total) * 100;
        // Bands are restated for the drawn fraction only (stones coarser than the cutoff).
        const lo = Math.max(0, ((sieve.minPercent - curve.pCutoff) / (100 - curve.pCutoff)) * 100);
        const hi = Math.min(100, ((sieve.maxPercent - curve.pCutoff) / (100 - curve.pCutoff)) * 100);
        expect(passing, `${id} at ${sieve.sieveLabel}`).toBeGreaterThanOrEqual(lo - 1);
        expect(passing, `${id} at ${sieve.sieveLabel}`).toBeLessThanOrEqual(hi + 1);
      }
      for (const p of particles) {
        expect(p.sizeIn).toBeGreaterThanOrEqual(curve.cutoffIn - 0.001);
        expect(p.sizeIn).toBeLessThanOrEqual(spec.maxPassIn);
      }
    }
  });

  it('keeps the clean-stone size order: #4 > #57 > #67 > #8', () => {
    const mean = (id: '4' | '57' | '67' | '8'): number => {
      const ps = generateStoneBedParticles(id, { x: 0, y: 0, width: 600, height: 600 }, STONE_SCALE_PX_PER_INCH, 3);
      return ps.reduce((n, p) => n + p.sizeIn ** 3, 0) / ps.reduce((n, p) => n + p.sizeIn ** 2, 0);
    };
    expect(mean('4')).toBeGreaterThan(mean('57'));
    expect(mean('57')).toBeGreaterThan(mean('67'));
    expect(mean('67')).toBeGreaterThan(mean('8'));
  });

  it('renders the gradation check from the SVG itself (data-stone-in on every drawn stone)', () => {
    const svg = renderMaterialPatch('57', { idPrefix: 't', rect: { x: 0, y: 0, width: 400, height: 300 }, pxPerInch: 68, seed: 5 });
    const sizes = [...svg.matchAll(/data-stone-in="([\d.]+)"/g)].map((m) => Number(m[1]));
    expect(sizes.length).toBeGreaterThan(50);
    expect(Math.max(...sizes)).toBeLessThanOrEqual(STONE_SPECS['57'].maxPassIn);
  });
});

describe('Neutral, unbranded default theme', () => {
  const everySvg = (): string[] => {
    const out: string[] = [];
    for (const locale of ['en', 'es'] as const) {
      for (const id of STATIC_DIAGRAM_IDS) {
        const fig = resolveDiagram(id, locale)!;
        out.push(fig.caption, fig.title, ...[...(fig.panels ?? []), ...(fig.cards ?? [])].map((i) => i.svg));
      }
    }
    out.push(renderPickupTruck({ x: 0, y: 0 }), renderDumpTruckEnvelope({ x: 0, y: 0 }));
    return out;
  };

  it('never names Hello Gravel or uses its orange in pictures or captions', () => {
    for (const text of everySvg()) {
      expect(text).not.toMatch(/hello\s*gravel/i);
      expect(text.toUpperCase()).not.toContain('#F5841F');
      expect(text.toUpperCase()).not.toContain('#E0730E');
      expect(text).not.toContain('hello-orange');
    }
  });

  it('draws trucks in neutral steel with no logo waving-hand cue', () => {
    for (const truck of [renderPickupTruck({ x: 0, y: 0 }), renderDumpTruckEnvelope({ x: 0, y: 0 })]) {
      expect(truck).not.toContain('waving-driver');
      expect(truck).toContain(DIAGRAM_VARS.vehicle);
    }
  });

  it('keeps AASHTO and ASTM out of figure titles', () => {
    for (const locale of ['en', 'es'] as const) {
      for (const id of STATIC_DIAGRAM_IDS) {
        expect(resolveDiagram(id, locale)!.title).not.toMatch(/AASHTO|ASTM/);
      }
    }
  });

  it('cites no manufacturer and no ASTM or AASHTO standard in pictures or captions', () => {
    for (const text of everySvg()) {
      expect(text).not.toMatch(/Allan Block|AASHTO|ASTM/i);
    }
  });

  it('claims no size for trade products, which are drawn with a named state band', () => {
    for (const id of ['pea-gravel', 'river-rock', 'crushed-concrete', 'decomposed-granite'] as const) {
      expect(STONE_SPECS[id].standard).toBe('Borrowed band');
      expect(STONE_SPECS[id].drawnWith).toBeTruthy();
    }
  });

});

describe('WCAG AA token compliance & label legibility across ALL sitewide diagrams', () => {
  it('passes WCAG 2.1 AA for every approved diagram text/surface pair and rejects clay on light surfaces', () => {
    for (const pair of APPROVED_DIAGRAM_TEXT_PAIRS) {
      const ratio = contrastRatio(pair.fg, pair.bg);
      expect(
        meetsWcagAA(pair.fg, pair.bg, { largeText: pair.largeText }),
        `${pair.id} contrast ${ratio.toFixed(2)} failed WCAG AA`,
      ).toBe(true);
    }

    expect(meetsWcagAA(DIAGRAM_COLORS.clay, DIAGRAM_COLORS.paper)).toBe(false);
    expect(meetsWcagAA(DIAGRAM_COLORS.clay, DIAGRAM_COLORS.panel)).toBe(false);
    expect(meetsWcagAA(DIAGRAM_COLORS.clay, DIAGRAM_COLORS.white)).toBe(false);
    expect(meetsWcagAA(DIAGRAM_COLORS.signalGreen, DIAGRAM_COLORS.panel)).toBe(false);
  });

  it('never renders clay text and keeps every readable SVG label >= 12px at 800px desktop and 375px mobile across all static diagrams', () => {
    const mobilePanelWidthPx = 303;
    const desktopWidthByCols: Record<1 | 2 | 3, number> = {
      1: 540,
      2: 340,
      3: 222.6,
    };

    for (const id of STATIC_DIAGRAM_IDS) {
      for (const locale of ['en', 'es'] as const) {
        const resolved = resolveDiagram(id, locale)!;
        expect(resolved, `Failed to resolve ${id}`).not.toBeNull();
        const items = resolved.panels ?? resolved.cards ?? [];
        expect(items.length).toBeGreaterThan(0);

        const desktopW = desktopWidthByCols[resolved.columns];
        for (const item of items) {
          const textTags = (item.svg.match(/<text\b[^>]*>/g) ?? []).filter(
            (t) => !t.includes('aria-hidden="true"'),
          );
          expect(textTags.length).toBeGreaterThan(0);

          for (const tag of textTags) {
            expect(tag).not.toContain('--color-clay');
            expect(tag).not.toContain(DIAGRAM_COLORS.clay);
            const sizeMatch = tag.match(/font-size="([\d.]+)"/);
            expect(sizeMatch, `${id} (${locale}) missing font-size on ${tag}`).not.toBeNull();
            const svgFont = Number(sizeMatch![1]);
            expect(
              renderedFontPx(svgFont, item.viewBoxWidth, mobilePanelWidthPx),
              `${id} (${locale}) text < 12px on 375px mobile`,
            ).toBeGreaterThanOrEqual(12);
            expect(
              renderedFontPx(svgFont, item.viewBoxWidth, desktopW),
              `${id} (${locale}) text < 12px on 800px desktop`,
            ).toBeGreaterThanOrEqual(12);
          }
        }
      }
    }
  });
});

describe('100% EN/ES label parity, voice discipline, and shared geometry', () => {
  it('has identical deep key sets and non-empty strings across EN and ES dictionaries', () => {
    const enKeys = collectLeafKeys(DIAGRAM_LABELS.en);
    const esKeys = collectLeafKeys(DIAGRAM_LABELS.es);
    expect(enKeys.length).toBeGreaterThan(100);
    expect(esKeys).toEqual(enKeys);

    for (const val of [...collectLeafValues(DIAGRAM_LABELS.en), ...collectLeafValues(DIAGRAM_LABELS.es)]) {
      expect(val.trim().length).toBeGreaterThan(0);
    }
  });

  it('obeys docs/VOICE.md ban list in all EN diagram copy', () => {
    const bannedTerms = [
      'leverage',
      'utilize',
      'streamline',
      'seamless',
      'robust',
      'elevate',
      'delve',
      'aggregate',
      'procurement',
    ];
    const allEnCopy = collectLeafValues(DIAGRAM_LABELS.en).join(' ').toLowerCase();
    for (const term of bannedTerms) {
      expect(allEnCopy).not.toContain(term);
    }
  });

  it('produces identical SVG geometry for EN and ES across all static diagram generators', () => {
    for (const id of STATIC_DIAGRAM_IDS) {
      const en = resolveDiagram(id, 'en')!;
      const es = resolveDiagram(id, 'es')!;
      const enItems = en.panels ?? en.cards ?? [];
      const esItems = es.panels ?? es.cards ?? [];
      expect(enItems.length).toBe(esItems.length);
      for (let i = 0; i < enItems.length; i++) {
        expect(stripLocaleTextFromSvg(enItems[i].svg), `Geometry diverged on ${id}[${i}]`).toBe(
          stripLocaleTextFromSvg(esItems[i].svg),
        );
      }
    }
  });
});

describe('Core kit-of-parts primitives, parametric registry, and photo overlay mode', () => {
  it('renders all 15 catalog material textures, 4 scale primitives, 4 editorial silhouettes, and custom layer stacks', () => {
    const materials: MaterialTextureId[] = [
      '4',
      '57',
      '67',
      '8',
      'road-base',
      'pea-gravel',
      'river-rock',
      'crushed-concrete',
      'decomposed-granite',
      'washed-sand',
      'topsoil',
      'mulch',
      'subgrade-soil',
      'geotextile-fabric',
      'poured-concrete',
    ];

    for (const mat of materials) {
      const svg = renderMaterialPatch(mat, {
        idPrefix: `test-${mat}`,
        rect: { x: 0, y: 0, width: 200, height: 140 },
        pxPerInch: 68,
      });
      expect(svg).toContain(`data-material-texture="${mat}"`);
    }

    expect(renderUsQuarter({ idPrefix: 'q', cx: 60, cy: 60, pxPerInch: 76 })).toContain('data-scale-primitive="us-quarter"');
    expect(US_DIME_DIAMETER_IN).toBe(0.705);
    expect(renderUsDime({ idPrefix: 'd', cx: 60, cy: 60, pxPerInch: 76 })).toContain('data-scale-primitive="us-dime"');
    expect(renderScaleBar({ x: 10, y: 10, pxPerInch: 76, label: '1 in' })).toContain('data-scale-primitive="scale-bar"');
    expect(renderDimensionBracket({ orientation: 'vertical', x1: 20, y1: 10, x2: 20, y2: 80, label: '4"' })).toContain('data-scale-primitive="dimension-bracket"');
    expect(renderCrownRunoffArrows({ idPrefix: 'c', peakX: 100, peakY: 40, leftEndX: 40, leftEndY: 70, rightEndX: 160, rightEndY: 70 })).toContain('data-scale-primitive="crown-runoff"');

    expect(renderCarTire({ x: 50, y: 80 })).toContain('data-silhouette="car-tire"');
    expect(renderHouseFoundation({ x: 0, y: 0 })).toContain('data-silhouette="house-foundation"');
    expect(renderPerforatedDrainPipe({ x: 0, y: 0 })).toContain('data-silhouette="perforated-drain-pipe"');
    expect(renderPickupTruck({ x: 0, y: 0 })).toContain('data-silhouette="pickup-truck"');
    expect(renderDumpTruckEnvelope({ x: 0, y: 0 })).toContain('data-silhouette="dump-truck-envelope"');
    expect(renderBackyardShovel({ x: 0, y: 0 })).toContain('data-prop="backyard-shovel"');
    expect(renderGardenRake({ x: 0, y: 0 })).toContain('data-prop="garden-rake"');
    expect(renderWorkBoots({ x: 0, y: 0 })).toContain('data-prop="work-boots"');
    expect(renderGardenPlanter({ x: 0, y: 0 })).toContain('data-prop="garden-planter"');

    // CSS-transformed SVG classes must not share a <g> with an inline SVG transform
    // attribute, or the CSS animation/hover transform overrides the element's placement.
    for (const id of STATIC_DIAGRAM_IDS) {
      const fig = resolveDiagram(id, 'en')!;
      for (const item of [...(fig.panels ?? []), ...(fig.cards ?? [])]) {
        const animatedTags = [
          ...item.svg.matchAll(/<g\b[^>]*class="[^"]*\b(?:oa-wave-hand|oa-inspect-layer)\b[^"]*"[^>]*>/g),
        ].map((m) => m[0]);
        for (const tag of animatedTags) {
          expect(tag, `${id} has SVG transform on CSS-animated group: ${tag}`).not.toMatch(/\btransform="/);
        }
      }
    }


    // Every hover-to-inspect callout key in cutaway diagrams pairs with a matching 3D layer group
    for (const id of ['driveway-cross-section', 'paver-base', 'french-drain', 'retaining-wall']) {
      const fig = resolveDiagram(id, 'en')!;
      for (const panel of fig.panels ?? []) {
        const calloutKeys = new Set(
          [...panel.svg.matchAll(/class="oa-inspect-callout"[^>]*data-inspect-key="(l\d)"/g)].map((m) => m[1]),
        );
        const layerKeys = new Set(
          [...panel.svg.matchAll(/class="oa-inspect-layer"[^>]*data-inspect-key="(l\d)"/g)].map((m) => m[1]),
        );
        for (const key of calloutKeys) {
          expect(layerKeys.has(key), `${id} (${panel.id}) callout ${key} missing matching layer`).toBe(true);
        }
      }
    }

    const customStack = buildIsometricLayerStackSvg({
      id: 'shed-pad',
      locale: 'en',
      ariaLabel: 'Shed pad gravel stack',
      layers: [
        { id: 'soil', material: 'subgrade-soil', thicknessZ: 24, label: 'Native soil', labelY: 220 },
        { id: 'stone', material: '57', thicknessZ: 36, label: '4" #57 stone', labelY: 60 },
      ],
    });
    expect(customStack).toContain('data-diagram="isometric-layer-stack"');
  });

  it('resolves parametric stone-compare:* and material-card:* IDs and emits self-contained figure HTML', () => {
    const compare = resolveDiagram('stone-compare:4:57', 'en');
    expect(compare?.cards?.length).toBe(2);
    expect(compare?.title).toContain('#4 vs. #57');

    const catalogMats: CatalogScaleMaterialId[] = [
      '4', '57', '67', '8', 'road-base', 'pea-gravel', 'river-rock',
      'crushed-concrete', 'decomposed-granite', 'washed-sand', 'topsoil', 'mulch',
    ];
    for (const mat of catalogMats) {
      const html = renderDiagramFigureHtml(`material-card:${mat}`, 'en');
      expect(html).not.toBeNull();
      expect(html).toContain('<figure class="oa-diagram-figure');
      expect(html).toContain('<figcaption');
    }

    expect(resolveDiagram('unknown-diagram', 'en')).toBeNull();
  });

  it('supports calibrated top-down photography passed through as given with full-bleed slice and 1:1 SVG overlay', () => {
    const diagram = buildDrivewayStoneScaleDiagram('en', {
      photos: {
        '57': { src: 'materials/macro-57-calibrated.webp', alt: '#57 crushed stone macro' },
        'road-base': { src: 'materials/macro-road-base-calibrated.webp', alt: 'Road base macro' },
        'pea-gravel': { src: 'materials/macro-pea-gravel-calibrated.webp', alt: 'Pea gravel macro' },
      },
    });

    expect(diagram.caption).toContain('Calibrated top-down photos');
    for (const card of diagram.cards) {
      expect(card.mode).toBe('photo');
      expect(card.svg).toContain('data-render-mode="photo"');
      expect(card.svg).toContain('materials/macro-');
      expect(card.svg).toContain('preserveAspectRatio="xMidYMid slice"');
      expect(card.svg).toContain('data-scale-primitive="us-quarter"');
      expect(card.svg).toContain('data-scale-primitive="scale-bar"');
    }
  });
});

describe('Cross-sections drawn from one public guide each', () => {
  // The words that must appear in each caption: the guide it follows.
  const SOURCE_NAMES: Record<(typeof GUIDE_SECTION_IDS)[number], RegExp> = {
    'dry-well': /New Hampshire DES/,
    'septic-trench': /Iowa.*567—69\.9/,
    'driveway-culvert': /Stark/,
    'construction-entrance': /Ohio EPA.*5\.2/,
    'livestock-pad': /Penn State Extension.*Kentucky AEN-79/,
    'stone-lined-ditch': /Vermont Better Roads Manual \(2024\)/,
  };

  it('registers every guide section as a static diagram with one panel', () => {
    for (const id of GUIDE_SECTION_IDS) {
      expect(STATIC_DIAGRAM_IDS).toContain(id);
      const fig = resolveDiagram(id, 'en')!;
      expect(fig.columns).toBe(1);
      expect(fig.panels).toHaveLength(1);
      expect(fig.panels![0].svg).not.toMatch(/NaN|undefined|Infinity/);
    }
  });

  it('names its guide in the caption and says the drawing is not to scale, in both languages', () => {
    for (const id of GUIDE_SECTION_IDS) {
      const en = buildGuideSectionDiagram(id, 'en');
      const es = buildGuideSectionDiagram(id, 'es');
      expect(en.caption.startsWith('Not to scale. From ')).toBe(true);
      expect(es.caption.startsWith('Escala ilustrativa. Según ')).toBe(true);
      expect(en.caption).toMatch(SOURCE_NAMES[id]);
      expect(es.caption).toMatch(SOURCE_NAMES[id]);
    }
  });

  it('draws the numbers recorded for its guide in specs.ts', () => {
    const inch = (n: number): string => `${n}"`;
    const drawn = (id: (typeof GUIDE_SECTION_IDS)[number], locale: 'en' | 'es'): string => {
      const d = buildGuideSectionDiagram(id, locale);
      return `${d.caption} ${d.panel.svg.replace(/&quot;/g, '"')}`;
    };
    const s = GUIDE_SECTION_SPECS;
    const expected: Record<(typeof GUIDE_SECTION_IDS)[number], string[]> = {
      'dry-well': [inch(s['dry-well'].soilCoverIn), '1/2"', '1 1/2"', `${s['dry-well'].typicalDepthFt} ft`],
      'septic-trench': [
        inch(s['septic-trench'].trenchWidthMinIn),
        inch(s['septic-trench'].trenchWidthMaxIn),
        `≥ ${inch(s['septic-trench'].gravelUnderPipeMinIn)}`,
        `≥ ${inch(s['septic-trench'].separationMinIn)}`,
        '3/4"',
        '2 1/2"',
      ],
      'driveway-culvert': [
        `≥ ${inch(s['driveway-culvert'].coverMinIn)}`,
        `≥ ${inch(s['driveway-culvert'].beddingMinIn)}`,
        `${s['driveway-culvert'].pipeMinLengthFt} ft`,
      ],
      'construction-entrance': [
        `≥ ${inch(s['construction-entrance'].thicknessMinIn)}`,
        inch(s['construction-entrance'].thicknessHeavyUseIn),
        `≥ ${s['construction-entrance'].lengthMinFt} ft`,
        `≥ ${s['construction-entrance'].widthMinFt} ft`,
      ],
      'livestock-pad': [
        `${inch(s['livestock-pad'].coarseMinIn)}–${inch(s['livestock-pad'].coarseMaxIn)}`,
        `≥ ${inch(s['livestock-pad'].fineMinIn)}`,
        `${s['livestock-pad'].padPastFeederFt} ft`,
      ],
      'stone-lined-ditch': [
        `≥ ${s['stone-lined-ditch'].depthBelowShoulderMinFt} ft`,
        inch(s['stone-lined-ditch'].stoneMaxIn),
        `${s['stone-lined-ditch'].stoneAtSlopePct}%`,
      ],
    };
    for (const id of GUIDE_SECTION_IDS) {
      const text = drawn(id, 'en');
      for (const value of expected[id]) expect(text, `${id} should show ${value}`).toContain(value);
    }
  });

  it('keeps every callout line short enough for the label rail in both languages', () => {
    for (const locale of ['en', 'es'] as const) {
      for (const id of GUIDE_SECTION_IDS) {
        for (const [key, line] of Object.entries(DIAGRAM_LABELS[locale].guideSections[id].callouts)) {
          expect(line.length, `${locale} ${id}.${key}: "${line}"`).toBeLessThanOrEqual(GUIDE_SECTION_MAX_CALLOUT_CHARS);
        }
      }
    }
  });
});
