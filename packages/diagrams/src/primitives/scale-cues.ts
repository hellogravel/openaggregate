/**
 * Same-SVG physical scale primitives:
 * - 0.955" U.S. quarter
 * - 1-inch accent scale bar
 * - Dimension brackets with high-contrast mono badges
 * - Crown and rain drainage runoff arrows
 */

import {
  dimeDiameterPx,
  dimeRadiusPx,
  escapeSvgText,
  quarterDiameterPx,
  quarterRadiusPx,
  roundCoord,
  scaleBarLengthPx,
} from '../scale';
import { SCALE_BAR_IN, US_DIME_DIAMETER_IN, US_QUARTER_DIAMETER_IN } from '../specs';
import { DIAGRAM_COLORS, DIAGRAM_FONTS, DIAGRAM_VARS, MINERAL_SHADES } from '../tokens';

export interface UsQuarterOptions {
  readonly idPrefix: string;
  readonly cx: number;
  readonly cy: number;
  /** Exact pxPerInch shared with the material stone bed inside the same SVG. */
  readonly pxPerInch: number;
  /** Optional short label rendered on a dark pill beneath the coin (e.g. `0.955"`). */
  readonly label?: string;
  readonly fontSize?: number;
}

/**
 * Renders a 0.955" U.S. quarter at exact 1:1 physical scale within the parent SVG.
 */
export function renderUsQuarter(opts: UsQuarterOptions): string {
  const { idPrefix, cx, cy, pxPerInch, label, fontSize = 14 } = opts;
  const r = quarterRadiusPx(pxPerInch);
  const diameter = quarterDiameterPx(pxPerInch);
  const gradId = `${idPrefix}-quarter-grad`;
  const innerR = roundCoord(r * 0.87);
  const reedR = roundCoord(r * 0.94);

  // Stylized warm editorial relief profile scaled proportionally to coin radius
  const bustScale = roundCoord(r / 36, 4);
  const bustPath = [
    'M-5,-15',
    'C-1,-18 7,-17 10,-12',
    'C12,-9 11,-5 13,-3',
    'C14,-1 12,1 11,2',
    'C12,4 11,6 9,7',
    'C10,10 11,13 13,16',
    'L-9,17',
    'C-8,12 -7,8 -9,4',
    'C-12,0 -13,-6 -10,-11',
    'C-9,-13 -7,-14 -5,-15 Z',
  ].join(' ');

  // Reeded rim tick marks
  const reeds: string[] = [];
  const reedCount = 36;
  for (let i = 0; i < reedCount; i++) {
    const a = (i / reedCount) * Math.PI * 2;
    const x1 = roundCoord(cx + Math.cos(a) * reedR);
    const y1 = roundCoord(cy + Math.sin(a) * reedR);
    const x2 = roundCoord(cx + Math.cos(a) * (r - 0.8));
    const y2 = roundCoord(cy + Math.sin(a) * (r - 0.8));
    reeds.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${DIAGRAM_VARS.inkSoft}" stroke-width="0.9" opacity="0.72"/>`);
  }

  let labelMarkup = '';
  if (label) {
    const pillW = Math.max(roundCoord(label.length * fontSize * 0.64 + 14), 56);
    const pillH = roundCoord(fontSize + 8);
    const pillX = roundCoord(cx - pillW / 2);
    const pillY = roundCoord(cy + r + 5);
    labelMarkup = [
      `<rect x="${pillX}" y="${pillY}" width="${pillW}" height="${pillH}" rx="4" fill="${DIAGRAM_VARS.ink}" opacity="0.92"/>`,
      `<text x="${cx}" y="${roundCoord(pillY + pillH * 0.7)}" text-anchor="middle" font-family='${DIAGRAM_FONTS.mono}' font-size="${fontSize}" font-weight="600" fill="${DIAGRAM_VARS.white}">${escapeSvgText(label)}</text>`,
    ].join('');
  }

  return [
    '<defs>',
    `<radialGradient id="${gradId}" cx="35%" cy="30%" r="72%">`,
    `<stop offset="0%" stop-color="${MINERAL_SHADES.coinFaceLight}"/>`,
    `<stop offset="58%" stop-color="${MINERAL_SHADES.coinFaceMid}"/>`,
    `<stop offset="100%" stop-color="${MINERAL_SHADES.coinFaceDark}"/>`,
    '</radialGradient>',
    '</defs>',
    `<g data-scale-primitive="us-quarter" data-diameter-in="${US_QUARTER_DIAMETER_IN}" data-diameter-px="${diameter}" data-px-per-inch="${pxPerInch}">`,
    `<circle cx="${roundCoord(cx + 2.2)}" cy="${roundCoord(cy + 3.2)}" r="${r}" fill="${DIAGRAM_COLORS.ink}" opacity="0.34"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${gradId})" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.6"/>`,
    reeds.join(''),
    `<circle cx="${cx}" cy="${cy}" r="${innerR}" fill="none" stroke="${DIAGRAM_VARS.inkSoft}" stroke-width="1.1" opacity="0.8"/>`,
    `<g transform="translate(${cx} ${cy}) scale(${bustScale})">`,
    `<path d="${bustPath}" fill="${MINERAL_SHADES.coinFaceDark}" stroke="${DIAGRAM_VARS.inkSoft}" stroke-width="1.2" opacity="0.72"/>`,
    `<path d="${bustPath}" transform="translate(-0.9 -0.9)" fill="${MINERAL_SHADES.coinFaceLight}" opacity="0.42"/>`,
    '</g>',
    `<text x="${cx}" y="${roundCoord(cy - innerR + Math.max(9, r * 0.24))}" text-anchor="middle" font-family='${DIAGRAM_FONTS.display}' font-size="${roundCoord(Math.max(6.5, r * 0.19))}" font-weight="700" letter-spacing="1.2" fill="${DIAGRAM_VARS.inkSoft}" aria-hidden="true">25¢</text>`,
    labelMarkup,
    '</g>',
  ].join('');
}

