/**
 * Production Diagram #1: Driveway build cross-section
 * Warm Isometric Field Guide comparing an existing driveway top-off (2"–4")
 * against a new driveway build (4.5" firm to 6.5"+ soft ground with road base + crown).
 * Grounded in src/content/guides/best-gravel-size-for-driveway.md.
 */

import type { Locale } from '../locale';
import { getDiagramLabels } from '../i18n';
import { renderIsoLayerGrain } from '../primitives/materials';
import { renderGardenRake } from '../primitives/props';
import { renderCrownRunoffArrows, renderDimensionBracket } from '../primitives/scale-cues';
import { renderCarTire } from '../primitives/silhouettes';
import {
  escapeSvgText,
  isoBoxPaths,
  isoCrownedBoxPaths,
  isoProject,
  pointsToPath,
  roundCoord,
} from '../scale';
import { DRIVEWAY_BUILD_SPECS } from '../specs';
import { DIAGRAM_COLORS, DIAGRAM_FONTS, DIAGRAM_VARS, MINERAL_SHADES } from '../tokens';

export const CROSS_SECTION_VIEWBOX_WIDTH = 380;
export const CROSS_SECTION_VIEWBOX_HEIGHT = 296;
export const CROSS_SECTION_MIN_FONT_PX = 15.5;

export interface RenderedDiagramPanel {
  readonly id: string;
  readonly eyebrow: string;
  readonly heading: string;
  readonly footerNote: string;
  readonly ariaLabel: string;
  readonly svg: string;
  readonly viewBoxWidth: number;
  readonly viewBoxHeight: number;
}

export interface DrivewayCrossSectionResult {
  readonly locale: Locale;
  readonly title: string;
  readonly ariaLabel: string;
  readonly caption: string;
  readonly specs: typeof DRIVEWAY_BUILD_SPECS;
  readonly panels: readonly [RenderedDiagramPanel, RenderedDiagramPanel];
}

function renderLeaderLabel(
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  text: string,
  options: { dotFill?: string; fontSize?: number; inspectKey?: string } = {},
): string {
  const { dotFill = DIAGRAM_VARS.ink, fontSize = CROSS_SECTION_MIN_FONT_PX, inspectKey } = options;
  const elbowX = roundCoord(toX - 8);
  const inspectAttr = inspectKey ? ` class="oa-inspect-callout" data-inspect-key="${inspectKey}"` : '';
  return [
    `<g data-callout="layer-leader"${inspectAttr}>`,
    // Generous transparent hit band so hovering the text highlights the matching 3D layer effortlessly
    inspectKey ? `<rect x="${elbowX}" y="${roundCoord(toY - 12)}" width="186" height="24" fill="transparent"/>` : '',
    `<polyline points="${fromX},${fromY} ${elbowX},${toY} ${toX},${toY}" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.4" stroke-linejoin="round"/>`,
    `<circle cx="${fromX}" cy="${fromY}" r="3" fill="${dotFill}" stroke="${DIAGRAM_VARS.white}" stroke-width="1"/>`,
    `<text x="${roundCoord(toX + 5)}" y="${roundCoord(toY + 5)}" font-family='${DIAGRAM_FONTS.body}' font-size="${fontSize}" font-weight="600" fill="${DIAGRAM_VARS.ink}">${escapeSvgText(text)}</text>`,
    '</g>',
  ].join('');
}

function renderGrassVerge(
  x0: number,
  y0: number,
  zTop: number,
  vergeWidth: number,
  dy: number,
  origin: { readonly x: number; readonly y: number },
): string {
  const slab = isoBoxPaths(x0 - vergeWidth, y0, zTop - 10, vergeWidth, dy, 10, origin);
  // Small crisp turf blades along the outer verge edge
  const blades: string[] = [];
  for (let i = 0; i < 6; i++) {
    const pt = isoProject(x0 - vergeWidth + 4 + (i % 2) * 5, y0 + 8 + i * 10, zTop, origin);
    blades.push(
      `<path d="M${pt.x},${pt.y} L${roundCoord(pt.x - 2)},${roundCoord(pt.y - 6)} M${pt.x},${pt.y} L${roundCoord(pt.x + 2.5)},${roundCoord(pt.y - 5)}" stroke="${MINERAL_SHADES.vergeEdge}" stroke-width="1.3" stroke-linecap="round"/>`,
    );
  }
  return [
    '<g data-cue="grass-verge">',
    `<path d="${slab.top}" fill="${MINERAL_SHADES.vergeTop}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.5" stroke-linejoin="round"/>`,
    `<path d="${slab.left}" fill="${MINERAL_SHADES.vergeEdge}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.5" stroke-linejoin="round"/>`,
    blades.join(''),
    '</g>',
  ].join('');
}

