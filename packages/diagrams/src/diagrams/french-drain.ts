/**
 * Production Diagram: French Drain Trench Wrap & 1% Slope
 * Grounded in src/content/guides/best-gravel-for-french-drains-complete-selection-guide.md:
 * 3/4"–1 1/2" clean angular stone (#57), 2"–3" bed under pipe, 4" perforated pipe (holes down),
 * 6" gravel each side, >= 2" cover over pipe, folded geotextile fabric wrap, 6" topsoil cap,
 * and >= 1% downhill slope (1 ft drop per 100 ft).
 */

import type { Locale } from '../locale';
import { getDiagramLabels } from '../i18n';
import { renderMaterialPatch } from '../primitives/materials';
import { renderBackyardShovel } from '../primitives/props';
import { renderDimensionBracket } from '../primitives/scale-cues';
import { renderHouseFoundation } from '../primitives/silhouettes';
import { escapeSvgText, roundCoord } from '../scale';
import { FRENCH_DRAIN_SPECS } from '../specs';
import { DIAGRAM_COLORS, DIAGRAM_FONTS, DIAGRAM_VARS, MINERAL_SHADES } from '../tokens';
import type { RenderedDiagramPanel } from './driveway-cross-section';

export const FRENCH_DRAIN_VIEWBOX_WIDTH = 380;
export const FRENCH_DRAIN_VIEWBOX_HEIGHT = 296;
const LABEL_FONT = 15.5;

export interface FrenchDrainDiagramResult {
  readonly locale: Locale;
  readonly title: string;
  readonly ariaLabel: string;
  readonly caption: string;
  readonly specs: typeof FRENCH_DRAIN_SPECS;
  readonly panels: readonly [RenderedDiagramPanel, RenderedDiagramPanel];
}

function leader(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  text: string,
  dotFill: string = DIAGRAM_VARS.ink,
  inspectKey?: string,
): string {
  const elbowX = x2 - 8;
  const inspectAttr = inspectKey ? ` class="oa-inspect-callout" data-inspect-key="${inspectKey}"` : '';
  return [
    `<g data-callout="layer-leader"${inspectAttr}>`,
    inspectKey ? `<rect x="${elbowX}" y="${y2 - 12}" width="184" height="24" fill="transparent"/>` : '',
    `<polyline points="${x1},${y1} ${elbowX},${y2} ${x2},${y2}" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.4" stroke-linejoin="round"/>`,
    `<circle cx="${x1}" cy="${y1}" r="3" fill="${dotFill}" stroke="${DIAGRAM_VARS.white}" stroke-width="1"/>`,
    `<text x="${x2 + 5}" y="${y2 + 5}" font-family='${DIAGRAM_FONTS.body}' font-size="${LABEL_FONT}" font-weight="600" fill="${DIAGRAM_VARS.ink}">${escapeSvgText(text)}</text>`,
    '</g>',
  ].join('');
}