/**
 * Renders a 0.705" U.S. dime at exact 1:1 physical scale within the parent SVG
 * for small stone sizes (#8 chips, 3/8" pea gravel).
 */
export function renderUsDime(opts: UsQuarterOptions): string {
  const { idPrefix, cx, cy, pxPerInch, label, fontSize = 14 } = opts;
  const r = dimeRadiusPx(pxPerInch);
  const diameter = dimeDiameterPx(pxPerInch);
  const gradId = `${idPrefix}-dime-grad`;
  const innerR = roundCoord(r * 0.86);

  let labelMarkup = '';
  if (label) {
    const pillW = Math.max(roundCoord(label.length * fontSize * 0.64 + 14), 56);
    const pillH = roundCoord(fontSize + 8);
    const pillX = roundCoord(cx - pillW / 2);
    const pillY = roundCoord(cy + r + 5);
    labelMarkup = [
      `<rect x="${pillX}" y="${pillY}" width="${pillW}" height="${pillH}" rx="4" fill="${DIAGRAM_VARS.ink}" opacity="0.92"/>`,
      `<text x="${cx}" y="${roundCoord(pillY + pillH * 0.7)}" text-anchor="middle" font-family='${DIAGRAM_FONTS.mono}' font-size="${fontSize}" font-weight="600" fill="${DIAGRAM_VARS.white}">${escapeSvgText(label)}</text>`,
    ].join('');
  }

  return [
    '<defs>',
    `<radialGradient id="${gradId}" cx="35%" cy="30%" r="72%">`,
    `<stop offset="0%" stop-color="${MINERAL_SHADES.coinFaceLight}"/>`,
    `<stop offset="58%" stop-color="${MINERAL_SHADES.coinFaceMid}"/>`,
    `<stop offset="100%" stop-color="${MINERAL_SHADES.coinFaceDark}"/>`,
    '</radialGradient>',
    '</defs>',
    `<g data-scale-primitive="us-dime" data-diameter-in="${US_DIME_DIAMETER_IN}" data-diameter-px="${diameter}" data-px-per-inch="${pxPerInch}">`,
    `<circle cx="${roundCoord(cx + 1.8)}" cy="${roundCoord(cy + 2.6)}" r="${r}" fill="${DIAGRAM_COLORS.ink}" opacity="0.32"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${gradId})" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.5"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${innerR}" fill="none" stroke="${DIAGRAM_VARS.inkSoft}" stroke-width="1" stroke-dasharray="2 2" opacity="0.8"/>`,
    `<text x="${cx}" y="${roundCoord(cy + r * 0.16)}" text-anchor="middle" font-family='${DIAGRAM_FONTS.display}' font-size="${roundCoord(Math.max(7, r * 0.36))}" font-weight="700" fill="${DIAGRAM_VARS.inkSoft}" aria-hidden="true">10¢</text>`,
    labelMarkup,
    '</g>',
  ].join('');
}