function renderExistingTopOffPanel(locale: Locale, idPrefix: string): RenderedDiagramPanel {
  const copy = getDiagramLabels(locale).drivewayCrossSection.existingPanel;
  const origin = { x: 80, y: 158 };
  const dx = 100;
  const dy = 58;

  const soilSlab = isoBoxPaths(0, 0, 0, dx, dy, 24, origin);
  const existingSlab = isoBoxPaths(0, 0, 24, dx, dy, 32, origin);
  const topOffSlab = isoBoxPaths(0, 0, 56, dx, dy, 26, origin);

  const soilGrain = renderIsoLayerGrain({
    material: 'subgrade-soil',
    x0: 0,
    y0: 0,
    z0: 0,
    dx,
    dy,
    dz: 24,
    origin,
    seed: 11,
    idPrefix: `${idPrefix}-soil`,
  });

  const existingGrain = renderIsoLayerGrain({
    material: 'road-base',
    x0: 0,
    y0: 0,
    z0: 24,
    dx,
    dy,
    dz: 32,
    origin,
    seed: 22,
    clipFrontPath: existingSlab.left,
    clipSidePath: existingSlab.right,
    idPrefix: `${idPrefix}-existing`,
  });

  const topOffGrain = renderIsoLayerGrain({
    material: '57',
    x0: 0,
    y0: 0,
    z0: 56,
    dx,
    dy,
    dz: 26,
    origin,
    seed: 33,
    clipTopPath: topOffSlab.top,
    clipFrontPath: topOffSlab.left,
    clipSidePath: topOffSlab.right,
    idPrefix: `${idPrefix}-topoff`,
  });

  // Car tire + garden rake resting on the fresh gravel top-off
  const tirePos = isoProject(44, 30, 82, origin);
  const tireSvg = renderCarTire({ x: tirePos.x, y: tirePos.y, scale: 0.72 });
  const rakePos = isoProject(80, 44, 82, origin);
  const rakeSvg = renderGardenRake({ x: rakePos.x, y: rakePos.y, scale: 0.72, rotateDeg: 18 });

  // Dimension bracket along the right edge of the 2"–4" top-off layer
  const topCorner = isoProject(dx, 0, 82, origin);
  const midCorner = isoProject(dx, 0, 56, origin);
  const depthBracket = renderDimensionBracket({
    orientation: 'vertical',
    x1: roundCoord(topCorner.x + 12),
    y1: topCorner.y,
    x2: roundCoord(midCorner.x + 12),
    y2: midCorner.y,
    label: copy.depthBadge,
    subLabel: copy.depthSub,
    labelSide: 'right',
    accent: 'accent',
    fontSize: 16,
    subFontSize: CROSS_SECTION_MIN_FONT_PX,
  });

  // Clean non-overlapping layer callouts with hover-to-inspect pairing (l0..l2)
  const topDot = isoProject(84, 14, 82, origin);
  const existingDot = isoProject(dx, 20, 40, origin);
  const soilDot = isoProject(dx, 28, 12, origin);

  const leaders = [
    renderLeaderLabel(topDot.x, topDot.y, 192, 46, copy.topLayer, {
      dotFill: DIAGRAM_VARS.accent,
      inspectKey: 'l2',
    }),
    renderLeaderLabel(existingDot.x, existingDot.y, 192, 196, copy.existingBase, {
      inspectKey: 'l1',
    }),
    renderLeaderLabel(soilDot.x, soilDot.y, 192, 240, copy.subgrade, {
      inspectKey: 'l0',
    }),
  ].join('');

  const svg = [
    `<svg viewBox="0 0 ${CROSS_SECTION_VIEWBOX_WIDTH} ${CROSS_SECTION_VIEWBOX_HEIGHT}" role="img" aria-label="${escapeSvgText(copy.ariaLabel)}" xmlns="http://www.w3.org/2000/svg" class="oa-diagram-svg" data-diagram="driveway-existing-topoff" data-locale="${locale}">`,
    `<rect x="0" y="0" width="${CROSS_SECTION_VIEWBOX_WIDTH}" height="${CROSS_SECTION_VIEWBOX_HEIGHT}" fill="${DIAGRAM_VARS.paper}"/>`,
    `<rect x="0" y="0" width="${CROSS_SECTION_VIEWBOX_WIDTH}" height="98" fill="${DIAGRAM_VARS.white}" opacity="0.55"/>`,
    renderGrassVerge(0, 0, 80, 12, dy, origin),
    // Bottom subgrade soil slab
    `<g data-layer="subgrade-soil" class="oa-inspect-layer" data-inspect-key="l0">`,
    `<path d="${soilSlab.left}" fill="${MINERAL_SHADES.soilFront}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.8" stroke-linejoin="round"/>`,
    `<path d="${soilSlab.right}" fill="${MINERAL_SHADES.soilSide}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.8" stroke-linejoin="round"/>`,
    soilGrain,
    '</g>',
    // Middle existing compacted gravel base
    `<g data-layer="existing-base" class="oa-inspect-layer" data-inspect-key="l1">`,
    `<path d="${existingSlab.left}" fill="${MINERAL_SHADES.finesFront}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.8" stroke-linejoin="round"/>`,
    `<path d="${existingSlab.right}" fill="${MINERAL_SHADES.finesSide}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.8" stroke-linejoin="round"/>`,
    existingGrain,
    '</g>',
    // Top fresh #57 / driveway gravel top-off layer (sunlit warm mineral base + dense angular stones)
    `<g data-layer="topoff-gravel" class="oa-inspect-layer" data-inspect-key="l2">`,
    `<path d="${topOffSlab.top}" fill="${MINERAL_SHADES.stoneDark}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
    `<path d="${topOffSlab.left}" fill="${MINERAL_SHADES.stoneDeep}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
    `<path d="${topOffSlab.right}" fill="${MINERAL_SHADES.stoneVoid}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
    topOffGrain,
    `<path d="${topOffSlab.top}" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
    `<path d="${topOffSlab.left}" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
    `<path d="${topOffSlab.right}" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
    '</g>',
    tireSvg,
    rakeSvg,
    depthBracket,
    leaders,
    '</svg>',
  ].join('');

  return {
    id: `${idPrefix}-existing`,
    eyebrow: copy.eyebrow,
    heading: copy.heading,
    footerNote: copy.footerNote,
    ariaLabel: copy.ariaLabel,
    svg,
    viewBoxWidth: CROSS_SECTION_VIEWBOX_WIDTH,
    viewBoxHeight: CROSS_SECTION_VIEWBOX_HEIGHT,
  };
}

