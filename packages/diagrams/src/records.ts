/**
 * Turns an OpenAggregate material record (data/materials/<id>.json) into what the texture
 * generator needs. Nothing here states a size of its own: every sieve opening comes from
 * data/sieves.json and every percent passing from the record's cited band.
 *
 * Records with no band on file get an illustrative texture. Its internal sizes are art
 * direction only, so it is drawn with no scale bar and no coin, and its label says no size
 * is stated.
 */

import { gradationCurve, percentPassingAt } from './primitives/materials';
import type { BandTextureSpec, SievePassingLimit, StoneShape, TextureTone } from './specs';

export interface RecordSieve {
  readonly id: string;
  readonly label: string;
  readonly opening_in?: number;
  readonly opening_mm?: number;
}

export interface RecordCitation {
  readonly source: string;
  readonly locator: string;
}

export interface RecordGradation {
  readonly spec: string;
  readonly citation: RecordCitation;
  readonly sieves: readonly { readonly sieve: string; readonly min?: number; readonly max?: number }[];
}

export interface RecordSpecName {
  readonly key: string;
  readonly jurisdiction: string;
  readonly agency: string;
  readonly designation: string;
  readonly match?: string;
  readonly citation: RecordCitation;
}

export interface MaterialRecord {
  readonly id: string;
  readonly category: string;
  readonly title: string;
  readonly names: {
    readonly consumer: readonly { readonly name: string; readonly lang?: string; readonly primary?: boolean }[];
    readonly spec?: readonly RecordSpecName[];
  };
  readonly gradations?: readonly RecordGradation[];
}

const MM_PER_IN = 25.4;

/** Sieve opening in inches, or undefined when data/sieves.json has no opening for it yet. */
export function sieveOpeningIn(sieve: RecordSieve): number | undefined {
  if (sieve.opening_in !== undefined) return sieve.opening_in;
  if (sieve.opening_mm !== undefined) return sieve.opening_mm / MM_PER_IN;
  return undefined;
}

// ---------------------------------------------------------------------------------------------
// Art direction: particle shape, color family and the Spanish name. No sizes.

export type IllustrativeGrain = 'sand' | 'chip' | 'gravel' | 'graded' | 'cobble' | 'boulder';

export interface MaterialArt {
  readonly shape: StoneShape;
  readonly tone: TextureTone;
  readonly es: string;
  /** Only read when the record has no band: which stock illustrative bed to draw. */
  readonly grain?: IllustrativeGrain;
}

const size = (n: string): MaterialArt => ({ shape: 'angular-clean', tone: 'stone', es: `Piedra #${n}`, grain: 'chip' });