export interface ScaleBarOptions {
  readonly x: number;
  readonly y: number;
  /** Exact pxPerInch shared with the stones and U.S. quarter inside the same SVG. */
  readonly pxPerInch: number;
  readonly inches?: number;
  readonly label: string;
  readonly fontSize?: number;
  /** Render over a dark ink backing pill (default true for macro overlays). */
  readonly darkBacking?: boolean;
}

/**
 * Renders a 1-inch accent scale bar with crisp tick marks and WCAG AA label.
 */
export function renderScaleBar(opts: ScaleBarOptions): string {
  const {
    x,
    y,
    pxPerInch,
    inches = SCALE_BAR_IN,
    label,
    fontSize = 14,
    darkBacking = true,
  } = opts;
  const barLen = scaleBarLengthPx(pxPerInch, inches);
  const padX = 10;
  const padTop = 8;
  const labelH = roundCoord(fontSize + 4);
  const pillW = roundCoord(barLen + padX * 2);
  const pillH = roundCoord(padTop + labelH + 14);
  const barX1 = roundCoord(x + padX);
  const barX2 = roundCoord(barX1 + barLen);
  const barMid = roundCoord(barX1 + barLen / 2);
  const barY = roundCoord(y + padTop + labelH + 5);
  const textFill = darkBacking ? DIAGRAM_VARS.white : DIAGRAM_VARS.ink;
  const tickStroke = darkBacking ? DIAGRAM_VARS.accent : DIAGRAM_VARS.ink;

  return [
    `<g data-scale-primitive="scale-bar" data-length-in="${inches}" data-length-px="${barLen}" data-px-per-inch="${pxPerInch}">`,
    darkBacking
      ? `<rect x="${x}" y="${y}" width="${pillW}" height="${pillH}" rx="6" fill="${DIAGRAM_VARS.ink}" opacity="0.92"/>`
      : `<rect x="${x}" y="${y}" width="${pillW}" height="${pillH}" rx="6" fill="${DIAGRAM_VARS.white}" stroke="${DIAGRAM_VARS.rule}" stroke-width="1.2"/>`,
    `<text x="${roundCoord(x + pillW / 2)}" y="${roundCoord(y + padTop + fontSize * 0.85)}" text-anchor="middle" font-family='${DIAGRAM_FONTS.mono}' font-size="${fontSize}" font-weight="600" fill="${textFill}">${escapeSvgText(label)}</text>`,
    `<line x1="${barX1}" y1="${barY}" x2="${barX2}" y2="${barY}" stroke="${DIAGRAM_VARS.accent}" stroke-width="3.5" stroke-linecap="butt"/>`,
    `<line x1="${barX1}" y1="${roundCoord(barY - 5)}" x2="${barX1}" y2="${roundCoord(barY + 5)}" stroke="${tickStroke}" stroke-width="2"/>`,
    `<line x1="${barMid}" y1="${roundCoord(barY - 3.5)}" x2="${barMid}" y2="${roundCoord(barY + 3.5)}" stroke="${tickStroke}" stroke-width="1.5"/>`,
    `<line x1="${barX2}" y1="${roundCoord(barY - 5)}" x2="${barX2}" y2="${roundCoord(barY + 5)}" stroke="${tickStroke}" stroke-width="2"/>`,
    '</g>',
  ].join('');
}

