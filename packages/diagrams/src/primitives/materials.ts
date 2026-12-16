/**
 * Tactile SVG material fills and textures for OpenAggregate diagrams.
 * Covers clean angular stone (state size numbers 4, 57, 67, 8),
 * packed road base, smooth rounded stone (pea gravel, river rock),
 * subgrade soil, core-blue geotextile fabric, and poured concrete.
 */

import {
  createRng,
  inchesToPx,
  isoProject,
  pointsToPath,
  roundCoord,
  type IsoOrigin,
  type Point2D,
} from '../scale';
import {
  STONE_SPECS,
  type BandTextureSpec,
  type CleanStoneGrade,
  type MaterialTextureId,
  type StoneGradationSpec,
  type TextureTone,
} from '../specs';
import { DIAGRAM_COLORS, DIAGRAM_VARS, MINERAL_SHADES } from '../tokens';

export interface Rect2D {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface StoneParticle {
  readonly cx: number;
  readonly cy: number;
  /**
   * Sieve size in inches: the intermediate dimension that decides which sieve a stone passes.
   * Drawn as the stone's short axis in plan view; the long axis is longer by the aspect ratio.
   */
  readonly sizeIn: number;
  /** Major axis size in SVG units at the caller's pxPerInch. */
  readonly sizePx: number;
  /** Minor axis size in SVG units. */
  readonly minorPx: number;
  readonly rotationDeg: number;
  readonly shape: StoneGradationSpec['shape'];
  readonly bodyFill: string;
  readonly facetFill: string;
  readonly shadowFill: string;
  readonly polygonPoints?: readonly Point2D[];
  readonly facetPoints?: readonly Point2D[];
}

export interface MaterialPatchOptions {
  readonly idPrefix: string;
  readonly rect: Rect2D;
  /** Same-SVG scale factor shared with the 0.955" quarter and 1" scale bar. */
  readonly pxPerInch: number;
  readonly seed?: number;
  readonly soilVariant?: 'firm' | 'soft';
}

const ANGULAR_BODY_SHADES = [
  MINERAL_SHADES.stoneLight,
  MINERAL_SHADES.stoneMid,
  '#CEC7BC',
  '#B6AEA2',
  '#A59D91',
] as const;

const ANGULAR_FACET_SHADES = [
  '#EAE5DC',
  '#E1DBD1',
  '#D8D2C7',
  '#CFC8BC',
] as const;

const CRUSHED_CONCRETE_SHADES = [
  MINERAL_SHADES.crushedConcreteLight,
  MINERAL_SHADES.crushedConcreteMid,
  '#D8D3CA',
  '#BDB7AC',
] as const;

const DG_BODY_SHADES = [
  MINERAL_SHADES.dgLight,
  MINERAL_SHADES.dgBase,
  '#C2AA83',
  '#B49B74',
] as const;

const ROUNDED_PEBBLE_SHADES = [
  MINERAL_SHADES.pebbleWarm1,
  MINERAL_SHADES.pebbleWarm2,
  MINERAL_SHADES.pebbleWarm3,
  MINERAL_SHADES.pebbleWarm4,
  '#CDBAA1',
  '#B8A58E',
] as const;

/** A built-in material id, or a band read from a material record (see records.ts). */
export type BandRef = StoneGradationSpec['id'] | BandTextureSpec;

function resolveBand(ref: BandRef): BandTextureSpec {
  return typeof ref === 'string' ? STONE_SPECS[ref] : ref;
}

function toneOf(spec: BandTextureSpec): TextureTone {
  if (spec.tone) return spec.tone;
  if (spec.id === 'crushed-concrete') return 'concrete';
  if (spec.id === 'decomposed-granite') return 'granite';
  return spec.shape === 'rounded-smooth' ? 'pebble' : 'stone';
}

/** Muted body shades for the tones only record-driven and illustrative textures use. */
const EXTRA_TONE_SHADES: Partial<Record<TextureTone, { readonly body: readonly string[]; readonly facet: string; readonly backdrop: string }>> = {
  sand: { body: ['#E6D3AE', '#D6C097', '#C7AE82', '#B99F76'], facet: '#F2E6CC', backdrop: '#A8926E' },
  dark: { body: ['#4A4743', '#5A5651', '#3C3936', '#6A655F'], facet: '#8A847C', backdrop: '#2B2826' },
  lava: { body: ['#7A4A3C', '#8C5847', '#663E33', '#9A6853'], facet: '#B88672', backdrop: '#3E2620' },
  white: { body: ['#F2EFE9', '#E6E2DA', '#DAD5CC', '#ECE8E1'], facet: '#FBFAF7', backdrop: '#8E877C' },
  shell: { body: ['#EFE6D6', '#E2D6C1', '#D5C7AE', '#F5EEE2'], facet: '#FAF6EE', backdrop: '#9A8D78' },
  glass: { body: ['#C9D6CF', '#B4C6BF', '#D9E2DC', '#A3B8B1'], facet: '#EEF3F0', backdrop: '#5F6E69' },
  slag: { body: ['#77736E', '#8A8680', '#64605C', '#9A958E'], facet: '#B5B0A8', backdrop: '#35322F' },
};

/** Shared stone styles. Class names are prefixed so inlined SVGs do not collide with page CSS. */
const STONE_STYLE = `.oa-sl{stroke:${DIAGRAM_COLORS.ink};stroke-width:1.05;stroke-linejoin:round}.oa-sw{stroke-width:1.35}.oa-sf{fill-opacity:.62;stroke:none}.oa-sh{fill-opacity:.58;stroke:none}`;

/** Compact closed path with 1-decimal coordinates (0.1 px is about 0.001 in at 76 px/in). */
const ISO_STONE_STYLE = `.oa-it{stroke:${DIAGRAM_COLORS.ink};stroke-width:.95;stroke-linejoin:round}.oa-if{fill-opacity:.65;stroke:none}`;
const ISO_STROKE_ATTRS = `stroke="${DIAGRAM_VARS.ink}" stroke-width="0.9" stroke-linejoin="round"`;

function pointsToCompactPath(points: readonly Point2D[]): string {
  if (points.length === 0) return '';
  const f = (n: number): string => String(roundCoord(n, 1));
  return `M${points.map((pt) => `${f(pt.x)} ${f(pt.y)}`).join('L')}Z`;
}

/**
 * Packs a run of small <circle> dots into one stroked path per color, size and opacity.
 * Each dot becomes "Mx yh0" with a round cap, which is a quarter of the bytes of a <circle>.
 */
export function compactDots(markup: string, defaults: { readonly fill?: string; readonly opacity?: number } = {}): string {
  const buckets = new Map<string, string[]>();
  const re = /<circle\b([^>]*)\/>/g;
  const attr = (a: string, name: string): string | undefined => {
    const m = new RegExp(`\\s${name}="([^"]*)"`).exec(a);
    return m ? m[1] : undefined;
  };
  for (let m = re.exec(markup); m; m = re.exec(markup)) {
    const a = m[1];
    const cx = Number(attr(a, 'cx') ?? 0);
    const cy = Number(attr(a, 'cy') ?? 0);
    const r = Math.max(0.5, Math.round(Number(attr(a, 'r') ?? 1) * 2) / 2);
    const fill = attr(a, 'fill') ?? defaults.fill ?? DIAGRAM_COLORS.ink;
    const op = Math.round(Number(attr(a, 'opacity') ?? defaults.opacity ?? 1) * 20) / 20;
    const key = `${fill}|${r}|${op}`;
    const list = buckets.get(key) ?? [];
    list.push(`M${roundCoord(cx, 1)} ${roundCoord(cy, 1)}h0`);
    buckets.set(key, list);
  }
  return [...buckets.entries()].map(([key, segs]) => {
    const [fill, r, op] = key.split('|');
    const opAttr = Number(op) < 1 ? ` stroke-opacity="${op}"` : '';
    return `<path d="${segs.join('')}" fill="none" stroke="${fill}" stroke-width="${Number(r) * 2}" stroke-linecap="round"${opAttr}/>`;
  }).join('');
}

function pick<T>(items: readonly T[], rng: () => number): T {
  return items[Math.floor(rng() * items.length) % items.length];
}

function buildAngularPolygon(
  cx: number,
  cy: number,
  majorRx: number,
  minorRy: number,
  rotationRad: number,
  rng: () => number,
): { body: Point2D[]; facet: Point2D[] } {
  const vertexCount = 5 + Math.floor(rng() * 3); // 5 to 7 crushed facets
  const rawAngles: number[] = [];
  for (let i = 0; i < vertexCount; i++) {
    const base = (i / vertexCount) * Math.PI * 2;
    const jitter = (rng() - 0.5) * ((Math.PI * 2) / vertexCount) * 0.42;
    rawAngles.push(base + jitter);
  }
  rawAngles.sort((a, b) => a - b);

  const cosR = Math.cos(rotationRad);
  const sinR = Math.sin(rotationRad);

  const body: Point2D[] = rawAngles.map((theta) => {
    const rFactor = 0.78 + rng() * 0.22;
    const lx = Math.cos(theta) * majorRx * rFactor;
    const ly = Math.sin(theta) * minorRy * rFactor;
    return {
      x: roundCoord(cx + lx * cosR - ly * sinR),
      y: roundCoord(cy + lx * sinR + ly * cosR),
    };
  });

  // Sunlit upper-left cleavage plane inside the crushed stone polygon
  const topVertices = body.slice(0, Math.min(3, body.length));
  const innerCenter: Point2D = {
    x: roundCoord(cx + (rng() - 0.35) * majorRx * 0.22),
    y: roundCoord(cy + (rng() - 0.25) * minorRy * 0.22),
  };
  const facet: Point2D[] = [...topVertices, innerCenter];

  return { body, facet };
}

export interface GradationCurve {
  /** Points of (sieve opening in inches, percent passing by mass), ascending, from 0 to 100. */
  readonly points: readonly { readonly d: number; readonly p: number }[];
  /** Smallest particle drawn; finer material is shown as the fines matrix or voids. */
  readonly cutoffIn: number;
  /** Percent passing (by mass) at the cutoff. */
  readonly pCutoff: number;
  /** Root-mean-square sieve size of the drawn stones, by count: sets the packing grid so stones fill the patch. */
  readonly areaMeanIn: number;
}

/** Smallest stone drawn, in px. Anything finer reads as dust at diagram scale. */
const MIN_VISIBLE_PX = 3;

/**
 * Builds a piecewise curve through the middle of each published band (percent passing by mass
 * at each sieve). A zero point is added below the finest sieve: half its opening for clean
 * stone, or the material's typical minimum when the bands stop above the fines.
 */
export function gradationCurve(specId: BandRef, pxPerInch: number): GradationCurve {
  const spec = resolveBand(specId);
  const pts = spec.sieveLimits
    .map((l) => ({ d: l.openingIn, p: (l.minPercent + l.maxPercent) / 2 }))
    .sort((a, b) => a.d - b.d);
  // Force a monotone curve.
  for (let i = 1; i < pts.length; i++) pts[i].p = Math.max(pts[i].p, pts[i - 1].p);
  const lowest = pts[0];
  if (lowest.p > 0) {
    const floorD = lowest.p <= 10 ? lowest.d / 2 : Math.min(spec.typicalMinIn, lowest.d * 0.8);
    pts.unshift({ d: floorD, p: 0 });
  }
  const top = pts[pts.length - 1];
  if (top.p < 100) pts.push({ d: top.d * 1.1, p: 100 });

  const cutoffIn = Math.max(pts[0].d, MIN_VISIBLE_PX / pxPerInch, spec.hasFines ? (spec.finesFloorIn ?? 0.06) : 0);
  const pCutoff = percentPassingAt(pts, cutoffIn);

  // A plan view shows each size in proportion to its volume (a cut surface's area fraction
  // equals the volume fraction), so stones are drawn with count proportional to dm / d^2.
  let num = 0;
  let den = 0;
  for (let i = 1; i < pts.length; i++) {
    const d0 = Math.max(pts[i - 1].d, cutoffIn);
    const d1 = pts[i].d;
    if (d1 <= d0) continue;
    const dm = percentPassingAt(pts, d1) - percentPassingAt(pts, d0);
    const dMid = Math.sqrt(d0 * d1);
    num += dm; // sum of (dm / d^2) * d^2
    den += dm / (dMid * dMid);
  }
  return { points: pts, cutoffIn, pCutoff, areaMeanIn: den > 0 ? Math.sqrt(num / den) : spec.typicalMaxIn };
}

/** Percent passing at size d, interpolated linearly in log(size). */
export function percentPassingAt(points: readonly { d: number; p: number }[], d: number): number {
  if (d <= points[0].d) return points[0].p;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (d <= b.d) {
      const t = (Math.log(d) - Math.log(a.d)) / (Math.log(b.d) - Math.log(a.d));
      return a.p + t * (b.p - a.p);
    }
  }
  return 100;
}