export const MATERIAL_ART: Readonly<Record<string, MaterialArt>> = {
  '1-stone': size('1'),
  '2-stone': size('2'),
  '24-stone': size('24'),
  '3-stone': size('3'),
  '357-stone': size('357'),
  '4-stone': size('4'),
  '467-stone': size('467'),
  '5-stone': size('5'),
  '56-stone': size('56'),
  '57-stone': size('57'),
  '6-stone': size('6'),
  '67-stone': size('67'),
  '68-stone': size('68'),
  '7-stone': size('7'),
  '78-stone': size('78'),
  '8-stone': size('8'),
  '89-stone': size('89'),
  '9-stone': size('9'),
  'bank-run-gravel': { shape: 'rounded-smooth', tone: 'pebble', es: 'Grava de banco', grain: 'graded' },
  boulders: { shape: 'rounded-smooth', tone: 'stone', es: 'Rocas ornamentales', grain: 'boulder' },
  caliche: { shape: 'angular-with-fines', tone: 'shell', es: 'Caliche', grain: 'graded' },
  'chip-seal-aggregate': { shape: 'angular-clean', tone: 'stone', es: 'Gravilla para riego de sello', grain: 'chip' },
  'concrete-sand': { shape: 'angular-clean', tone: 'sand', es: 'Arena para concreto', grain: 'sand' },
  'crushed-glass': { shape: 'angular-clean', tone: 'glass', es: 'Vidrio triturado', grain: 'chip' },
  'crushed-gravel': { shape: 'angular-clean', tone: 'pebble', es: 'Grava triturada', grain: 'gravel' },
  'crushed-shell': { shape: 'angular-clean', tone: 'shell', es: 'Concha triturada', grain: 'chip' },
  'crusher-run': { shape: 'angular-with-fines', tone: 'stone', es: 'Todo uno de trituración', grain: 'graded' },
  'decomposed-granite': { shape: 'angular-with-fines', tone: 'granite', es: 'Granito descompuesto', grain: 'graded' },
  'dense-graded-base': { shape: 'angular-with-fines', tone: 'stone', es: 'Base de granulometría densa', grain: 'graded' },
  'drainage-aggregate': { shape: 'angular-clean', tone: 'stone', es: 'Piedra para drenaje', grain: 'gravel' },
  'drainage-sand': { shape: 'rounded-smooth', tone: 'sand', es: 'Arena para drenaje', grain: 'sand' },
  'fill-sand': { shape: 'rounded-smooth', tone: 'sand', es: 'Arena de relleno', grain: 'sand' },
  'gabion-stone': { shape: 'angular-clean', tone: 'stone', es: 'Piedra para gaviones', grain: 'cobble' },
  'granular-fill': { shape: 'angular-with-fines', tone: 'stone', es: 'Relleno granular', grain: 'graded' },
  'lava-rock': { shape: 'angular-clean', tone: 'lava', es: 'Roca volcánica', grain: 'gravel' },
  limerock: { shape: 'angular-with-fines', tone: 'white', es: 'Roca caliza blanda', grain: 'graded' },
  'lightweight-aggregate': { shape: 'rounded-smooth', tone: 'lava', es: 'Esquisto expandido', grain: 'chip' },
  'manufactured-sand': { shape: 'angular-clean', tone: 'stone', es: 'Arena manufacturada', grain: 'sand' },
  'marble-chips': { shape: 'angular-clean', tone: 'white', es: 'Gravilla de mármol', grain: 'chip' },
  'mineral-filler': { shape: 'angular-with-fines', tone: 'stone', es: 'Relleno mineral', grain: 'sand' },
  'mortar-sand': { shape: 'rounded-smooth', tone: 'sand', es: 'Arena para mortero', grain: 'sand' },
  'natural-sand': { shape: 'rounded-smooth', tone: 'sand', es: 'Arena natural', grain: 'sand' },
  'open-graded-permeable-base': { shape: 'angular-clean', tone: 'stone', es: 'Base permeable', grain: 'gravel' },
  'paver-bedding-sand': { shape: 'angular-clean', tone: 'sand', es: 'Arena de asiento para adoquines', grain: 'sand' },
  'paver-joint-sand': { shape: 'angular-clean', tone: 'sand', es: 'Arena para juntas de adoquines', grain: 'sand' },
  'polymeric-sand': { shape: 'angular-clean', tone: 'sand', es: 'Arena polimérica', grain: 'sand' },
  'pea-gravel': { shape: 'rounded-smooth', tone: 'pebble', es: 'Gravilla redonda', grain: 'chip' },
  'pipe-bedding-sand': { shape: 'rounded-smooth', tone: 'sand', es: 'Arena de asiento para tubería', grain: 'sand' },
  'play-sand': { shape: 'rounded-smooth', tone: 'sand', es: 'Arena para juegos', grain: 'sand' },
  'quarry-spalls': { shape: 'angular-clean', tone: 'stone', es: 'Piedra de cantera gruesa', grain: 'cobble' },
  'reclaimed-asphalt-pavement': { shape: 'angular-with-fines', tone: 'dark', es: 'Fresado de asfalto', grain: 'graded' },
  'recycled-concrete-aggregate': { shape: 'angular-with-fines', tone: 'concrete', es: 'Concreto triturado', grain: 'graded' },
  riprap: { shape: 'angular-clean', tone: 'stone', es: 'Escollera', grain: 'cobble' },
  'river-rock': { shape: 'rounded-smooth', tone: 'pebble', es: 'Piedra de río', grain: 'cobble' },
  'select-fill': { shape: 'angular-with-fines', tone: 'granite', es: 'Relleno selecto', grain: 'graded' },
  'shell-base': { shape: 'angular-with-fines', tone: 'shell', es: 'Base de concha', grain: 'graded' },
  slag: { shape: 'angular-clean', tone: 'slag', es: 'Escoria', grain: 'gravel' },
  'stone-screenings': { shape: 'angular-with-fines', tone: 'stone', es: 'Polvo de piedra', grain: 'sand' },
  'structure-backfill': { shape: 'angular-with-fines', tone: 'stone', es: 'Relleno granular para estructuras', grain: 'graded' },
  'subbase-aggregate': { shape: 'angular-with-fines', tone: 'stone', es: 'Subbase granular', grain: 'graded' },
  'surface-aggregate': { shape: 'angular-with-fines', tone: 'stone', es: 'Grava para caminos', grain: 'graded' },
  'putting-green-rootzone-mix': { shape: 'rounded-smooth', tone: 'sand', es: 'Mezcla para green de golf', grain: 'sand' },
  'putting-green-gravel': { shape: 'rounded-smooth', tone: 'pebble', es: 'Capa de grava para green de golf', grain: 'chip' },
  'intermediate-layer-sand': { shape: 'rounded-smooth', tone: 'sand', es: 'Arena de capa intermedia', grain: 'sand' },
  'bunker-sand': { shape: 'angular-clean', tone: 'sand', es: 'Arena para búnker', grain: 'sand' },
  'athletic-field-rootzone-sand': { shape: 'rounded-smooth', tone: 'sand', es: 'Arena para campos deportivos', grain: 'sand' },
  'infield-mix': { shape: 'angular-with-fines', tone: 'sand', es: 'Mezcla para cuadro de béisbol', grain: 'sand' },
  'arena-footing-sand': { shape: 'angular-clean', tone: 'sand', es: 'Arena para picadero', grain: 'sand' },
  'volleyball-sand': { shape: 'rounded-smooth', tone: 'sand', es: 'Arena para vóley playa', grain: 'sand' },
};