function renderTrenchPanel(locale: Locale, idPrefix: string): RenderedDiagramPanel {
  const copy = getDiagramLabels(locale).frenchDrain.trenchPanel;
  const w = FRENCH_DRAIN_VIEWBOX_WIDTH;
  const h = FRENCH_DRAIN_VIEWBOX_HEIGHT;

  // Trench geometry (left side x = 18..184, right callout rail x = 194..374)
  const trenchX = 48;
  const trenchY = 92;
  const trenchW = 112;
  const trenchH = 148;
  const pipeCx = trenchX + trenchW / 2;
  const pipeCy = 184;
  const pipeR = 21;

  const gravelFill = renderMaterialPatch('57', {
    idPrefix: `${idPrefix}-trench-57`,
    rect: { x: trenchX + 5, y: trenchY + 5, width: trenchW - 10, height: trenchH - 10 },
    pxPerInch: 22,
    seed: 5710,
  });

  const soilFill = renderMaterialPatch('subgrade-soil', {
    idPrefix: `${idPrefix}-trench-soil`,
    rect: { x: 14, y: 88, width: 180, height: 174 },
    pxPerInch: 22,
    seed: 5711,
  });

  const topsoilFill = renderMaterialPatch('topsoil', {
    idPrefix: `${idPrefix}-trench-top`,
    rect: { x: 14, y: 56, width: 180, height: 34 },
    pxPerInch: 22,
    seed: 5712,
  });

  // Turf blades across the top ground surface
  const turfBlades = [24, 42, 62, 82, 102, 122, 142, 162, 180]
    .map(
      (gx) =>
        `<path d="M${gx},56 L${gx - 2},49 M${gx},56 L${gx + 2.5},50" stroke="${MINERAL_SHADES.vergeEdge}" stroke-width="1.4" stroke-linecap="round"/>`,
    )
    .join('');

  // Bed depth bracket under pipe (2"–3")
  const bedBracket = renderDimensionBracket({
    orientation: 'vertical',
    x1: 174,
    y1: pipeCy + pipeR,
    x2: 174,
    y2: trenchY + trenchH - 4,
    label: copy.bedDepth,
    subLabel: copy.bedSub,
    labelSide: 'right',
    accent: 'accent',
    fontSize: 16,
    subFontSize: LABEL_FONT,
    maxPillWidth: 184,
  });

  // 6" each side pill tucked cleanly at bottom under trench with generous side padding
  const sidePillW = Math.min(248, Math.max(roundCoord(copy.sideWidth.length * LABEL_FONT * 0.64 + 26), 178));
  const sidePillX = roundCoord(Math.max(12, pipeCx - sidePillW / 2));

  const svg = [
    `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${escapeSvgText(copy.ariaLabel)}" xmlns="http://www.w3.org/2000/svg" class="oa-diagram-svg" data-diagram="french-drain-trench" data-locale="${locale}">`,
    `<rect x="0" y="0" width="${w}" height="${h}" fill="${DIAGRAM_VARS.paper}"/>`,
    `<rect x="0" y="0" width="${w}" height="60" fill="${DIAGRAM_VARS.white}" opacity="0.6"/>`,
    // Native earth cutaway walls + topsoil cap
    soilFill,
    `<g class="oa-inspect-layer" data-inspect-key="l0">${topsoilFill}<rect x="14" y="52" width="180" height="7" fill="${MINERAL_SHADES.vergeTop}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.4"/>${turfBlades}</g>`,
    // Human-scale backyard shovel stuck into the lawn beside the trench
    renderBackyardShovel({ x: 34, y: 49, scale: 0.72, rotateDeg: -16 }),
    `<rect x="14" y="56" width="180" height="206" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.8" rx="4"/>`,
    // Woven core-blue geotextile burrito wrap enclosing the gravel trench
    `<g class="oa-inspect-layer" data-inspect-key="l1">`,
    `<rect x="${trenchX}" y="${trenchY}" width="${trenchW}" height="${trenchH}" rx="4" fill="${DIAGRAM_VARS.blue}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.8"/>`,
    '</g>',
    `<g class="oa-inspect-layer" data-inspect-key="l2">${gravelFill}</g>`,
    // Dashed geotextile fabric rule + folded top overlap cue
    `<g class="oa-inspect-layer" data-inspect-key="l1">`,
    `<rect x="${trenchX + 2.5}" y="${trenchY + 2.5}" width="${trenchW - 5}" height="${trenchH - 5}" rx="3" fill="none" stroke="${DIAGRAM_VARS.blueLight}" stroke-width="2" stroke-dasharray="6 3"/>`,
    `<line x1="${trenchX + 24}" y1="${trenchY + 3}" x2="${trenchX + trenchW - 24}" y2="${trenchY + 3}" stroke="${DIAGRAM_VARS.accent}" stroke-width="2.4"/>`,
    '</g>',
    // 4" perforated drain pipe cross-section with bottom weep holes
    `<g class="oa-inspect-layer" data-inspect-key="l3">`,
    `<circle cx="${pipeCx}" cy="${pipeCy}" r="${pipeR}" fill="${DIAGRAM_VARS.blue}" stroke="${DIAGRAM_VARS.ink}" stroke-width="2.2"/>`,
    `<circle cx="${pipeCx}" cy="${pipeCy}" r="${pipeR - 5}" fill="${DIAGRAM_VARS.ink}"/>`,
    // Water level inside bottom of pipe + downward weep perforations
    `<path d="M${pipeCx - 12},${pipeCy + 6} Q${pipeCx},${pipeCy + 10} ${pipeCx + 12},${pipeCy + 6} A14,14 0 0,1 ${pipeCx - 12},${pipeCy + 6} Z" fill="${DIAGRAM_VARS.blueLight}" opacity="0.65"/>`,
    `<circle cx="${pipeCx - 8}" cy="${pipeCy + pipeR - 2.5}" r="2.2" fill="${DIAGRAM_VARS.accent}"/>`,
    `<circle cx="${pipeCx + 8}" cy="${pipeCy + pipeR - 2.5}" r="2.2" fill="${DIAGRAM_VARS.accent}"/>`,
    '</g>',
    // Water seepage arrows entering from gravel sides into lower pipe holes
    `<path d="M${trenchX + 16},${pipeCy - 6} Q${trenchX + 28},${pipeCy + 12} ${pipeCx - 14},${pipeCy + pipeR - 2}" fill="none" stroke="${DIAGRAM_VARS.accent}" stroke-width="2" stroke-linecap="round"/>`,
    `<path d="M${trenchX + trenchW - 16},${pipeCy - 6} Q${trenchX + trenchW - 28},${pipeCy + 12} ${pipeCx + 14},${pipeCy + pipeR - 2}" fill="none" stroke="${DIAGRAM_VARS.accent}" stroke-width="2" stroke-linecap="round"/>`,
    // Bottom width pill
    `<rect x="${Math.max(12, sidePillX)}" y="268" width="${sidePillW}" height="24" rx="12" fill="${DIAGRAM_VARS.ink}"/>`,
    `<text x="${Math.max(12, sidePillX) + sidePillW / 2}" y="285" text-anchor="middle" font-family='${DIAGRAM_FONTS.mono}' font-size="${LABEL_FONT}" font-weight="600" fill="${DIAGRAM_VARS.paper}">${escapeSvgText(copy.sideWidth)}</text>`,
    // Right-rail callouts (hover-to-inspect paired with trench layers l0..l3)
    leader(156, 72, 198, 42, copy.topsoilCap, DIAGRAM_VARS.ink, 'l0'),
    leader(trenchX + trenchW - 4, trenchY + 3, 198, 78, copy.fabricWrap, DIAGRAM_VARS.blue, 'l1'),
    leader(trenchX + trenchW - 14, 134, 198, 114, copy.stoneFill, DIAGRAM_VARS.accent, 'l2'),
    leader(pipeCx + pipeR - 2, pipeCy, 198, 152, copy.pipeCallout, DIAGRAM_VARS.blue, 'l3'),
    bedBracket,
    '</svg>',
  ].join('');

  return {
    id: `${idPrefix}-trench`,
    eyebrow: copy.eyebrow,
    heading: copy.heading,
    footerNote: copy.footerNote,
    ariaLabel: copy.ariaLabel,
    svg,
    viewBoxWidth: w,
    viewBoxHeight: h,
  };
}