function sizeAtPercent(points: readonly { d: number; p: number }[], p: number): number {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (p <= b.p && b.p > a.p) {
      const t = (p - a.p) / (b.p - a.p);
      return Math.exp(Math.log(a.d) + t * (Math.log(b.d) - Math.log(a.d)));
    }
  }
  return points[points.length - 1].d;
}

/**
 * Draws one sieve size above the visible cutoff. Sizes are drawn by mass from the curve, then
 * thinned in proportion to 1/d^2, because each stone is drawn with plan area proportional to
 * d^2. The drawn stones then cover the patch the way the mass is split, which the tests check
 * by weighting each stone by its drawn area.
 */
export function sampleSieveSizeIn(curve: GradationCurve, rng: () => number): number {
  for (let tries = 0; tries < 10000; tries++) {
    const p = curve.pCutoff + rng() * (100 - curve.pCutoff);
    const d = Math.max(curve.cutoffIn, sizeAtPercent(curve.points, p));
    const r = curve.cutoffIn / d;
    if (rng() <= r * r) return d;
  }
  return curve.areaMeanIn;
}

/**
 * Deterministically generates 1:1 physical-scale stone particles for a rectangular patch.
 * Each particle's sieve size (`sizeIn`) is drawn from the material's gradation band, so tests
 * can check the rendered geometry against the published percent passing.
 */
