/**
 * Production Diagram #2: Driveway stone scale overlay card
 * Real Material Macro + Precision SVG Scale Overlay comparing:
 * #57 Crushed Stone vs. Road Base (Crusher Run) vs. 3/8" Pea Gravel.
 * Supports calibrated top-down photography (resolved via resolveImageUrl) and renders
 * a tactile 1:1 physical-scale vector stone bed fallback when photos aren't shot yet.
 */

import type { Locale } from '../locale';
import { resolveImageUrl } from '../image';
import { getDiagramLabels } from '../i18n';
import { renderMaterialPatch } from '../primitives/materials';
import { renderScaleBar, renderUsQuarter } from '../primitives/scale-cues';
import { escapeSvgText, roundCoord } from '../scale';
import { SCALE_BAR_IN, STONE_SPECS, US_QUARTER_DIAMETER_IN } from '../specs';
import { DIAGRAM_COLORS, DIAGRAM_FONTS, DIAGRAM_VARS } from '../tokens';

export const STONE_SCALE_VIEWBOX_WIDTH = 280;
export const STONE_SCALE_VIEWBOX_HEIGHT = 316;
export const STONE_SCALE_PX_PER_INCH = 76;
export const STONE_SCALE_MIN_FONT_PX = 15.5;

export type DrivewayStoneCardKey = '57' | 'road-base' | 'pea-gravel';

export interface CalibratedMaterialPhoto {
  /** Relative R2 asset path or CDN URL resolved via resolveImageUrl(). */
  readonly src: string;
  readonly alt: string;
}

export type CalibratedDrivewayPhotos = Partial<Record<DrivewayStoneCardKey, CalibratedMaterialPhoto>>;

export interface StoneScaleCardResult {
  readonly key: DrivewayStoneCardKey;
  readonly id: string;
  readonly title: string;
  readonly badge: string;
  readonly signal: 'positive' | 'negative';
  readonly detail: string;
  readonly ariaLabel: string;
  readonly mode: 'photo' | 'vector';
  readonly pxPerInch: number;
  readonly svg: string;
  readonly viewBoxWidth: number;
  readonly viewBoxHeight: number;
}

export interface DrivewayStoneScaleResult {
  readonly locale: Locale;
  readonly title: string;
  readonly ariaLabel: string;
  readonly caption: string;
  readonly pxPerInch: number;
  readonly quarterDiameterIn: number;
  readonly scaleBarIn: number;
  readonly cards: readonly [StoneScaleCardResult, StoneScaleCardResult, StoneScaleCardResult];
}

/** Splits a concise detail string across two lines at a natural bullet or word boundary so nothing clips in 280px. */
function splitTwoLines(text: string, maxCharsPerLine = 26): readonly [string, string?] {
  if (text.length <= maxCharsPerLine) return [text];
  const bulletIdx = text.indexOf('·');
  if (bulletIdx > 0 && bulletIdx < text.length - 1) {
    const left = text.slice(0, bulletIdx).trim();
    const right = text.slice(bulletIdx + 1).trim();
    if (left.length <= maxCharsPerLine && right.length <= maxCharsPerLine) {
      return [left, right];
    }
  }
  const words = text.split(' ');
  let first = '';
  let second = '';
  for (const word of words) {
    if (!second && (first ? `${first} ${word}` : word).length <= maxCharsPerLine) {
      first = first ? `${first} ${word}` : word;
    } else {
      second = second ? `${second} ${word}` : word;
    }
  }
  return second ? [first, second] : [first];
}

interface CardRenderInput {
  readonly key: DrivewayStoneCardKey;
  readonly idPrefix: string;
  readonly locale: Locale;
  readonly title: string;
  readonly badge: string;
  readonly signal: 'positive' | 'negative';
  readonly detail: string;
  readonly ariaLabel: string;
  readonly quarterLabel: string;
  readonly inchBarLabel: string;
  readonly seed: number;
  readonly photo?: CalibratedMaterialPhoto;
}