function renderSlopePanel(locale: Locale, idPrefix: string): RenderedDiagramPanel {
  const copy = getDiagramLabels(locale).frenchDrain.slopePanel;
  const w = FRENCH_DRAIN_VIEWBOX_WIDTH;
  const h = FRENCH_DRAIN_VIEWBOX_HEIGHT;

  // Reuse house foundation silhouette on the left, sloping trench across right
  const houseSvg = renderHouseFoundation({ x: 10, y: 40, scale: 1.05 });

  // Sloped gravel trench bed running downhill from x=122 to x=356
  const trenchTopPath = 'M122,146 L358,180 L358,224 L122,190 Z';
  const pipeCenterLine = 'M130,174 L350,206';
  const slopePillW = Math.max(roundCoord(copy.slopeBadge.length * 16 * 0.6 + 24), 130);
  const slopePillX = 186;

  const svg = [
    `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${escapeSvgText(copy.ariaLabel)}" xmlns="http://www.w3.org/2000/svg" class="oa-diagram-svg" data-diagram="french-drain-slope" data-locale="${locale}">`,
    `<rect x="0" y="0" width="${w}" height="${h}" fill="${DIAGRAM_VARS.paper}"/>`,
    `<rect x="0" y="0" width="${w}" height="120" fill="${DIAGRAM_VARS.white}" opacity="0.6"/>`,
    // Sloping soil horizon from house foundation to outlet edge
    `<path d="M74,118 L366,162 L366,262 L14,262 L14,158 L74,158 Z" fill="${MINERAL_SHADES.soilFront}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.6"/>`,
    // Sloped turf surface line
    `<path d="M74,118 L366,162" fill="none" stroke="${MINERAL_SHADES.vergeTop}" stroke-width="7" stroke-linecap="round"/>`,
    `<path d="M74,118 L366,162" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.6"/>`,
    houseSvg,
    // Sloped French drain gravel envelope + core-blue fabric outline
    `<path d="${trenchTopPath}" fill="${MINERAL_SHADES.stoneMid}" stroke="${DIAGRAM_VARS.blue}" stroke-width="3"/>`,
    `<path d="${trenchTopPath}" fill="none" stroke="${DIAGRAM_VARS.blueLight}" stroke-width="1.4" stroke-dasharray="6 4"/>`,
    // Sloped 4" perforated pipe running downhill
    `<path d="${pipeCenterLine}" fill="none" stroke="${DIAGRAM_VARS.blue}" stroke-width="15" stroke-linecap="round"/>`,
    `<path d="${pipeCenterLine}" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="15" stroke-linecap="round" opacity="0.22"/>`,
    // Accent water flow arrows inside the sloping pipe
    '<defs><marker id="fd-flow-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1,1.5 L8.5,5 L1,8.5 Z" fill="' + DIAGRAM_COLORS.accent + '"/></marker></defs>',
    `<path d="M144,176 L218,187" fill="none" stroke="${DIAGRAM_VARS.accent}" stroke-width="3" stroke-linecap="round" marker-end="url(#fd-flow-arrow)"/>`,
    `<path d="M242,190 L338,204" fill="none" stroke="${DIAGRAM_VARS.accent}" stroke-width="3" stroke-linecap="round" marker-end="url(#fd-flow-arrow)"/>`,
    // Raindrops seeping down through turf into trench
    `<path d="M180,104 L180,136" fill="none" stroke="${DIAGRAM_VARS.blue}" stroke-width="2.2" stroke-dasharray="3 3"/>`,
    `<polygon points="175,134 185,134 180,142" fill="${DIAGRAM_VARS.blue}"/>`,
    `<path d="M250,114 L250,146" fill="none" stroke="${DIAGRAM_VARS.blue}" stroke-width="2.2" stroke-dasharray="3 3"/>`,
    `<polygon points="245,144 255,144 250,152" fill="${DIAGRAM_VARS.blue}"/>`,
    // Horizontal reference dashed line to visualize the 1% downhill drop
    `<line x1="126" y1="174" x2="352" y2="174" stroke="${DIAGRAM_VARS.inkSoft}" stroke-width="1.3" stroke-dasharray="5 4"/>`,
    // Slope pill badge
    `<rect x="${slopePillX}" y="22" width="${slopePillW}" height="52" rx="8" fill="${DIAGRAM_VARS.white}" stroke="${DIAGRAM_VARS.accent}" stroke-width="1.8"/>`,
    `<text x="${slopePillX + slopePillW / 2}" y="44" text-anchor="middle" font-family='${DIAGRAM_FONTS.mono}' font-size="16" font-weight="700" fill="${DIAGRAM_VARS.ink}">${escapeSvgText(copy.slopeBadge)}</text>`,
    `<text x="${slopePillX + slopePillW / 2}" y="65" text-anchor="middle" font-family='${DIAGRAM_FONTS.body}' font-size="${LABEL_FONT}" font-weight="500" fill="${DIAGRAM_VARS.inkSoft}">${escapeSvgText(copy.slopeSub)}</text>`,
    // Crisp contextual labels
    `<text x="16" y="30" font-family='${DIAGRAM_FONTS.body}' font-size="${LABEL_FONT}" font-weight="700" fill="${DIAGRAM_VARS.ink}">${escapeSvgText(copy.houseLabel)}</text>`,
    `<text x="174" y="96" font-family='${DIAGRAM_FONTS.body}' font-size="${LABEL_FONT}" font-weight="600" fill="${DIAGRAM_VARS.ink}">${escapeSvgText(copy.waterIn)}</text>`,
    `<rect x="196" y="232" width="168" height="26" rx="13" fill="${DIAGRAM_VARS.ink}"/>`,
    `<text x="280" y="250" text-anchor="middle" font-family='${DIAGRAM_FONTS.display}' font-size="${LABEL_FONT}" font-weight="700" fill="${DIAGRAM_VARS.accent}">${escapeSvgText(copy.pipeOut)}</text>`,
    '</svg>',
  ].join('');

  return {
    id: `${idPrefix}-slope`,
    eyebrow: copy.eyebrow,
    heading: copy.heading,
    footerNote: copy.footerNote,
    ariaLabel: copy.ariaLabel,
    svg,
    viewBoxWidth: w,
    viewBoxHeight: h,
  };
}

export function buildFrenchDrainDiagram(
  locale: Locale = 'en',
  idPrefix = 'oa-french-drain',
): FrenchDrainDiagramResult {
  const copy = getDiagramLabels(locale).frenchDrain;
  return {
    locale,
    title: copy.figureTitle,
    ariaLabel: copy.figureAriaLabel,
    caption: copy.caption,
    specs: FRENCH_DRAIN_SPECS,
    panels: [
      renderTrenchPanel(locale, idPrefix),
      renderSlopePanel(locale, idPrefix),
    ],
  };
}