export function generateStoneBedParticles(
  specId: BandRef,
  rect: Rect2D,
  pxPerInch: number,
  seed = 101,
): StoneParticle[] {
  const spec = resolveBand(specId);
  const tone = toneOf(spec);
  const extra = EXTRA_TONE_SHADES[tone];
  const rng = createRng(seed);
  const particles: StoneParticle[] = [];

  const curve = gradationCurve(specId, pxPerInch);
  const meanPx = inchesToPx(curve.areaMeanIn, pxPerInch) * 1.25;
  // Dense staggered packing grid with organic jitter so the bed reads tactile and full.
  const stepX = Math.max(meanPx * (spec.shape === 'angular-with-fines' ? 0.78 : 0.66), 7);
  const stepY = Math.max(meanPx * (spec.shape === 'angular-with-fines' ? 0.72 : 0.62), 7);

  const cols = Math.ceil(rect.width / stepX) + 2;
  const rows = Math.ceil(rect.height / stepY) + 2;

  for (let row = -1; row < rows; row++) {
    for (let col = -1; col < cols; col++) {
      const stagger = (row & 1) === 0 ? 0 : stepX * 0.5;
      const cx = roundCoord(rect.x + col * stepX + stagger + (rng() - 0.5) * stepX * 0.68);
      const cy = roundCoord(rect.y + row * stepY + (rng() - 0.5) * stepY * 0.68);

      // Sieve size drawn from the material's gradation curve (see sampleSieveSizeIn), so the
      // picture is built from the published percent-passing band rather than a guess.
      const sizeIn = roundCoord(sampleSieveSizeIn(curve, rng), 3);
      const aspect = spec.shape === 'rounded-smooth'
        ? 0.68 + rng() * 0.24
        : 0.62 + rng() * 0.28;
      const minorPx = roundCoord(inchesToPx(sizeIn, pxPerInch));
      const sizePx = roundCoord(minorPx / aspect);
      const rotationDeg = roundCoord(rng() * 180, 1);

      if (spec.shape === 'rounded-smooth') {
        particles.push({
          cx,
          cy,
          sizeIn,
          sizePx,
          minorPx,
          rotationDeg,
          shape: spec.shape,
          bodyFill: pick(extra ? extra.body : ROUNDED_PEBBLE_SHADES, rng),
          facetFill: extra ? extra.facet : MINERAL_SHADES.pebbleHighlight,
          shadowFill: MINERAL_SHADES.stoneDeep,
        });
      } else {
        const poly = buildAngularPolygon(
          cx,
          cy,
          sizePx / 2,
          minorPx / 2,
          (rotationDeg * Math.PI) / 180,
          rng,
        );
        const bodyPalette = extra
          ? extra.body
          : tone === 'concrete'
            ? CRUSHED_CONCRETE_SHADES
            : tone === 'granite'
              ? DG_BODY_SHADES
              : ANGULAR_BODY_SHADES;
        particles.push({
          cx,
          cy,
          sizeIn,
          sizePx,
          minorPx,
          rotationDeg,
          shape: spec.shape,
          bodyFill: pick(bodyPalette, rng),
          facetFill: extra ? extra.facet : tone === 'granite' ? MINERAL_SHADES.dgLight : pick(ANGULAR_FACET_SHADES, rng),
          shadowFill: MINERAL_SHADES.stoneDark,
          polygonPoints: poly.body,
          facetPoints: poly.facet,
        });
      }
    }
  }

  // Sort larger pieces slightly later so big stones sit naturally on top of deeper chips
  particles.sort((a, b) => a.sizePx - b.sizePx);
  return particles;
}

