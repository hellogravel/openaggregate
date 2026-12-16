/**
 * Production Diagram: Retaining Wall Base & Drainage Backfill Cutaway
 * Grounded in src/content/guides/best-base-for-retaining-walls-can-you-use-sand.md:
 * 4"–8" compacted 3/4" minus crushed stone base extending 6" behind wall,
 * buried base course (10% of wall height + 2"), clean #57 drainage backfill column,
 * 4" perforated weep pipe, and core-blue geotextile separation fabric.
 */

import type { Locale } from '../locale';
import { getDiagramLabels } from '../i18n';
import { renderMaterialPatch } from '../primitives/materials';
import { renderGardenPlanter } from '../primitives/props';
import { escapeSvgText, roundCoord } from '../scale';
import { RETAINING_WALL_SPECS } from '../specs';
import { DIAGRAM_COLORS, DIAGRAM_FONTS, DIAGRAM_VARS, MINERAL_SHADES } from '../tokens';
import type { RenderedDiagramPanel } from './driveway-cross-section';

export const RETAINING_WALL_VIEWBOX_WIDTH = 420;
export const RETAINING_WALL_VIEWBOX_HEIGHT = 296;
const WALL_LABEL_FONT = 17;

export interface RetainingWallDiagramResult {
  readonly locale: Locale;
  readonly title: string;
  readonly ariaLabel: string;
  readonly caption: string;
  readonly specs: typeof RETAINING_WALL_SPECS;
  readonly panel: RenderedDiagramPanel;
}