/** Records that are not mineral aggregate (mulch, soil, rubber, geosynthetics): no stone-bed picture is drawn. */
export const NOT_DRAWN_CATEGORIES: ReadonlySet<string> = new Set(['mulch', 'soil', 'geosynthetic']);
export const NOT_DRAWN_IDS: ReadonlySet<string> = new Set(['crumb-rubber-infill', 'infield-conditioner']);
export const isDrawn = (record: { readonly id: string; readonly category: string }): boolean =>
  !NOT_DRAWN_CATEGORIES.has(record.category) && !NOT_DRAWN_IDS.has(record.id);
/** Categories that are not loose particles (fabric, grid, cells): no stone-bed picture is drawn. */
export const NO_PARTICLE_PICTURE: ReadonlySet<string> = new Set(['geosynthetic']);

export const DEFAULT_ART: MaterialArt = { shape: 'angular-clean', tone: 'stone', es: '', grain: 'gravel' };

// ---------------------------------------------------------------------------------------------
// Picking the band a material is drawn with

/** The record page shows this band as its example for road base. */
const PINNED: Readonly<Record<string, string>> = { 'dense-graded-base': 'us-va-21a' };
const JURISDICTION_ORDER = ['US-KY', 'US-VA', 'US-FL', 'US-SC', 'US-HI'];

export interface PickedBand {
  readonly gradation: RecordGradation;
  readonly spec: RecordSpecName;
}

/**
 * One band per record, chosen by a fixed rule so the picture is reproducible: a pinned band,
 * else a band whose spec uses the material's own designation, in the order Kentucky, Virginia,
 * Florida, South Carolina, Hawaii, else the first band in the record.
 */
export function pickBand(record: MaterialRecord, specKey?: string): PickedBand | undefined {
  const specs = record.names.spec ?? [];
  const joined = (record.gradations ?? [])
    .map((gradation) => ({ gradation, spec: specs.find((s) => s.key === gradation.spec) }))
    .filter((x): x is PickedBand => x.spec !== undefined);
  if (joined.length === 0) return undefined;
  const wanted = specKey ?? PINNED[record.id];
  if (wanted) {
    const hit = joined.find((x) => x.spec.key === wanted);
    if (hit || specKey) return hit;
  }
  const rank = (x: PickedBand): number => {
    const j = JURISDICTION_ORDER.indexOf(x.spec.jurisdiction);
    return (x.spec.match === 'designated' ? 0 : 100) + (j === -1 ? JURISDICTION_ORDER.length : j);
  };
  return [...joined].sort((a, b) => rank(a) - rank(b))[0];
}

// ---------------------------------------------------------------------------------------------
// Band to texture spec, and the scale it is drawn at

function limitsOf(gradation: RecordGradation, sieves: ReadonlyMap<string, RecordSieve>): SievePassingLimit[] {
  const out: SievePassingLimit[] = [];
  for (const row of gradation.sieves) {
    const sieve = sieves.get(row.sieve);
    const openingIn = sieve ? sieveOpeningIn(sieve) : undefined;
    if (!sieve || openingIn === undefined) continue;
    out.push({
      sieveLabel: sieve.label,
      openingIn,
      openingMm: openingIn * MM_PER_IN,
      // A one-sided entry ("Min. 100", "Max. 5") is open on its other side.
      minPercent: row.min ?? 0,
      maxPercent: row.max ?? 100,
    });
  }
  return out.sort((a, b) => b.openingIn - a.openingIn);
}

function midCurve(limits: readonly SievePassingLimit[]): { d: number; p: number }[] {
  const pts = limits.map((l) => ({ d: l.openingIn, p: (l.minPercent + l.maxPercent) / 2 })).sort((a, b) => a.d - b.d);
  for (let i = 1; i < pts.length; i++) pts[i].p = Math.max(pts[i].p, pts[i - 1].p);
  return pts;
}