function renderStoneBedMarkup(
  specId: BandRef,
  opts: MaterialPatchOptions,
): string {
  const { idPrefix, rect, pxPerInch, seed = 101 } = opts;
  const spec = resolveBand(specId);
  const tone = toneOf(spec);
  const extra = EXTRA_TONE_SHADES[tone];
  const particles = generateStoneBedParticles(specId, rect, pxPerInch, seed);
  const clipId = `${idPrefix}-clip`;
  const rng = createRng(seed + 7919);

  // Backdrop: clean angular stone shows deep drainage voids; road base sits in dense mineral fines;
  // rounded pea gravel / river rock shows warm shaded pebble bed depth.
  const baseBackdrop = extra
    ? (spec.hasFines ? extra.body[1] : extra.backdrop)
    : tone === 'concrete'
      ? MINERAL_SHADES.crushedConcreteFines
      : tone === 'granite'
        ? MINERAL_SHADES.dgBase
        : spec.hasFines
          ? MINERAL_SHADES.finesTop
          : spec.shape === 'rounded-smooth'
            ? '#6B5F52'
            : MINERAL_SHADES.stoneVoid;

  const layers: string[] = [];
  layers.push(`<rect x="${rect.x}" y="${rect.y}" width="${rect.width}" height="${rect.height}" fill="${baseBackdrop}"/>`);

  // Road base dense mineral fines matrix underneath and around stones
  if (spec.hasFines) {
    const gritDots: string[] = [];
    const gritCount = Math.min(260, Math.round((rect.width * rect.height) / 320));
    for (let i = 0; i < gritCount; i++) {
      const gx = roundCoord(rect.x + rng() * rect.width);
      const gy = roundCoord(rect.y + rng() * rect.height);
      const gr = roundCoord(0.8 + rng() * 1.9);
      const fill = rng() > 0.45 ? MINERAL_SHADES.finesFront : MINERAL_SHADES.finesSpeck;
      gritDots.push(`<circle cx="${roundCoord(gx, 1)}" cy="${roundCoord(gy, 1)}" r="${roundCoord(gr, 1)}" fill="${fill}"/>`);
    }
    layers.push(`<g data-texture-layer="fines-bed">${compactDots(gritDots.join(''), { opacity: 0.72 })}</g>`);
  }

  // Render each stone particle with mineral shading and an ink outline. Shared styling lives in
  // one prefixed <style> block and the contact shadow is a single drop-shadow filter on the
  // layer, which keeps large beds of small stones light. Stones wholly outside the clip are culled.
  const visible = particles.filter((p) => {
    const r = p.sizePx / 2 + 2;
    return p.cx + r >= rect.x && p.cx - r <= rect.x + rect.width && p.cy + r >= rect.y && p.cy - r <= rect.y + rect.height;
  });
  const stoneSvg = visible.map((p) => {
    const cls = p.sizePx >= 26 ? ' class="oa-sw"' : '';
    if (p.shape === 'rounded-smooth') {
      const rx = roundCoord(p.sizePx / 2, 1);
      const ry = roundCoord(p.minorPx / 2, 1);
      const hiRx = roundCoord(rx * 0.42, 1);
      const hiRy = roundCoord(ry * 0.28, 1);
      const hiOx = roundCoord(-rx * 0.22, 1);
      const hiOy = roundCoord(-ry * 0.24, 1);
      return `<g transform="translate(${roundCoord(p.cx, 1)} ${roundCoord(p.cy, 1)}) rotate(${p.rotationDeg})" data-stone-in="${p.sizeIn}">`
        + `<ellipse rx="${rx}" ry="${ry}" fill="${p.bodyFill}"${cls}/>`
        + (p.sizePx >= 10 ? `<ellipse cx="${hiOx}" cy="${hiOy}" rx="${hiRx}" ry="${hiRy}" fill="${p.facetFill}" class="oa-sh"/>` : '')
        + '</g>';
    }
    const bodyPath = pointsToCompactPath(p.polygonPoints ?? []);
    const facetPath = pointsToCompactPath(p.facetPoints ?? []);
    // Sunlit facets are invisible on chips under ~1/8 in at typical scales, so they are skipped there.
    return `<path d="${bodyPath}" fill="${p.bodyFill}"${cls} data-stone-in="${p.sizeIn}"/>`
      + (p.sizePx >= 9 ? `<path d="${facetPath}" fill="${p.facetFill}" class="oa-sf"/>` : '');
  });
  const shadowId = `${idPrefix}-shadow`;
  const shadowOpacity = spec.shape === 'rounded-smooth' ? 0.28 : 0.26;

  layers.push(`<g data-texture-layer="stones" class="oa-sl" filter="url(#${shadowId})">${stoneSvg.join('')}</g>`);

  // Road base top dust/fines scatter binding the angular stones into a crust
  if (spec.hasFines) {
    const dustFlecks: string[] = [];
    const dustCount = Math.min(140, Math.round((rect.width * rect.height) / 580));
    for (let i = 0; i < dustCount; i++) {
      const dx = roundCoord(rect.x + rng() * rect.width);
      const dy = roundCoord(rect.y + rng() * rect.height);
      const dr = roundCoord(0.7 + rng() * 1.4);
      const fill = rng() > 0.5 ? DIAGRAM_COLORS.panel : MINERAL_SHADES.finesTop;
      dustFlecks.push(`<circle cx="${roundCoord(dx, 1)}" cy="${roundCoord(dy, 1)}" r="${roundCoord(dr, 1)}" fill="${fill}"/>`);
    }
    layers.push(`<g data-texture-layer="fines-crust">${compactDots(dustFlecks.join(''), { opacity: 0.78 })}</g>`);
  }

  return [
    `<defs><clipPath id="${clipId}"><rect x="${rect.x}" y="${rect.y}" width="${rect.width}" height="${rect.height}"/></clipPath>`
      + `<filter id="${shadowId}" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="1.2" dy="1.6" stdDeviation="0" flood-color="${DIAGRAM_COLORS.ink}" flood-opacity="${shadowOpacity}"/></filter>`
      + `<style>${STONE_STYLE}</style></defs>`,
    `<g clip-path="url(#${clipId})" data-material-texture="${spec.id}" data-px-per-inch="${pxPerInch}">${layers.join('')}</g>`,
  ].join('');
}