function renderStoneScaleCard(input: CardRenderInput): StoneScaleCardResult {
  const {
    key,
    idPrefix,
    locale,
    title,
    badge,
    signal,
    detail,
    ariaLabel,
    quarterLabel,
    inchBarLabel,
    seed,
    photo,
  } = input;

  const w = STONE_SCALE_VIEWBOX_WIDTH;
  const h = STONE_SCALE_VIEWBOX_HEIGHT;
  const pxPerInch = STONE_SCALE_PX_PER_INCH;
  const cardId = `${idPrefix}-${key}`;
  const scrimGradId = `${cardId}-scrim`;
  const frameClipId = `${cardId}-frame`;
  const mode: 'photo' | 'vector' = photo ? 'photo' : 'vector';

  const backgroundLayer = photo
    ? [
        `<image href="${escapeSvgText(resolveImageUrl(photo.src, { width: 640 }))}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" data-material-photo="${key}"/>`,
      ].join('')
    : renderMaterialPatch(key, {
        idPrefix: `${cardId}-mat`,
        rect: { x: 0, y: 0, width: w, height: h },
        pxPerInch,
        seed,
      });

  // Same-SVG 1:1 scale bar (top-left) and 0.955" U.S. quarter (upper-right)
  const scaleBar = renderScaleBar({
    x: 12,
    y: 12,
    pxPerInch,
    inches: SCALE_BAR_IN,
    label: inchBarLabel,
    fontSize: STONE_SCALE_MIN_FONT_PX,
    darkBacking: true,
  });

  const quarter = renderUsQuarter({
    idPrefix: `${cardId}-q`,
    cx: 218,
    cy: 74,
    pxPerInch,
    label: quarterLabel,
    fontSize: STONE_SCALE_MIN_FONT_PX,
  });

  // Accessible dark bottom scrim with WCAG AA signal badge (white on signal-green 4.92:1, white on signal-red 5.26:1)
  const badgeBg = signal === 'positive' ? DIAGRAM_VARS.signalGreen : DIAGRAM_VARS.signalRed;
  const badgeFontSize = STONE_SCALE_MIN_FONT_PX;
  const badgeW = Math.min(w - 28, Math.max(roundCoord(badge.length * badgeFontSize * 0.56 + 22), 120));
  const badgeH = 26;
  const badgeX = 14;
  const badgeY = 196;

  const [detailLine1, detailLine2] = splitTwoLines(detail, 26);

  const scrimOverlay = [
    '<defs>',
    `<linearGradient id="${scrimGradId}" x1="0" y1="0" x2="0" y2="1">`,
    `<stop offset="0%" stop-color="${DIAGRAM_COLORS.ink}" stop-opacity="0"/>`,
    `<stop offset="28%" stop-color="${DIAGRAM_COLORS.ink}" stop-opacity="0.82"/>`,
    `<stop offset="100%" stop-color="${DIAGRAM_COLORS.ink}" stop-opacity="0.96"/>`,
    '</linearGradient>',
    '</defs>',
    '<g data-overlay="bottom-scrim">',
    `<rect x="0" y="156" width="${w}" height="${h - 156}" fill="url(#${scrimGradId})"/>`,
    // Signal pill badge
    `<rect x="${badgeX}" y="${badgeY}" width="${badgeW}" height="${badgeH}" rx="13" fill="${badgeBg}" data-signal-badge="${signal}"/>`,
    `<text x="${roundCoord(badgeX + badgeW / 2)}" y="${roundCoord(badgeY + 18)}" text-anchor="middle" font-family='${DIAGRAM_FONTS.display}' font-size="${badgeFontSize}" font-weight="700" fill="${DIAGRAM_VARS.white}">${escapeSvgText(badge)}</text>`,
    // Material title (white on dark ink scrim: 17.85:1)
    `<text x="14" y="250" font-family='${DIAGRAM_FONTS.display}' font-size="18.5" font-weight="800" fill="${DIAGRAM_VARS.white}">${escapeSvgText(title)}</text>`,
    // Plainspoken size + behavior lines (paper on dark ink scrim)
    `<text x="14" y="274" font-family='${DIAGRAM_FONTS.body}' font-size="${STONE_SCALE_MIN_FONT_PX}" font-weight="500" fill="${DIAGRAM_VARS.paper}">${escapeSvgText(detailLine1)}</text>`,
    detailLine2
      ? `<text x="14" y="296" font-family='${DIAGRAM_FONTS.body}' font-size="${STONE_SCALE_MIN_FONT_PX}" font-weight="500" fill="${DIAGRAM_VARS.paper}">${escapeSvgText(detailLine2)}</text>`
      : '',
    '</g>',
  ].join('');

  const spec = STONE_SPECS[key];
  const svg = [
    `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${escapeSvgText(ariaLabel)}" xmlns="http://www.w3.org/2000/svg" class="oa-diagram-svg" data-diagram="driveway-stone-scale" data-material="${key}" data-render-mode="${mode}" data-px-per-inch="${pxPerInch}" data-nominal-max-in="${spec.nominalMaxIn}" data-locale="${locale}">`,
    `<defs><clipPath id="${frameClipId}"><rect x="0" y="0" width="${w}" height="${h}" rx="10"/></clipPath></defs>`,
    `<g clip-path="url(#${frameClipId})">`,
    backgroundLayer,
    scaleBar,
    quarter,
    scrimOverlay,
    '</g>',
    `<rect x="0.75" y="0.75" width="${w - 1.5}" height="${h - 1.5}" rx="10" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.5" opacity="0.22"/>`,
    '</svg>',
  ].join('');

  return {
    key,
    id: cardId,
    title,
    badge,
    signal,
    detail,
    ariaLabel,
    mode,
    pxPerInch,
    svg,
    viewBoxWidth: w,
    viewBoxHeight: h,
  };
}