export interface DimensionBracketOptions {
  readonly orientation: 'vertical' | 'horizontal';
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
  readonly label: string;
  readonly subLabel?: string;
  /** Direction the label pill sits relative to the bracket spine. */
  readonly labelSide?: 'left' | 'right' | 'top' | 'bottom';
  readonly accent?: 'accent' | 'ink';
  readonly fontSize?: number;
  readonly subFontSize?: number;
  /** Optional ceiling so wide localized sub-labels never exceed the parent viewBox edge. */
  readonly maxPillWidth?: number;
}

/**
 * Renders a crisp architectural dimension bracket with an accessible white-pill mono label.
 */
export function renderDimensionBracket(opts: DimensionBracketOptions): string {
  const {
    orientation,
    x1,
    y1,
    x2,
    y2,
    label,
    subLabel,
    labelSide = orientation === 'vertical' ? 'right' : 'top',
    accent = 'accent',
    fontSize = 15,
    subFontSize = 14,
    maxPillWidth,
  } = opts;

  const stroke = accent === 'accent' ? DIAGRAM_VARS.accent : DIAGRAM_VARS.ink;
  const tick = 7;

  const capLines = orientation === 'vertical'
    ? [
        `<line x1="${roundCoord(x1 - tick)}" y1="${y1}" x2="${roundCoord(x1 + tick)}" y2="${y1}" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/>`,
        `<line x1="${roundCoord(x2 - tick)}" y1="${y2}" x2="${roundCoord(x2 + tick)}" y2="${y2}" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/>`,
      ]
    : [
        `<line x1="${x1}" y1="${roundCoord(y1 - tick)}" x2="${x1}" y2="${roundCoord(y1 + tick)}" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/>`,
        `<line x1="${x2}" y1="${roundCoord(y2 - tick)}" x2="${x2}" y2="${roundCoord(y2 + tick)}" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/>`,
      ];

  const midX = roundCoord((x1 + x2) / 2);
  const midY = roundCoord((y1 + y2) / 2);
  const labelW = label.length * fontSize * 0.64;
  const subW = subLabel ? subLabel.length * subFontSize * 0.49 : 0;
  const naturalPillW = Math.max(roundCoord(Math.max(labelW, subW) + 16), 68);
  const pillW = maxPillWidth ? Math.min(naturalPillW, maxPillWidth) : naturalPillW;
  const pillH = subLabel ? roundCoord(fontSize + subFontSize + 16) : roundCoord(fontSize + 10);

  let pillX = roundCoord(midX - pillW / 2);
  let pillY = roundCoord(midY - pillH / 2);
  if (labelSide === 'right') pillX = roundCoord(Math.max(x1, x2) + 10);
  if (labelSide === 'left') pillX = roundCoord(Math.min(x1, x2) - pillW - 10);
  if (labelSide === 'top') pillY = roundCoord(Math.min(y1, y2) - pillH - 10);
  if (labelSide === 'bottom') pillY = roundCoord(Math.max(y1, y2) + 10);

  const textCx = roundCoord(pillX + pillW / 2);
  const labelY = subLabel ? roundCoord(pillY + fontSize + 4) : roundCoord(pillY + pillH * 0.68);
  const subY = roundCoord(pillY + fontSize + subFontSize + 8);

  return [
    '<g data-scale-primitive="dimension-bracket">',
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round"/>`,
    capLines.join(''),
    `<rect x="${pillX}" y="${pillY}" width="${pillW}" height="${pillH}" rx="6" fill="${DIAGRAM_VARS.white}" stroke="${stroke}" stroke-width="1.6"/>`,
    `<text x="${textCx}" y="${labelY}" text-anchor="middle" font-family='${DIAGRAM_FONTS.mono}' font-size="${fontSize}" font-weight="700" fill="${DIAGRAM_VARS.ink}">${escapeSvgText(label)}</text>`,
    subLabel
      ? `<text x="${textCx}" y="${subY}" text-anchor="middle" font-family='${DIAGRAM_FONTS.body}' font-size="${subFontSize}" font-weight="500" fill="${DIAGRAM_VARS.inkSoft}">${escapeSvgText(subLabel)}</text>`
      : '',
    '</g>',
  ].join('');
}