function renderSubgradeSoilPatch(opts: MaterialPatchOptions): string {
  const { idPrefix, rect, seed = 404, soilVariant = 'firm' } = opts;
  const rng = createRng(seed);
  const clipId = `${idPrefix}-soil-clip`;
  const baseFill = soilVariant === 'soft' ? MINERAL_SHADES.soilSoftFront : MINERAL_SHADES.soilFront;
  const bandFill = soilVariant === 'soft' ? MINERAL_SHADES.soilSoftSide : MINERAL_SHADES.soilSide;

  const strata: string[] = [];
  const bandCount = 5;
  for (let i = 0; i < bandCount; i++) {
    const y = roundCoord(rect.y + ((i + 0.6) / bandCount) * rect.height);
    const wave = roundCoord(4 + rng() * 5);
    const midX = roundCoord(rect.x + rect.width * 0.5);
    const endX = roundCoord(rect.x + rect.width);
    strata.push(
      `<path d="M${rect.x},${y} Q${midX},${roundCoord(y - wave)} ${endX},${roundCoord(y + 2)}" fill="none" stroke="${bandFill}" stroke-width="${roundCoord(3 + rng() * 3)}" opacity="0.55"/>`,
    );
  }

  const speckles: string[] = [];
  const count = Math.min(120, Math.round((rect.width * rect.height) / 420));
  for (let i = 0; i < count; i++) {
    const sx = roundCoord(rect.x + rng() * rect.width);
    const sy = roundCoord(rect.y + rng() * rect.height);
    const sr = roundCoord(0.9 + rng() * 2.1);
    const fill = rng() > 0.55 ? MINERAL_SHADES.soilStrata : MINERAL_SHADES.soilTop;
    speckles.push(`<circle cx="${sx}" cy="${sy}" r="${sr}" fill="${fill}" opacity="0.65"/>`);
  }

  return [
    `<defs><clipPath id="${clipId}"><rect x="${rect.x}" y="${rect.y}" width="${rect.width}" height="${rect.height}"/></clipPath></defs>`,
    `<g clip-path="url(#${clipId})" data-material-texture="subgrade-soil">`,
    `<rect x="${rect.x}" y="${rect.y}" width="${rect.width}" height="${rect.height}" fill="${baseFill}"/>`,
    strata.join(''),
    compactDots(speckles.join('')),
    '</g>',
  ].join('');
}

function renderGeotextilePatch(opts: MaterialPatchOptions): string {
  const { idPrefix, rect } = opts;
  const clipId = `${idPrefix}-geo-clip`;
  const lines: string[] = [];
  const step = 10;

  for (let x = rect.x; x <= rect.x + rect.width; x += step) {
    lines.push(
      `<line x1="${x}" y1="${rect.y}" x2="${x}" y2="${rect.y + rect.height}" stroke="${DIAGRAM_VARS.blueLight}" stroke-width="1.2" opacity="0.32"/>`,
    );
  }
  for (let y = rect.y; y <= rect.y + rect.height; y += step) {
    lines.push(
      `<line x1="${rect.x}" y1="${y}" x2="${rect.x + rect.width}" y2="${y}" stroke="${DIAGRAM_VARS.blueLight}" stroke-width="1.2" opacity="0.4"/>`,
    );
  }

  // Diagonal woven stitch highlights so it reads unmistakably as heavy separation fabric
  const stitches: string[] = [];
  for (let y = rect.y + 5; y < rect.y + rect.height; y += step * 2) {
    for (let x = rect.x + 5; x < rect.x + rect.width; x += step * 2) {
      stitches.push(
        `<rect x="${x - 2}" y="${y - 2}" width="4" height="4" fill="${DIAGRAM_VARS.blueLight}" opacity="0.28"/>`,
      );
    }
  }

  return [
    `<defs><clipPath id="${clipId}"><rect x="${rect.x}" y="${rect.y}" width="${rect.width}" height="${rect.height}"/></clipPath></defs>`,
    `<g clip-path="url(#${clipId})" data-material-texture="geotextile-fabric">`,
    `<rect x="${rect.x}" y="${rect.y}" width="${rect.width}" height="${rect.height}" fill="${DIAGRAM_VARS.blue}"/>`,
    lines.join(''),
    stitches.join(''),
    `<rect x="${rect.x}" y="${rect.y}" width="${rect.width}" height="${rect.height}" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.5"/>`,
    '</g>',
  ].join('');
}

function renderConcretePatch(opts: MaterialPatchOptions): string {
  const { idPrefix, rect, seed = 505 } = opts;
  const rng = createRng(seed);
  const clipId = `${idPrefix}-concrete-clip`;
  const specks: string[] = [];
  const count = Math.min(130, Math.round((rect.width * rect.height) / 380));

  for (let i = 0; i < count; i++) {
    const cx = roundCoord(rect.x + rng() * rect.width);
    const cy = roundCoord(rect.y + rng() * rect.height);
    const r = roundCoord(0.7 + rng() * 1.6);
    const fill = rng() > 0.5 ? MINERAL_SHADES.concreteSide : MINERAL_SHADES.stoneDark;
    specks.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" opacity="0.55"/>`);
  }

  const jointX = roundCoord(rect.x + rect.width * 0.52);

  return [
    `<defs><clipPath id="${clipId}"><rect x="${rect.x}" y="${rect.y}" width="${rect.width}" height="${rect.height}"/></clipPath></defs>`,
    `<g clip-path="url(#${clipId})" data-material-texture="poured-concrete">`,
    `<rect x="${rect.x}" y="${rect.y}" width="${rect.width}" height="${rect.height}" fill="${MINERAL_SHADES.concreteTop}"/>`,
    `<rect x="${rect.x}" y="${rect.y + rect.height * 0.65}" width="${rect.width}" height="${rect.height * 0.35}" fill="${MINERAL_SHADES.concreteFront}" opacity="0.55"/>`,
    compactDots(specks.join('')),
    `<line x1="${jointX}" y1="${rect.y}" x2="${jointX}" y2="${rect.y + rect.height}" stroke="${DIAGRAM_VARS.inkSoft}" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.7"/>`,
    '</g>',
  ].join('');
}