/** Pixels per inch a band is drawn at, by its top size. 68 is life size. */
export type ScaleTier = 272 | 68 | 34 | 17;
export const LIFE_SIZE_PX_PER_IN = 68;
const NO_4_IN = 4.75 / MM_PER_IN;

export function scaleTierFor(limits: readonly SievePassingLimit[]): ScaleTier {
  const top = limits[0]?.openingIn ?? 1;
  if (top <= 0.5 && percentPassingAt(midCurve(limits), NO_4_IN) >= 60) return 272;
  if (top <= 2) return 68;
  if (top <= 4) return 34;
  return 17;
}

export interface RecordTexture {
  readonly spec: BandTextureSpec;
  readonly pxPerInch: ScaleTier;
  /**
   * Percent of the band, by the middle of its limits, that is finer than the smallest grain
   * that can be drawn. When most of it is, the material is drawn as powder with no grains.
   */
  readonly undrawnPercent: number;
  readonly powder: boolean;
}

export function textureFromBand(id: string, gradation: RecordGradation, sieves: ReadonlyMap<string, RecordSieve>, art: MaterialArt): RecordTexture | undefined {
  const limits = limitsOf(gradation, sieves);
  if (limits.length < 2) return undefined;
  const pxPerInch = scaleTierFor(limits);
  const top = limits[0];
  const bottom = limits[limits.length - 1];
  const base = {
    id,
    tone: art.tone,
    maxPassIn: top.minPercent >= 100 ? top.openingIn : top.openingIn * 1.1,
    typicalMinIn: bottom.openingIn / 2,
    typicalMaxIn: top.openingIn,
    finesFloorIn: (0.06 * LIFE_SIZE_PX_PER_IN) / pxPerInch,
    sieveLimits: limits,
  };
  // Share of the band, on the curve the generator draws, that is finer than the smallest
  // grain it can draw. The fines matrix is drawn when that share is real.
  const undrawnPercent = gradationCurve({ ...base, shape: 'angular-clean', hasFines: false }, pxPerInch).pCutoff;
  const hasFines = undrawnPercent >= 8;
  const shape: StoneShape = art.shape === 'rounded-smooth' ? 'rounded-smooth' : hasFines ? 'angular-with-fines' : 'angular-clean';
  return {
    spec: { ...base, shape, hasFines },
    pxPerInch,
    undrawnPercent,
    powder: undrawnPercent > 75,
  };
}

// ---------------------------------------------------------------------------------------------
// Illustrative beds for records with no band. Sizes below are drawing instructions, not data.

const ILLUSTRATIVE_BEDS: Readonly<Record<IllustrativeGrain, { readonly fines: boolean; readonly rows: readonly (readonly [number, number, number])[] }>> = {
  sand: { fines: true, rows: [[0.19, 100, 100], [0.09, 60, 80], [0.045, 30, 50]] },
  chip: { fines: false, rows: [[0.5, 100, 100], [0.375, 85, 100], [0.19, 10, 30], [0.09, 0, 10]] },
  gravel: { fines: false, rows: [[1, 100, 100], [0.75, 90, 100], [0.375, 20, 55], [0.19, 0, 10]] },
  graded: { fines: true, rows: [[1, 100, 100], [0.75, 70, 100], [0.375, 50, 80], [0.19, 30, 65], [0.023, 10, 40]] },
  cobble: { fines: false, rows: [[2.6, 100, 100], [2, 80, 100], [1.2, 10, 40], [0.8, 0, 10]] },
  boulder: { fines: false, rows: [[4.4, 100, 100], [3.4, 70, 100], [2.2, 0, 20]] },
};

export function illustrativeTexture(id: string, art: MaterialArt): BandTextureSpec {
  const bed = ILLUSTRATIVE_BEDS[art.grain ?? 'gravel'];
  const sieveLimits = bed.rows.map(([openingIn, minPercent, maxPercent]) => ({ sieveLabel: '', openingIn, openingMm: openingIn * MM_PER_IN, minPercent, maxPercent }));
  const shape: StoneShape = art.shape === 'rounded-smooth' ? 'rounded-smooth' : bed.fines ? 'angular-with-fines' : 'angular-clean';
  return {
    id: `${id}-illustrative`,
    shape,
    tone: art.tone,
    hasFines: bed.fines,
    maxPassIn: sieveLimits[0].openingIn,
    typicalMinIn: sieveLimits[sieveLimits.length - 1].openingIn / 2,
    typicalMaxIn: sieveLimits[0].openingIn,
    sieveLimits,
  };
}

/** Primary consumer name with a capital first letter, as the site prints it. */
export function recordDisplayName(record: MaterialRecord): string {
  const name = (record.names.consumer.find((n) => n.primary) ?? record.names.consumer[0])?.name ?? record.title;
  return name.replace(/^./, (c) => c.toUpperCase());
}