export interface CrownRunoffOptions {
  readonly idPrefix: string;
  readonly peakX: number;
  readonly peakY: number;
  readonly leftEndX: number;
  readonly leftEndY: number;
  readonly rightEndX: number;
  readonly rightEndY: number;
  readonly label?: string;
  readonly showRaindrops?: boolean;
  readonly fontSize?: number;
}

/**
 * Renders curved accent crown runoff arrows plus optional raindrops and slope pill.
 */
export function renderCrownRunoffArrows(opts: CrownRunoffOptions): string {
  const {
    idPrefix,
    peakX,
    peakY,
    leftEndX,
    leftEndY,
    rightEndX,
    rightEndY,
    label,
    showRaindrops = true,
    fontSize = 14,
  } = opts;

  const markerId = `${idPrefix}-runoff-arrow`;
  const leftCtrlX = roundCoord((peakX + leftEndX) / 2);
  const leftCtrlY = roundCoord(peakY - 4);
  const rightCtrlX = roundCoord((peakX + rightEndX) / 2);
  const rightCtrlY = roundCoord(peakY - 4);

  const raindrops = showRaindrops
    ? [
        { x: roundCoord(peakX - 18), y: roundCoord(peakY - 22) },
        { x: roundCoord(peakX + 2), y: roundCoord(peakY - 28) },
        { x: roundCoord(peakX + 22), y: roundCoord(peakY - 20) },
      ]
        .map(
          (d) =>
            `<path d="M${d.x},${d.y} C${d.x + 2.5},${d.y + 4} ${d.x + 3.2},${d.y + 7} ${d.x},${d.y + 9} C${d.x - 3.2},${d.y + 7} ${d.x - 2.5},${d.y + 4} ${d.x},${d.y} Z" fill="${DIAGRAM_VARS.blue}" opacity="0.82"/>`,
        )
        .join('')
    : '';

  let pill = '';
  if (label) {
    const pillW = Math.max(roundCoord(label.length * fontSize * 0.58 + 20), 116);
    const pillH = roundCoord(fontSize + 10);
    const pillX = roundCoord(peakX - pillW / 2);
    const pillY = roundCoord(peakY - (showRaindrops ? 68 : 34));
    pill = [
      `<rect x="${pillX}" y="${pillY}" width="${pillW}" height="${pillH}" rx="12" fill="${DIAGRAM_VARS.ink}"/>`,
      `<text x="${peakX}" y="${roundCoord(pillY + pillH * 0.69)}" text-anchor="middle" font-family='${DIAGRAM_FONTS.mono}' font-size="${fontSize}" font-weight="600" fill="${DIAGRAM_VARS.accent}">${escapeSvgText(label)}</text>`,
    ].join('');
  }

  return [
    '<defs>',
    `<marker id="${markerId}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">`,
    `<path d="M1,1.5 L8.5,5 L1,8.5 Z" fill="${DIAGRAM_VARS.accent}"/>`,
    '</marker>',
    '</defs>',
    '<g data-scale-primitive="crown-runoff">',
    raindrops,
    `<path d="M${roundCoord(peakX - 6)},${peakY} Q${leftCtrlX},${leftCtrlY} ${leftEndX},${leftEndY}" fill="none" stroke="${DIAGRAM_VARS.accent}" stroke-width="2.8" stroke-linecap="round" marker-end="url(#${markerId})"/>`,
    `<path d="M${roundCoord(peakX + 6)},${peakY} Q${rightCtrlX},${rightCtrlY} ${rightEndX},${rightEndY}" fill="none" stroke="${DIAGRAM_VARS.accent}" stroke-width="2.8" stroke-linecap="round" marker-end="url(#${markerId})"/>`,
    pill,
    '</g>',
  ].join('');
}