function renderWashedSandPatch(opts: MaterialPatchOptions): string {
  const { idPrefix, rect, seed = 601 } = opts;
  const rng = createRng(seed);
  const clipId = `${idPrefix}-sand-clip`;
  const grains: string[] = [];
  const count = Math.min(340, Math.round((rect.width * rect.height) / 140));

  for (let i = 0; i < count; i++) {
    const gx = roundCoord(rect.x + rng() * rect.width);
    const gy = roundCoord(rect.y + rng() * rect.height);
    const r = roundCoord(0.75 + rng() * 1.55);
    const fill = rng() > 0.6
      ? MINERAL_SHADES.sandLight
      : rng() > 0.3
        ? MINERAL_SHADES.sandGrain
        : DIAGRAM_COLORS.inkSoft;
    grains.push(`<circle cx="${gx}" cy="${gy}" r="${r}" fill="${fill}" opacity="${roundCoord(0.45 + rng() * 0.4)}"/>`);
  }

  return [
    `<defs><clipPath id="${clipId}"><rect x="${rect.x}" y="${rect.y}" width="${rect.width}" height="${rect.height}"/></clipPath></defs>`,
    `<g clip-path="url(#${clipId})" data-material-texture="washed-sand">`,
    `<rect x="${rect.x}" y="${rect.y}" width="${rect.width}" height="${rect.height}" fill="${MINERAL_SHADES.sandBase}"/>`,
    compactDots(grains.join('')),
    '</g>',
  ].join('');
}

function renderTopsoilPatch(opts: MaterialPatchOptions): string {
  const { idPrefix, rect, seed = 602 } = opts;
  const rng = createRng(seed);
  const clipId = `${idPrefix}-topsoil-clip`;
  const crumbs: string[] = [];
  const count = Math.min(240, Math.round((rect.width * rect.height) / 210));

  for (let i = 0; i < count; i++) {
    const cx = roundCoord(rect.x + rng() * rect.width);
    const cy = roundCoord(rect.y + rng() * rect.height);
    const rx = roundCoord(1.2 + rng() * 3.2);
    const ry = roundCoord(rx * (0.55 + rng() * 0.35));
    const fill = rng() > 0.52 ? MINERAL_SHADES.topsoilDark : MINERAL_SHADES.topsoilSpeck;
    crumbs.push(`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${roundCoord(rng() * 180, 0)} ${cx} ${cy})" fill="${fill}" opacity="0.72"/>`);
  }

  return [
    `<defs><clipPath id="${clipId}"><rect x="${rect.x}" y="${rect.y}" width="${rect.width}" height="${rect.height}"/></clipPath></defs>`,
    `<g clip-path="url(#${clipId})" data-material-texture="topsoil">`,
    `<rect x="${rect.x}" y="${rect.y}" width="${rect.width}" height="${rect.height}" fill="${MINERAL_SHADES.topsoilBase}"/>`,
    crumbs.join(''),
    '</g>',
  ].join('');
}

function renderMulchPatch(opts: MaterialPatchOptions): string {
  const { idPrefix, rect, seed = 603 } = opts;
  const rng = createRng(seed);
  const clipId = `${idPrefix}-mulch-clip`;
  const chips: string[] = [];
  const count = Math.min(130, Math.round((rect.width * rect.height) / 360));

  for (let i = 0; i < count; i++) {
    const cx = roundCoord(rect.x + rng() * rect.width);
    const cy = roundCoord(rect.y + rng() * rect.height);
    const len = roundCoord(12 + rng() * 20);
    const wid = roundCoord(3.5 + rng() * 4.5);
    const ang = roundCoord(rng() * 180, 1);
    const fill = rng() > 0.5 ? MINERAL_SHADES.mulchLight : rng() > 0.25 ? MINERAL_SHADES.mulchBase : MINERAL_SHADES.mulchDark;
    chips.push(
      `<rect x="${roundCoord(cx - len / 2)}" y="${roundCoord(cy - wid / 2)}" width="${len}" height="${wid}" rx="1.6" transform="rotate(${ang} ${cx} ${cy})" fill="${fill}" stroke="${DIAGRAM_VARS.ink}" stroke-width="0.95"/>`,
    );
  }

  return [
    `<defs><clipPath id="${clipId}"><rect x="${rect.x}" y="${rect.y}" width="${rect.width}" height="${rect.height}"/></clipPath></defs>`,
    `<g clip-path="url(#${clipId})" data-material-texture="mulch">`,
    `<rect x="${rect.x}" y="${rect.y}" width="${rect.width}" height="${rect.height}" fill="${MINERAL_SHADES.mulchDark}"/>`,
    chips.join(''),
    '</g>',
  ].join('');
}

/** A material too fine to draw grain by grain: a flat bed with specks, in the tone's colors. */
export function renderPowderPatch(opts: MaterialPatchOptions, tone: TextureTone = 'stone'): string {
  const { idPrefix, rect, seed = 611 } = opts;
  const rng = createRng(seed);
  const clipId = `${idPrefix}-powder-clip`;
  const extra = EXTRA_TONE_SHADES[tone];
  const base = extra ? extra.body[0] : MINERAL_SHADES.finesTop;
  const light = extra ? extra.facet : DIAGRAM_COLORS.panel;
  const dark = extra ? extra.body[3] : MINERAL_SHADES.finesSpeck;
  const specks: string[] = [];
  const count = Math.min(420, Math.round((rect.width * rect.height) / 200));
  for (let i = 0; i < count; i++) {
    const gx = roundCoord(rect.x + rng() * rect.width, 1);
    const gy = roundCoord(rect.y + rng() * rect.height, 1);
    specks.push(`<circle cx="${gx}" cy="${gy}" r="${roundCoord(0.6 + rng() * 0.9, 1)}" fill="${rng() > 0.5 ? light : dark}" opacity="0.6"/>`);
  }
  return [
    `<defs><clipPath id="${clipId}"><rect x="${rect.x}" y="${rect.y}" width="${rect.width}" height="${rect.height}"/></clipPath></defs>`,
    `<g clip-path="url(#${clipId})" data-material-texture="powder">`,
    `<rect x="${rect.x}" y="${rect.y}" width="${rect.width}" height="${rect.height}" fill="${base}"/>`,
    compactDots(specks.join('')),
    '</g>',
  ].join('');
}

