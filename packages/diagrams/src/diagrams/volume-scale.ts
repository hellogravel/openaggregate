/**
 * Production Diagram: Cubic Yard & 5-Ton Dump Pile Volume Scale
 * Grounded in docs/VOICE.md ("A 'yard' is a cubic yard — about what fits heaped in the bed
 * of a full-size pickup", most orders 3–6 tons) and src/data/calculator/answer-sections.ts
 * (~1.4 tons / 2,800 lbs per cubic yard of gravel).
 */

import type { Locale } from '../locale';
import { getDiagramLabels } from '../i18n';
import { renderIsoLayerGrain } from '../primitives/materials';
import { renderBackyardShovel } from '../primitives/props';
import { renderPickupTruck } from '../primitives/silhouettes';
import { escapeSvgText, isoBoxPaths, isoProject, roundCoord } from '../scale';
import { VOLUME_EQUIVALENCE_SPECS } from '../specs';
import { DIAGRAM_COLORS, DIAGRAM_FONTS, DIAGRAM_VARS, MINERAL_SHADES } from '../tokens';
import type { RenderedDiagramPanel } from './driveway-cross-section';

export const VOLUME_SCALE_VIEWBOX_WIDTH = 380;
export const VOLUME_SCALE_VIEWBOX_HEIGHT = 296;
const VOL_FONT = 15.5;

export interface VolumeScaleDiagramResult {
  readonly locale: Locale;
  readonly title: string;
  readonly ariaLabel: string;
  readonly caption: string;
  readonly specs: typeof VOLUME_EQUIVALENCE_SPECS;
  readonly panels: readonly [RenderedDiagramPanel, RenderedDiagramPanel];
}

function renderOneYardPanel(locale: Locale, idPrefix: string): RenderedDiagramPanel {
  const copy = getDiagramLabels(locale).volumeScale.yardPanel;
  const w = VOLUME_SCALE_VIEWBOX_WIDTH;
  const h = VOLUME_SCALE_VIEWBOX_HEIGHT;

  // Sunlit 30° isometric 3ft x 3ft x 3ft gravel cube filled with tactile angular stone grain
  const origin = { x: 82, y: 162 };
  const cube = isoBoxPaths(0, 0, 0, 52, 52, 52, origin);
  const cubeGrain = renderIsoLayerGrain({
    material: '57',
    x0: 0,
    y0: 0,
    z0: 0,
    dx: 52,
    dy: 52,
    dz: 52,
    origin,
    seed: 912,
    clipTopPath: cube.top,
    clipFrontPath: cube.left,
    clipSidePath: cube.right,
    idPrefix: `${idPrefix}-cube`,
  });
  const topPeak = isoProject(26, 26, 66, origin);
  const tRight = cube.topPoints[1];
  const tFront = cube.topPoints[2];
  const tLeft = cube.topPoints[3];

  // Full-size pickup truck with a gravel load
  const pickupSvg = renderPickupTruck({
    x: 168,
    y: 124,
    scale: 1.02,
    showGravelHeap: true,
  });

  const svg = [
    `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${escapeSvgText(copy.ariaLabel)}" xmlns="http://www.w3.org/2000/svg" class="oa-diagram-svg" data-diagram="volume-scale-one-yard" data-locale="${locale}">`,
    `<rect x="0" y="0" width="${w}" height="${h}" fill="${DIAGRAM_VARS.paper}"/>`,
    `<rect x="0" y="0" width="${w}" height="122" fill="${DIAGRAM_VARS.white}" opacity="0.55"/>`,
    // Top badge pill
    `<rect x="16" y="16" width="184" height="30" rx="15" fill="${DIAGRAM_VARS.ink}"/>`,
    `<text x="108" y="36" text-anchor="middle" font-family='${DIAGRAM_FONTS.mono}' font-size="16" font-weight="700" fill="${DIAGRAM_VARS.accent}">${escapeSvgText(copy.badge)}</text>`,
    // 1 yd³ tactile gravel cube + subtle heaped crest
    `<path d="${cube.left}" fill="${MINERAL_SHADES.stoneDeep}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
    `<path d="${cube.right}" fill="${MINERAL_SHADES.stoneVoid}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
    `<path d="${cube.top}" fill="${MINERAL_SHADES.stoneDark}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
    cubeGrain,
    `<path d="${cube.left}" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
    `<path d="${cube.right}" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
    `<path d="${cube.top}" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
    `<path d="M${tLeft.x},${tLeft.y} Q${topPeak.x},${topPeak.y} ${tRight.x},${tRight.y}" fill="none" stroke="${DIAGRAM_VARS.accent}" stroke-width="2" stroke-dasharray="4 3"/>`,
    `<circle cx="${tFront.x}" cy="${tFront.y}" r="2.2" fill="${DIAGRAM_VARS.ink}"/>`,
    // "≈" equivalence cue
    `<text x="150" y="182" text-anchor="middle" font-family='${DIAGRAM_FONTS.display}' font-size="22" font-weight="800" fill="${DIAGRAM_VARS.accent}">≈</text>`,
    pickupSvg,
    // Bottom dimension + weight pills (generous padding so text never touches pill borders)
    `<rect x="14" y="246" width="114" height="30" rx="6" fill="${DIAGRAM_VARS.white}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.5"/>`,
    `<text x="71" y="266" text-anchor="middle" font-family='${DIAGRAM_FONTS.body}' font-size="${VOL_FONT}" font-weight="700" fill="${DIAGRAM_VARS.ink}">${escapeSvgText(copy.pickupNote)}</text>`,
    `<rect x="136" y="246" width="230" height="30" rx="6" fill="${DIAGRAM_VARS.white}" stroke="${DIAGRAM_VARS.accent}" stroke-width="1.6"/>`,
    `<text x="251" y="266" text-anchor="middle" font-family='${DIAGRAM_FONTS.body}' font-size="${VOL_FONT}" font-weight="700" fill="${DIAGRAM_VARS.ink}">${escapeSvgText(copy.weightCallout)}</text>`,
    '</svg>',
  ].join('');

  return {
    id: `${idPrefix}-one-yard`,
    eyebrow: copy.eyebrow,
    heading: copy.heading,
    footerNote: copy.footerNote,
    ariaLabel: copy.ariaLabel,
    svg,
    viewBoxWidth: w,
    viewBoxHeight: h,
  };
}