export function buildRetainingWallDiagram(
  locale: Locale = 'en',
  idPrefix = 'oa-retaining-wall',
): RetainingWallDiagramResult {
  const copy = getDiagramLabels(locale).retainingWall;
  const w = RETAINING_WALL_VIEWBOX_WIDTH;
  const h = RETAINING_WALL_VIEWBOX_HEIGHT;

  // Key elevation lines: upper retained grade y=76, lower front grade y=184, bottom of base pad y=246
  const basePadFill = renderMaterialPatch('road-base', {
    idPrefix: `${idPrefix}-pad`,
    rect: { x: 56, y: 204, width: 150, height: 40 },
    pxPerInch: 22,
    seed: 8801,
  });

  const backfillFill = renderMaterialPatch('57', {
    idPrefix: `${idPrefix}-drain`,
    rect: { x: 148, y: 92, width: 58, height: 112 },
    pxPerInch: 22,
    seed: 8802,
  });

  const retainedSoilFill = renderMaterialPatch('subgrade-soil', {
    idPrefix: `${idPrefix}-soil`,
    rect: { x: 210, y: 78, width: 196, height: 168 },
    pxPerInch: 22,
    seed: 8803,
  });

  // 4 stacked segmental retaining wall courses (bottom course buried below front grade y=184)
  const blockCourses = [
    { y: 172, x: 76, buried: true },
    { y: 140, x: 80, buried: false },
    { y: 108, x: 84, buried: false },
    { y: 76, x: 88, buried: false },
  ]
    .map((b) => [
      `<rect x="${b.x}" y="${b.y}" width="62" height="30" rx="2" fill="${b.buried ? MINERAL_SHADES.blockSide : MINERAL_SHADES.blockFront}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9"/>`,
      `<line x1="${b.x}" y1="${b.y + 5}" x2="${b.x + 62}" y2="${b.y + 5}" stroke="${MINERAL_SHADES.blockTop}" stroke-width="2.5" opacity="0.7"/>`,
    ].join(''))
    .join('');

  // Cap stone on top of retaining wall
  const capStone = `<rect x="84" y="64" width="68" height="12" rx="2" fill="${MINERAL_SHADES.blockTop}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9"/>`;

  // 4" perforated weep pipe tucked at the rear heel of the blocks
  const pipeX = 176;
  const pipeY = 186;
  const pipeSvg = [
    `<circle cx="${pipeX}" cy="${pipeY}" r="14" fill="${DIAGRAM_VARS.blue}" stroke="${DIAGRAM_VARS.ink}" stroke-width="2"/>`,
    `<circle cx="${pipeX}" cy="${pipeY}" r="9.5" fill="${DIAGRAM_VARS.ink}"/>`,
    `<circle cx="${pipeX - 4}" cy="${pipeY + 11.5}" r="1.8" fill="${DIAGRAM_VARS.accent}"/>`,
    `<circle cx="${pipeX + 4}" cy="${pipeY + 11.5}" r="1.8" fill="${DIAGRAM_VARS.accent}"/>`,
  ].join('');

  // Compact vertical orange bracket along the left edge of the compacted pad,
  // with its readable pill placed neatly below the pad so the full crushed-base pad stays visible
  const baseBracket = [
    `<line x1="42" y1="204" x2="42" y2="244" stroke="${DIAGRAM_VARS.accent}" stroke-width="2.6" stroke-linecap="round"/>`,
    `<line x1="35" y1="204" x2="49" y2="204" stroke="${DIAGRAM_VARS.accent}" stroke-width="2.4" stroke-linecap="round"/>`,
    `<line x1="35" y1="244" x2="49" y2="244" stroke="${DIAGRAM_VARS.accent}" stroke-width="2.4" stroke-linecap="round"/>`,
    `<polyline points="42,244 42,262 56,262" fill="none" stroke="${DIAGRAM_VARS.accent}" stroke-width="1.8"/>`,
    `<rect x="56" y="246" width="160" height="44" rx="6" fill="${DIAGRAM_VARS.white}" stroke="${DIAGRAM_VARS.accent}" stroke-width="1.6"/>`,
    `<text x="136" y="265" text-anchor="middle" font-family='${DIAGRAM_FONTS.mono}' font-size="${WALL_LABEL_FONT}" font-weight="700" fill="${DIAGRAM_VARS.ink}">${escapeSvgText(copy.baseBadge)}</text>`,
    `<text x="136" y="284" text-anchor="middle" font-family='${DIAGRAM_FONTS.body}' font-size="${WALL_LABEL_FONT}" font-weight="500" fill="${DIAGRAM_VARS.inkSoft}">${escapeSvgText(copy.baseSub)}</text>`,
  ].join('');

  // Compact callout pills positioned cleanly inside the 420x296 canvas (with hover-to-inspect pairing)
  const pill = (
    x: number,
    y: number,
    text: string,
    bg: string = DIAGRAM_VARS.white,
    fg: string = DIAGRAM_VARS.ink,
    border: string = DIAGRAM_VARS.ink,
    inspectKey?: string,
  ): string => {
    const pw = Math.min(w - x - 8, Math.max(roundCoord(text.length * WALL_LABEL_FONT * 0.54 + 16), 96));
    const inspectAttr = inspectKey ? ` class="oa-inspect-callout" data-inspect-key="${inspectKey}"` : '';
    return [
      `<g${inspectAttr}>`,
      `<rect x="${x}" y="${y}" width="${pw}" height="28" rx="6" fill="${bg}" stroke="${border}" stroke-width="1.5"/>`,
      `<text x="${roundCoord(x + pw / 2)}" y="${roundCoord(y + 19.5)}" text-anchor="middle" font-family='${DIAGRAM_FONTS.body}' font-size="${WALL_LABEL_FONT}" font-weight="600" fill="${fg}">${escapeSvgText(text)}</text>`,
      '</g>',
    ].join('');
  };

  const svg = [
    `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${escapeSvgText(copy.panelAriaLabel)}" xmlns="http://www.w3.org/2000/svg" class="oa-diagram-svg" data-diagram="retaining-wall" data-locale="${locale}">`,
    `<rect x="0" y="0" width="${w}" height="${h}" fill="${DIAGRAM_VARS.paper}"/>`,
    `<rect x="0" y="0" width="${w}" height="82" fill="${DIAGRAM_VARS.white}" opacity="0.6"/>`,
    // Native earth below pad + retained earth behind fabric
    `<rect x="14" y="186" width="392" height="96" fill="${MINERAL_SHADES.soilSide}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.6"/>`,
    `<g class="oa-inspect-layer" data-inspect-key="l4">${retainedSoilFill}</g>`,
    // Upper turf cap behind wall + lower front turf grade + terracotta planter scale cue
    `<rect x="148" y="72" width="258" height="8" fill="${MINERAL_SHADES.vergeTop}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.4"/>`,
    renderGardenPlanter({ x: 374, y: 72, scale: 0.96 }),
    `<rect x="14" y="180" width="66" height="7" fill="${MINERAL_SHADES.vergeTop}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.4"/>`,
    // Clean #57 drainage stone column behind wall blocks
    `<g class="oa-inspect-layer" data-inspect-key="l1">`,
    backfillFill,
    `<rect x="148" y="92" width="58" height="112" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.6"/>`,
    '</g>',
    // Top soil cap over drainage column
    `<rect x="148" y="78" width="58" height="14" fill="${MINERAL_SHADES.topsoilBase}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.4"/>`,
    // Core-blue geotextile separation barrier between #57 stone and retained soil
    `<g class="oa-inspect-layer" data-inspect-key="l2">`,
    `<line x1="208" y1="84" x2="208" y2="204" stroke="${DIAGRAM_VARS.blue}" stroke-width="5"/>`,
    `<line x1="208" y1="84" x2="208" y2="204" stroke="${DIAGRAM_VARS.blueLight}" stroke-width="1.8" stroke-dasharray="6 4"/>`,
    '</g>',
    // Compacted 3/4" minus base pad extending 6" behind the wall
    `<g class="oa-inspect-layer" data-inspect-key="l5">`,
    basePadFill,
    `<rect x="56" y="204" width="150" height="40" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.8"/>`,
    '</g>',
    // Wall blocks + cap stone
    `<g class="oa-inspect-layer" data-inspect-key="l0">${blockCourses}${capStone}</g>`,
    `<g class="oa-inspect-layer" data-inspect-key="l3">${pipeSvg}</g>`,
    // Hydrostatic relief arrow showing water draining down through #57 into weep pipe
    '<defs><marker id="rw-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1,1.5 L8.5,5 L1,8.5 Z" fill="' + DIAGRAM_COLORS.accent + '"/></marker></defs>',
    `<path d="M176,104 L176,162" fill="none" stroke="${DIAGRAM_VARS.accent}" stroke-width="3" stroke-linecap="round" marker-end="url(#rw-arrow)"/>`,
    // Front buried-course callout
    `<line x1="14" y1="184" x2="78" y2="184" stroke="${DIAGRAM_VARS.accent}" stroke-width="2" stroke-dasharray="4 3"/>`,
    pill(14, 128, copy.buriedCallout, DIAGRAM_VARS.ink, DIAGRAM_VARS.accent, DIAGRAM_VARS.ink, 'l0'),
    `<line x1="66" y1="156" x2="78" y2="182" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.4"/>`,
    // Top & right callouts
    pill(16, 18, copy.blocksLabel, DIAGRAM_VARS.white, DIAGRAM_VARS.ink, DIAGRAM_VARS.ink, 'l0'),
    `<line x1="86" y1="46" x2="108" y2="64" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.4"/>`,
    pill(210, 18, copy.backfillLabel, DIAGRAM_VARS.white, DIAGRAM_VARS.ink, DIAGRAM_VARS.accent, 'l1'),
    `<line x1="210" y1="32" x2="186" y2="106" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.4"/>`,
    pill(224, 96, copy.fabricLabel, DIAGRAM_VARS.blue, DIAGRAM_VARS.white, DIAGRAM_VARS.ink, 'l2'),
    `<line x1="224" y1="110" x2="208" y2="120" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.4"/>`,
    pill(224, 140, copy.weepPipeLabel, DIAGRAM_VARS.white, DIAGRAM_VARS.ink, DIAGRAM_VARS.blue, 'l3'),
    `<line x1="224" y1="154" x2="190" y2="182" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.4"/>`,
    pill(224, 188, copy.retainedSoilLabel, DIAGRAM_VARS.white, DIAGRAM_VARS.ink, DIAGRAM_VARS.ink, 'l4'),
    // Bottom pad depth badge + rear extension note
    `<g class="oa-inspect-callout" data-inspect-key="l5">${baseBracket}</g>`,
    pill(226, 254, copy.rearExtendLabel, DIAGRAM_VARS.ink, DIAGRAM_VARS.paper, DIAGRAM_VARS.ink, 'l5'),
    `<line x1="226" y1="268" x2="198" y2="244" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.4"/>`,
    '</svg>',
  ].join('');

  return {
    locale,
    title: copy.figureTitle,
    ariaLabel: copy.figureAriaLabel,
    caption: copy.caption,
    specs: RETAINING_WALL_SPECS,
    panel: {
      id: `${idPrefix}-panel`,
      eyebrow: copy.panelEyebrow,
      heading: copy.panelHeading,
      footerNote: copy.footerNote,
      ariaLabel: copy.panelAriaLabel,
      svg,
      viewBoxWidth: w,
      viewBoxHeight: h,
    },
  };
}