/** Renders a bed of stones drawn from one percent-passing band (see records.ts). */
export function renderBandPatch(spec: BandTextureSpec, opts: MaterialPatchOptions): string {
  return renderStoneBedMarkup(spec, opts);
}

/** Renders any of the 15 core catalog material textures inside the given bounding rectangle. */
export function renderMaterialPatch(
  materialId: MaterialTextureId,
  opts: MaterialPatchOptions,
): string {
  switch (materialId) {
    case 'subgrade-soil':
      return renderSubgradeSoilPatch(opts);
    case 'geotextile-fabric':
      return renderGeotextilePatch(opts);
    case 'poured-concrete':
      return renderConcretePatch(opts);
    case 'washed-sand':
      return renderWashedSandPatch(opts);
    case 'topsoil':
      return renderTopsoilPatch(opts);
    case 'mulch':
      return renderMulchPatch(opts);
    case '4':
    case '57':
    case '67':
    case '8':
    case 'road-base':
    case 'pea-gravel':
    case 'river-rock':
    case 'crushed-concrete':
    case 'decomposed-granite':
      return renderStoneBedMarkup(materialId, opts);
  }
}

export interface IsoLayerTextureOptions {
  readonly material:
    | CleanStoneGrade
    | 'road-base'
    | 'crushed-concrete'
    | 'decomposed-granite'
    | 'washed-sand'
    | 'topsoil'
    | 'mulch'
    | 'subgrade-soil'
    | 'poured-concrete';
  readonly x0: number;
  readonly y0: number;
  readonly z0: number;
  readonly dx: number;
  readonly dy: number;
  readonly dz: number;
  readonly origin: IsoOrigin;
  readonly seed: number;
  readonly clipTopPath?: string;
  readonly clipFrontPath?: string;
  readonly clipSidePath?: string;
  readonly idPrefix: string;
  readonly crownHeight?: number;
}

/**
 * Renders tactile 30-degree isometric surface and cutaway face grain for stacked slab layers.
 */