function renderNewBuildPanel(locale: Locale, idPrefix: string): RenderedDiagramPanel {
  const copy = getDiagramLabels(locale).drivewayCrossSection.newPanel;
  const origin = { x: 80, y: 168 };
  const dx = 100;
  const dy = 58;

  const soilSlab = isoBoxPaths(0, 0, 0, dx, dy, 22, origin);
  const fabricSlab = isoBoxPaths(0, 0, 22, dx, dy, 5, origin);
  const baseSlab = isoBoxPaths(0, 0, 27, dx, dy, 38, origin);
  const topSlab = isoCrownedBoxPaths(0, 0, 65, dx, dy, 22, 13, origin);

  const soilGrain = renderIsoLayerGrain({
    material: 'subgrade-soil',
    x0: 0,
    y0: 0,
    z0: 0,
    dx,
    dy,
    dz: 22,
    origin,
    seed: 44,
    idPrefix: `${idPrefix}-new-soil`,
  });

  const baseGrain = renderIsoLayerGrain({
    material: 'road-base',
    x0: 0,
    y0: 0,
    z0: 27,
    dx,
    dy,
    dz: 38,
    origin,
    seed: 55,
    clipFrontPath: baseSlab.left,
    clipSidePath: baseSlab.right,
    idPrefix: `${idPrefix}-new-base`,
  });

  const topGrain = renderIsoLayerGrain({
    material: '57',
    x0: 0,
    y0: 0,
    z0: 65,
    dx,
    dy,
    dz: 22,
    origin,
    seed: 66,
    clipTopPath: topSlab.top,
    clipFrontPath: topSlab.frontLeft,
    clipSidePath: topSlab.frontRight,
    idPrefix: `${idPrefix}-new-top`,
    crownHeight: 13,
  });

  // Woven core-blue geotextile stitch highlights along front & side faces
  const fabricFrontLeft = isoProject(0, dy, 24.5, origin);
  const fabricFrontRight = isoProject(dx, dy, 24.5, origin);
  const fabricBackRight = isoProject(dx, 0, 24.5, origin);
  const fabricFlap = pointsToPath([
    isoProject(10, dy, 27, origin),
    isoProject(30, dy, 27, origin),
    isoProject(30, dy + 6, 22, origin),
    isoProject(10, dy + 6, 22, origin),
  ]);

  // Car tire resting cleanly on the left lane, well below the crown pill and clear of runoff arrows
  const tirePos = isoProject(20, 22, 92, origin);
  const tireSvg = renderCarTire({ x: tirePos.x, y: tirePos.y, scale: 0.62 });

  // Crown runoff arrows + raindrops arching off the front-center ridge
  const crownPeak = isoProject(dx * 0.56, dy * 0.58, 102, origin);
  const leftEdge = isoProject(18, dy * 0.74, 87, origin);
  const rightEdge = isoProject(dx - 8, dy * 0.46, 87, origin);
  const crownSvg = renderCrownRunoffArrows({
    idPrefix: `${idPrefix}-crown`,
    peakX: crownPeak.x,
    peakY: crownPeak.y,
    leftEndX: leftEdge.x,
    leftEndY: leftEdge.y,
    rightEndX: rightEdge.x,
    rightEndY: rightEdge.y,
    label: copy.crownCallout,
    showRaindrops: true,
    fontSize: CROSS_SECTION_MIN_FONT_PX,
  });

  // Total gravel thickness bracket (road base + #57 top layer: 4.5" firm to 6.5"+ soft)
  const topCorner = isoProject(dx, 0, 87, origin);
  const baseBottomCorner = isoProject(dx, 0, 27, origin);
  const depthBracket = renderDimensionBracket({
    orientation: 'vertical',
    x1: roundCoord(topCorner.x + 12),
    y1: topCorner.y,
    x2: roundCoord(baseBottomCorner.x + 12),
    y2: baseBottomCorner.y,
    label: copy.depthBadge,
    subLabel: copy.depthSub,
    labelSide: 'right',
    accent: 'accent',
    fontSize: 16,
    subFontSize: CROSS_SECTION_MIN_FONT_PX,
    maxPillWidth: 184,
  });

  // Clean non-overlapping layer callouts with generous vertical spacing below the depth pill
  const topDot = isoProject(84, 14, 90, origin);
  const baseDot = isoProject(dx, 26, 46, origin);
  const fabricDot = isoProject(dx, 34, 24.5, origin);
  const soilDot = isoProject(dx, 42, 10, origin);

  const leaders = [
    renderLeaderLabel(topDot.x, topDot.y, 192, 82, copy.topLayer, {
      dotFill: DIAGRAM_VARS.accent,
      inspectKey: 'l3',
    }),
    renderLeaderLabel(baseDot.x, baseDot.y, 192, 212, copy.roadBase, {
      inspectKey: 'l2',
    }),
    renderLeaderLabel(fabricDot.x, fabricDot.y, 192, 244, copy.fabricCallout, {
      dotFill: DIAGRAM_VARS.blue,
      inspectKey: 'l1',
    }),
    renderLeaderLabel(soilDot.x, soilDot.y, 192, 276, copy.subgrade, {
      inspectKey: 'l0',
    }),
  ].join('');

  const svg = [
    `<svg viewBox="0 0 ${CROSS_SECTION_VIEWBOX_WIDTH} ${CROSS_SECTION_VIEWBOX_HEIGHT}" role="img" aria-label="${escapeSvgText(copy.ariaLabel)}" xmlns="http://www.w3.org/2000/svg" class="oa-diagram-svg" data-diagram="driveway-new-build" data-locale="${locale}">`,
    `<rect x="0" y="0" width="${CROSS_SECTION_VIEWBOX_WIDTH}" height="${CROSS_SECTION_VIEWBOX_HEIGHT}" fill="${DIAGRAM_VARS.paper}"/>`,
    `<rect x="0" y="0" width="${CROSS_SECTION_VIEWBOX_WIDTH}" height="98" fill="${DIAGRAM_VARS.white}" opacity="0.55"/>`,
    renderGrassVerge(0, 0, 86, 12, dy, origin),
    // Bottom subgrade soil (slightly darker damp soft-ground tone)
    `<g data-layer="subgrade-soil" class="oa-inspect-layer" data-inspect-key="l0">`,
    `<path d="${soilSlab.left}" fill="${MINERAL_SHADES.soilSoftFront}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.8" stroke-linejoin="round"/>`,
    `<path d="${soilSlab.right}" fill="${MINERAL_SHADES.soilSoftSide}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.8" stroke-linejoin="round"/>`,
    soilGrain,
    '</g>',
    // Core-blue geotextile separation fabric ribbon
    `<g data-layer="geotextile-fabric" class="oa-inspect-layer" data-inspect-key="l1">`,
    `<path d="${fabricSlab.left}" fill="${DIAGRAM_VARS.blue}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.5" stroke-linejoin="round"/>`,
    `<path d="${fabricSlab.right}" fill="${DIAGRAM_VARS.blue}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.5" stroke-linejoin="round"/>`,
    `<line x1="${fabricFrontLeft.x}" y1="${fabricFrontLeft.y}" x2="${fabricFrontRight.x}" y2="${fabricFrontRight.y}" stroke="${DIAGRAM_VARS.blueLight}" stroke-width="1.5" stroke-dasharray="5 3"/>`,
    `<line x1="${fabricFrontRight.x}" y1="${fabricFrontRight.y}" x2="${fabricBackRight.x}" y2="${fabricBackRight.y}" stroke="${DIAGRAM_VARS.blueLight}" stroke-width="1.5" stroke-dasharray="5 3"/>`,
    `<path d="${fabricFlap}" fill="${DIAGRAM_VARS.blue}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.3" stroke-linejoin="round"/>`,
    '</g>',
    // Packed road base (angular + fines)
    `<g data-layer="packed-road-base" class="oa-inspect-layer" data-inspect-key="l2">`,
    `<path d="${baseSlab.left}" fill="${MINERAL_SHADES.finesFront}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.8" stroke-linejoin="round"/>`,
    `<path d="${baseSlab.right}" fill="${MINERAL_SHADES.finesSide}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.8" stroke-linejoin="round"/>`,
    baseGrain,
    `<path d="${baseSlab.left}" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.8" stroke-linejoin="round"/>`,
    `<path d="${baseSlab.right}" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.8" stroke-linejoin="round"/>`,
    '</g>',
    // Crowned clean #57 top gravel layer (warm mineral base + dense angular stones)
    `<g data-layer="crowned-top-gravel" class="oa-inspect-layer" data-inspect-key="l3">`,
    `<path d="${topSlab.top}" fill="${MINERAL_SHADES.stoneDark}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
    `<path d="${topSlab.frontLeft}" fill="${MINERAL_SHADES.stoneDeep}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
    `<path d="${topSlab.frontRight}" fill="${MINERAL_SHADES.stoneVoid}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
    topGrain,
    `<path d="${topSlab.top}" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
    `<path d="${topSlab.frontLeft}" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
    `<path d="${topSlab.frontRight}" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
    `<path d="${topSlab.crownRidgePath}" fill="none" stroke="${DIAGRAM_COLORS.accent}" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.9"/>`,
    '</g>',
    tireSvg,
    crownSvg,
    depthBracket,
    leaders,
    '</svg>',
  ].join('');

  return {
    id: `${idPrefix}-new`,
    eyebrow: copy.eyebrow,
    heading: copy.heading,
    footerNote: copy.footerNote,
    ariaLabel: copy.ariaLabel,
    svg,
    viewBoxWidth: CROSS_SECTION_VIEWBOX_WIDTH,
    viewBoxHeight: CROSS_SECTION_VIEWBOX_HEIGHT,
  };
}

/**
 * Generates both independent panels of the driveway cross-section diagram in EN or ES
 * from identical 30-degree isometric geometry.
 */
export function buildDrivewayCrossSectionDiagram(
  locale: Locale = 'en',
  idPrefix = 'oa-driveway-xsec',
): DrivewayCrossSectionResult {
  const copy = getDiagramLabels(locale).drivewayCrossSection;
  return {
    locale,
    title: copy.figureTitle,
    ariaLabel: copy.figureAriaLabel,
    caption: copy.caption,
    specs: DRIVEWAY_BUILD_SPECS,
    panels: [
      renderExistingTopOffPanel(locale, idPrefix),
      renderNewBuildPanel(locale, idPrefix),
    ],
  };
}