function renderFiveTonPanel(locale: Locale, idPrefix: string): RenderedDiagramPanel {
  const copy = getDiagramLabels(locale).volumeScale.fiveTonPanel;
  const w = VOLUME_SCALE_VIEWBOX_WIDTH;
  const h = VOLUME_SCALE_VIEWBOX_HEIGHT;

  // Isometric parking-spot outline positioned cleanly below the yard-unit header strip
  const padOrigin = { x: 186, y: 186 };
  const pad = isoBoxPaths(-62, -34, 0, 124, 68, 6, padOrigin);

  // Sculpted conical 5-ton gravel dump pile resting squarely inside the parking-spot pad
  const pileBaseX = 186;
  const pileBaseY = 194;
  // One square per cubic yard, drawn from the spec; a fractional last yard is shown part-filled.
  const yards = VOLUME_EQUIVALENCE_SPECS.sampleOrderYards;
  const miniCubes = Array.from({ length: Math.ceil(yards) }, (_, i) => i).map((i) => {
    const cx = 22 + i * 26;
    const cy = 60;
    const partial = i + 1 > yards;
    return [
      `<rect x="${cx}" y="${cy}" width="19" height="19" rx="3" fill="${partial ? DIAGRAM_VARS.panel : DIAGRAM_VARS.accent}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.6"/>`,
      partial
        ? `<rect x="${cx}" y="${cy + 7}" width="19" height="12" rx="2" fill="${DIAGRAM_VARS.accent}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.2"/>`
        : '',
    ].join('');
  }).join('');

  const svg = [
    `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${escapeSvgText(copy.ariaLabel)}" xmlns="http://www.w3.org/2000/svg" class="oa-diagram-svg" data-diagram="volume-scale-five-tons" data-locale="${locale}">`,
    `<rect x="0" y="0" width="${w}" height="${h}" fill="${DIAGRAM_VARS.paper}"/>`,
    `<rect x="0" y="0" width="${w}" height="96" fill="${DIAGRAM_VARS.white}" opacity="0.55"/>`,
    // Top badge pill
    `<rect x="18" y="16" width="184" height="30" rx="15" fill="${DIAGRAM_VARS.ink}"/>`,
    `<text x="110" y="36" text-anchor="middle" font-family='${DIAGRAM_FONTS.mono}' font-size="16" font-weight="700" fill="${DIAGRAM_VARS.accent}">${escapeSvgText(copy.badge)}</text>`,
    // 3.6 cubic-yard unit counter blocks (3 full + 0.6 partial)
    `<g data-cue="yard-blocks">${miniCubes}</g>`,
    `<text x="134" y="75" font-family='${DIAGRAM_FONTS.body}' font-size="${VOL_FONT}" font-weight="700" fill="${DIAGRAM_VARS.ink}">${escapeSvgText(copy.yardsCallout)}</text>`,
    // Isometric driveway parking-space pad
    `<path d="${pad.left}" fill="${MINERAL_SHADES.concreteSide}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.6" stroke-linejoin="round"/>`,
    `<path d="${pad.right}" fill="${MINERAL_SHADES.concreteFront}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.6" stroke-linejoin="round"/>`,
    `<path d="${pad.top}" fill="${MINERAL_SHADES.concreteTop}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.6" stroke-linejoin="round"/>`,
    // Shadow beneath 5-ton dump pile
    `<ellipse cx="${pileBaseX + 4}" cy="${pileBaseY + 6}" rx="68" ry="28" fill="${DIAGRAM_COLORS.ink}" opacity="0.2"/>`,
    // 3D warm editorial gravel dump pile (sunlit left slope + shaded right slope + angular stone flecks)
    `<path d="M${pileBaseX - 66},${pileBaseY + 4} Q${pileBaseX - 24},${pileBaseY - 62} ${pileBaseX},${pileBaseY - 66} Q${pileBaseX + 26},${pileBaseY - 62} ${pileBaseX + 66},${pileBaseY + 4} Q${pileBaseX},${pileBaseY + 26} ${pileBaseX - 66},${pileBaseY + 4} Z" fill="${MINERAL_SHADES.stoneMid}" stroke="${DIAGRAM_VARS.ink}" stroke-width="2" stroke-linejoin="round"/>`,
    `<path d="M${pileBaseX},${pileBaseY - 66} Q${pileBaseX + 26},${pileBaseY - 62} ${pileBaseX + 66},${pileBaseY + 4} Q${pileBaseX + 18},${pileBaseY + 18} ${pileBaseX - 6},${pileBaseY + 14} Z" fill="${MINERAL_SHADES.stoneDark}" opacity="0.58"/>`,
    `<path d="M${pileBaseX - 46},${pileBaseY - 6} Q${pileBaseX - 18},${pileBaseY - 52} ${pileBaseX},${pileBaseY - 60}" fill="none" stroke="${MINERAL_SHADES.stoneLight}" stroke-width="4" stroke-linecap="round" opacity="0.72"/>`,
    // Chunky stone facets along the pile slope
    ...[
      [pileBaseX - 26, pileBaseY - 12],
      [pileBaseX - 8, pileBaseY - 34],
      [pileBaseX + 14, pileBaseY - 18],
      [pileBaseX + 34, pileBaseY - 4],
      [pileBaseX - 38, pileBaseY + 4],
      [pileBaseX + 4, pileBaseY + 2],
    ].map(([sx, sy]) => `<polygon points="${sx - 5},${sy} ${sx},${sy - 4} ${sx + 6},${sy - 1} ${sx + 3},${sy + 4} ${sx - 3},${sy + 3}" fill="${MINERAL_SHADES.stoneLight}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1"/>`),
    // Human-scale backyard shovel stuck into the gravel pile (delight + immediate scale reference!)
    renderBackyardShovel({ x: pileBaseX + 44, y: pileBaseY - 14, scale: 1, rotateDeg: 22 }),
    // Bottom parking-spot fit callout
    `<rect x="78" y="246" width="${Math.min(240, Math.max(roundCoord(copy.pileNote.length * VOL_FONT * 0.58 + 24), 170))}" height="30" rx="6" fill="${DIAGRAM_VARS.white}" stroke="${DIAGRAM_VARS.accent}" stroke-width="1.6"/>`,
    `<text x="${78 + Math.min(240, Math.max(roundCoord(copy.pileNote.length * VOL_FONT * 0.58 + 24), 170)) / 2}" y="266" text-anchor="middle" font-family='${DIAGRAM_FONTS.body}' font-size="${VOL_FONT}" font-weight="700" fill="${DIAGRAM_VARS.ink}">${escapeSvgText(copy.pileNote)}</text>`,
    '</svg>',
  ].join('');

  return {
    id: `${idPrefix}-five-tons`,
    eyebrow: copy.eyebrow,
    heading: copy.heading,
    footerNote: copy.footerNote,
    ariaLabel: copy.ariaLabel,
    svg,
    viewBoxWidth: w,
    viewBoxHeight: h,
  };
}

export function buildVolumeScaleDiagram(
  locale: Locale = 'en',
  idPrefix = 'oa-volume-scale',
): VolumeScaleDiagramResult {
  const copy = getDiagramLabels(locale).volumeScale;
  return {
    locale,
    title: copy.figureTitle,
    ariaLabel: copy.figureAriaLabel,
    caption: copy.caption,
    specs: VOLUME_EQUIVALENCE_SPECS,
    panels: [
      renderOneYardPanel(locale, idPrefix),
      renderFiveTonPanel(locale, idPrefix),
    ],
  };
}