export function renderIsoLayerGrain(opts: IsoLayerTextureOptions): string {
  const {
    material,
    x0,
    y0,
    z0,
    dx,
    dy,
    dz,
    origin,
    seed,
    clipTopPath,
    clipFrontPath,
    clipSidePath,
    idPrefix,
    crownHeight = 0,
  } = opts;

  const rng = createRng(seed);
  const defs: string[] = [];
  const groups: string[] = [];

  const crownLift = (x: number): number => {
    if (crownHeight <= 0) return 0;
    const norm = (x - x0) / dx - 0.5;
    return crownHeight * Math.max(0, 1 - 4 * norm * norm);
  };

  if (material === 'subgrade-soil' || material === 'topsoil') {
    const speckFill = material === 'topsoil' ? MINERAL_SHADES.topsoilDark : MINERAL_SHADES.soilStrata;
    const frontItems: string[] = [];
    for (let i = 0; i < 38; i++) {
      const fx = x0 + rng() * dx;
      const fz = z0 + rng() * dz;
      const pt = isoProject(fx, y0 + dy, fz, origin);
      const r = roundCoord(0.9 + rng() * 1.8);
      frontItems.push(`<circle cx="${pt.x}" cy="${pt.y}" r="${r}" fill="${speckFill}" opacity="0.62"/>`);
    }
    const sideItems: string[] = [];
    for (let i = 0; i < 24; i++) {
      const sy = y0 + rng() * dy;
      const sz = z0 + rng() * dz;
      const pt = isoProject(x0 + dx, sy, sz, origin);
      const r = roundCoord(0.8 + rng() * 1.5);
      sideItems.push(`<circle cx="${pt.x}" cy="${pt.y}" r="${r}" fill="${speckFill}" opacity="0.56"/>`);
    }
    groups.push(compactDots(frontItems.join('')), compactDots(sideItems.join('')));
    return groups.join('');
  }

  if (material === 'washed-sand') {
    const sandSpecks: string[] = [];
    for (let i = 0; i < 48; i++) {
      const fx = x0 + rng() * dx;
      const fz = z0 + rng() * dz;
      const pt = isoProject(fx, y0 + dy, fz, origin);
      sandSpecks.push(`<circle cx="${pt.x}" cy="${pt.y}" r="${roundCoord(0.7 + rng() * 0.9)}" fill="${MINERAL_SHADES.sandGrain}" opacity="0.72"/>`);
    }
    for (let i = 0; i < 28; i++) {
      const sy = y0 + rng() * dy;
      const sz = z0 + rng() * dz;
      const pt = isoProject(x0 + dx, sy, sz, origin);
      sandSpecks.push(`<circle cx="${pt.x}" cy="${pt.y}" r="${roundCoord(0.7 + rng() * 0.9)}" fill="${MINERAL_SHADES.sandGrain}" opacity="0.68"/>`);
    }
    return compactDots(sandSpecks.join(''));
  }

  if (material === 'mulch') {
    const mulchChips: string[] = [];
    for (let i = 0; i < 36; i++) {
      const fx = x0 + rng() * dx;
      const fz = z0 + rng() * dz;
      const pt = isoProject(fx, y0 + dy, fz, origin);
      mulchChips.push(`<rect x="${roundCoord(pt.x - 4)}" y="${roundCoord(pt.y - 1.3)}" width="8" height="2.6" rx="1" transform="rotate(${roundCoord((rng() - 0.5) * 45, 0)} ${pt.x} ${pt.y})" fill="${MINERAL_SHADES.mulchLight}" stroke="${DIAGRAM_VARS.ink}" stroke-width="0.6"/>`);
    }
    return mulchChips.join('');
  }

  if (material === 'poured-concrete') {
    const specks: string[] = [];
    for (let i = 0; i < 26; i++) {
      const fx = x0 + rng() * dx;
      const fz = z0 + rng() * dz;
      const pt = isoProject(fx, y0 + dy, fz, origin);
      specks.push(`<circle cx="${pt.x}" cy="${pt.y}" r="${roundCoord(0.7 + rng())}" fill="${DIAGRAM_COLORS.inkSoft}" opacity="0.42"/>`);
    }
    return compactDots(specks.join(''));
  }

  const isFines = material === 'road-base' || material === 'crushed-concrete' || material === 'decomposed-granite';
  const stoneRadiusBase = material === '4' ? 6.2 : material === '8' || material === 'decomposed-granite' ? 2.8 : isFines ? 3.5 : 5.2;

  // Top sunlit surface stones (when visible) — packed dense so clean gravel reads chunky and sunlit
  if (clipTopPath) {
    const topClip = `${idPrefix}-top-clip`;
    defs.push(`<clipPath id="${topClip}"><path d="${clipTopPath}"/></clipPath>`);
    const topStones: string[] = [];
    const stepX = isFines ? 8.5 : 7.2;
    const stepY = isFines ? 8.5 : 7.2;

    for (let gx = x0 + 2; gx < x0 + dx - 1; gx += stepX) {
      for (let gy = y0 + 2; gy < y0 + dy - 1; gy += stepY) {
        const px = gx + (rng() - 0.5) * stepX * 0.68;
        const py = gy + (rng() - 0.5) * stepY * 0.68;
        const pt = isoProject(px, py, z0 + dz + crownLift(px), origin);
        const rx = roundCoord(stoneRadiusBase * (0.76 + rng() * 0.54));
        const ry = roundCoord(rx * (0.54 + rng() * 0.16)); // isometric foreshortening
        const poly = buildAngularPolygon(pt.x, pt.y, rx, ry, (rng() - 0.5) * 1.1, rng);
        const fill = pick(ANGULAR_BODY_SHADES, rng);
        const facet = pick(ANGULAR_FACET_SHADES, rng);
        topStones.push(
          `<path d="${pointsToCompactPath(poly.body)}" fill="${fill}"/>`,
          `<path d="${pointsToCompactPath(poly.facet)}" fill="${facet}" class="oa-if"/>`,
        );
      }
    }
    defs.push(`<style>${ISO_STONE_STYLE}</style>`);
    groups.push(`<g clip-path="url(#${topClip})" class="oa-it">${topStones.join('')}</g>`);
  }

  // Front cutaway face stones (+ fines specks for road base)
  if (clipFrontPath) {
    const frontClip = `${idPrefix}-front-clip`;
    defs.push(`<clipPath id="${frontClip}"><path d="${clipFrontPath}"/></clipPath>`);
    const frontStones: string[] = [];
    const stepX = isFines ? 8.5 : 7.2;
    const stepZ = Math.max(5.5, stoneRadiusBase * 1.45);

    for (let gx = x0 + 2; gx < x0 + dx - 1; gx += stepX) {
      for (let gz = z0 + 2; gz < z0 + dz + crownLift(gx) - 1; gz += stepZ) {
        const px = gx + (rng() - 0.5) * stepX * 0.58;
        const pz = gz + (rng() - 0.5) * stepZ * 0.45;
        const pt = isoProject(px, y0 + dy, pz, origin);
        const rx = roundCoord(stoneRadiusBase * (0.72 + rng() * 0.48));
        const ry = roundCoord(rx * (0.64 + rng() * 0.22));
        const poly = buildAngularPolygon(pt.x, pt.y, rx, ry, (rng() - 0.5) * 1.0, rng);
        const fill = isFines
          ? (rng() > 0.5 ? MINERAL_SHADES.stoneMid : MINERAL_SHADES.stoneDark)
          : pick(ANGULAR_BODY_SHADES, rng);
        frontStones.push(`<path d="${pointsToCompactPath(poly.body)}" fill="${fill}"/>`);
      }
    }
    const frontFines: string[] = [];
    if (isFines) {
      for (let i = 0; i < 56; i++) {
        const fx = x0 + rng() * dx;
        const fz = z0 + rng() * dz;
        const pt = isoProject(fx, y0 + dy, fz, origin);
        frontFines.push(`<circle cx="${roundCoord(pt.x, 1)}" cy="${roundCoord(pt.y, 1)}" r="${roundCoord(0.75 + rng() * 1.15, 1)}"/>`);
      }
    }
    const finesGroup = frontFines.length > 0
      ? compactDots(frontFines.join(''), { fill: MINERAL_SHADES.finesSpeck, opacity: 0.72 })
      : '';
    groups.push(`<g clip-path="url(#${frontClip})"><g ${ISO_STROKE_ATTRS}>${frontStones.join('')}</g>${finesGroup}</g>`);
  }

  // Right shaded cutaway face stones
  if (clipSidePath) {
    const sideClip = `${idPrefix}-side-clip`;
    defs.push(`<clipPath id="${sideClip}"><path d="${clipSidePath}"/></clipPath>`);
    const sideStones: string[] = [];
    const stepY = isFines ? 9.0 : 7.5;
    const stepZ = Math.max(5.5, stoneRadiusBase * 1.45);

    for (let gy = y0 + 2; gy < y0 + dy - 1; gy += stepY) {
      for (let gz = z0 + 2; gz < z0 + dz - 1; gz += stepZ) {
        const py = gy + (rng() - 0.5) * stepY * 0.58;
        const pz = gz + (rng() - 0.5) * stepZ * 0.45;
        const pt = isoProject(x0 + dx, py, pz, origin);
        const rx = roundCoord(stoneRadiusBase * (0.68 + rng() * 0.45));
        const ry = roundCoord(rx * (0.62 + rng() * 0.22));
        const poly = buildAngularPolygon(pt.x, pt.y, rx, ry, (rng() - 0.5) * 1.0, rng);
        const fill = rng() > 0.5 ? MINERAL_SHADES.stoneDark : MINERAL_SHADES.stoneMid;
        sideStones.push(`<path d="${pointsToCompactPath(poly.body)}" fill="${fill}"/>`);
      }
    }
    groups.push(`<g clip-path="url(#${sideClip})" ${ISO_STROKE_ATTRS}>${sideStones.join('')}</g>`);
  }

  return `${defs.length > 0 ? `<defs>${defs.join('')}</defs>` : ''}${groups.join('')}`;
}