/**
 * Generates the 3-up driveway stone scale overlay card (#57 vs. Road Base vs. 3/8" Pea Gravel).
 * All three panels share the exact same pxPerInch, U.S. quarter (0.955"), and 1" scale bar.
 */
export function buildDrivewayStoneScaleDiagram(
  locale: Locale = 'en',
  options: { readonly idPrefix?: string; readonly photos?: CalibratedDrivewayPhotos } = {},
): DrivewayStoneScaleResult {
  const { idPrefix = 'oa-stone-scale', photos } = options;
  const copy = getDiagramLabels(locale).drivewayStoneScale;
  const hasAllPhotos = Boolean(photos?.['57'] && photos?.['road-base'] && photos?.['pea-gravel']);

  const cards: readonly [StoneScaleCardResult, StoneScaleCardResult, StoneScaleCardResult] = [
    renderStoneScaleCard({
      key: '57',
      idPrefix,
      locale,
      title: copy.cards.stone57.title,
      badge: copy.cards.stone57.badge,
      signal: 'positive',
      detail: copy.cards.stone57.detail,
      ariaLabel: copy.cards.stone57.ariaLabel,
      quarterLabel: copy.quarterLabel,
      inchBarLabel: copy.inchBarLabel,
      seed: 5701,
      photo: photos?.['57'],
    }),
    renderStoneScaleCard({
      key: 'road-base',
      idPrefix,
      locale,
      title: copy.cards.roadBase.title,
      badge: copy.cards.roadBase.badge,
      signal: 'positive',
      detail: copy.cards.roadBase.detail,
      ariaLabel: copy.cards.roadBase.ariaLabel,
      quarterLabel: copy.quarterLabel,
      inchBarLabel: copy.inchBarLabel,
      seed: 5702,
      photo: photos?.['road-base'],
    }),
    renderStoneScaleCard({
      key: 'pea-gravel',
      idPrefix,
      locale,
      title: copy.cards.peaGravel.title,
      badge: copy.cards.peaGravel.badge,
      signal: 'negative',
      detail: copy.cards.peaGravel.detail,
      ariaLabel: copy.cards.peaGravel.ariaLabel,
      quarterLabel: copy.quarterLabel,
      inchBarLabel: copy.inchBarLabel,
      seed: 5703,
      photo: photos?.['pea-gravel'],
    }),
  ];

  return {
    locale,
    title: copy.figureTitle,
    ariaLabel: copy.figureAriaLabel,
    caption: hasAllPhotos ? copy.captionPhoto : copy.captionVector,
    pxPerInch: STONE_SCALE_PX_PER_INCH,
    quarterDiameterIn: US_QUARTER_DIAMETER_IN,
    scaleBarIn: SCALE_BAR_IN,
    cards,
  };
}
