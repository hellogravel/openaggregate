/**
 * Parametric 1:1 Material Scale Overlay generator & AASHTO M 43 Stone Size Ladder.
 * Reusable across PDPs, glossary entries, comparison guides (#4 vs #57, #57 vs #67),
 * and full stone-number charts. Supports calibrated photography via resolveImageUrl()
 * with deterministic 1:1 vector stone beds as fallback.
 */

import type { Locale } from '../locale';
import { resolveImageUrl } from '../image';
import { getDiagramLabels } from '../i18n';
import { renderMaterialPatch } from '../primitives/materials';
import { renderScaleBar, renderUsQuarter } from '../primitives/scale-cues';
import { escapeSvgText, roundCoord } from '../scale';
import {
  SCALE_BAR_IN,
  STONE_SPECS,
  US_QUARTER_DIAMETER_IN,
  type CatalogScaleMaterialId,
  type CleanStoneGrade,
} from '../specs';
import { DIAGRAM_COLORS, DIAGRAM_FONTS, DIAGRAM_VARS } from '../tokens';
import {
  STONE_SCALE_MIN_FONT_PX,
  STONE_SCALE_PX_PER_INCH,
  STONE_SCALE_VIEWBOX_HEIGHT,
  STONE_SCALE_VIEWBOX_WIDTH,
  type CalibratedMaterialPhoto,
} from './driveway-stone-scale';

export type MaterialBadgeTone = 'positive' | 'negative' | 'info';

export interface MaterialScaleCardOptions {
  readonly idPrefix?: string;
  readonly badgeText?: string;
  readonly badgeTone?: MaterialBadgeTone;
  readonly detailText?: string;
  readonly photo?: CalibratedMaterialPhoto;
  readonly pxPerInch?: number;
  readonly seed?: number;
}

export interface MaterialScaleCardOutput {
  readonly material: CatalogScaleMaterialId;
  readonly id: string;
  readonly title: string;
  readonly badge: string;
  readonly badgeTone: MaterialBadgeTone;
  readonly detail: string;
  readonly ariaLabel: string;
  readonly mode: 'photo' | 'vector';
  readonly pxPerInch: number;
  readonly svg: string;
  readonly viewBoxWidth: number;
  readonly viewBoxHeight: number;
}

const MATERIAL_SEEDS: Readonly<Record<CatalogScaleMaterialId, number>> = {
  '4': 4001,
  '57': 5701,
  '67': 6701,
  '8': 8001,
  'road-base': 5702,
  'pea-gravel': 5703,
  'river-rock': 7001,
  'crushed-concrete': 7002,
  'decomposed-granite': 7003,
  'washed-sand': 7004,
  topsoil: 7005,
  mulch: 7006,
};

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

function badgeFillForTone(tone: MaterialBadgeTone): string {
  if (tone === 'positive') return DIAGRAM_VARS.signalGreen;
  if (tone === 'negative') return DIAGRAM_VARS.signalRed;
  return DIAGRAM_VARS.blue;
}

/**
 * Renders a single 1:1 physical-scale material overlay card for any catalog material.
 */
export function buildMaterialScaleCard(
  material: CatalogScaleMaterialId,
  locale: Locale = 'en',
  opts: MaterialScaleCardOptions = {},
): MaterialScaleCardOutput {
  const labels = getDiagramLabels(locale);
  const specCopy = labels.materialCards[material];
  const {
    idPrefix = 'oa-mat-card',
    badgeText = specCopy.defaultBadge,
    badgeTone = 'info',
    detailText = specCopy.detail,
    photo,
    pxPerInch = STONE_SCALE_PX_PER_INCH,
    seed = MATERIAL_SEEDS[material],
  } = opts;

  const w = STONE_SCALE_VIEWBOX_WIDTH;
  const h = STONE_SCALE_VIEWBOX_HEIGHT;
  const cardId = `${idPrefix}-${material}`;
  const scrimGradId = `${cardId}-scrim`;
  const frameClipId = `${cardId}-frame`;
  const mode: 'photo' | 'vector' = photo ? 'photo' : 'vector';

  const backgroundLayer = photo
    ? `<image href="${escapeSvgText(resolveImageUrl(photo.src, { width: 640 }))}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" data-material-photo="${material}"/>`
    : renderMaterialPatch(material, {
        idPrefix: `${cardId}-mat`,
        rect: { x: 0, y: 0, width: w, height: h },
        pxPerInch,
        seed,
      });

  const scaleBar = renderScaleBar({
    x: 12,
    y: 12,
    pxPerInch,
    inches: SCALE_BAR_IN,
    label: labels.drivewayStoneScale.inchBarLabel,
    fontSize: STONE_SCALE_MIN_FONT_PX,
    darkBacking: true,
  });

  const quarter = renderUsQuarter({
    idPrefix: `${cardId}-q`,
    cx: 218,
    cy: 74,
    pxPerInch,
    label: labels.drivewayStoneScale.quarterLabel,
    fontSize: STONE_SCALE_MIN_FONT_PX,
  });

  const badgeFontSize = STONE_SCALE_MIN_FONT_PX;
  const badgeW = Math.min(w - 28, Math.max(roundCoord(badgeText.length * badgeFontSize * 0.56 + 22), 116));
  const badgeH = 26;
  const badgeX = 14;
  const badgeY = 196;
  const [line1, line2] = splitTwoLines(detailText, 26);

  const ariaLabel = `${specCopy.title}. ${badgeText}. ${specCopy.ariaSummary}`;
  const nominalMax = material in STONE_SPECS
    ? STONE_SPECS[material as keyof typeof STONE_SPECS].nominalMaxIn
    : 0;

  const svg = [
    `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${escapeSvgText(ariaLabel)}" xmlns="http://www.w3.org/2000/svg" class="oa-diagram-svg" data-diagram="material-scale-card" data-material="${material}" data-render-mode="${mode}" data-px-per-inch="${pxPerInch}" data-nominal-max-in="${nominalMax}" data-locale="${locale}">`,
    `<defs><clipPath id="${frameClipId}"><rect x="0" y="0" width="${w}" height="${h}" rx="10"/></clipPath>`,
    `<linearGradient id="${scrimGradId}" x1="0" y1="0" x2="0" y2="1">`,
    `<stop offset="0%" stop-color="${DIAGRAM_COLORS.ink}" stop-opacity="0"/>`,
    `<stop offset="28%" stop-color="${DIAGRAM_COLORS.ink}" stop-opacity="0.82"/>`,
    `<stop offset="100%" stop-color="${DIAGRAM_COLORS.ink}" stop-opacity="0.96"/>`,
    '</linearGradient></defs>',
    `<g clip-path="url(#${frameClipId})">`,
    backgroundLayer,
    scaleBar,
    quarter,
    '<g data-overlay="bottom-scrim">',
    `<rect x="0" y="156" width="${w}" height="${h - 156}" fill="url(#${scrimGradId})"/>`,
    `<rect x="${badgeX}" y="${badgeY}" width="${badgeW}" height="${badgeH}" rx="13" fill="${badgeFillForTone(badgeTone)}" data-signal-badge="${badgeTone}"/>`,
    `<text x="${roundCoord(badgeX + badgeW / 2)}" y="${roundCoord(badgeY + 18)}" text-anchor="middle" font-family='${DIAGRAM_FONTS.display}' font-size="${badgeFontSize}" font-weight="700" fill="${DIAGRAM_VARS.white}">${escapeSvgText(badgeText)}</text>`,
    `<text x="14" y="250" font-family='${DIAGRAM_FONTS.display}' font-size="18.5" font-weight="800" fill="${DIAGRAM_VARS.white}">${escapeSvgText(specCopy.title)}</text>`,
    `<text x="14" y="274" font-family='${DIAGRAM_FONTS.body}' font-size="${STONE_SCALE_MIN_FONT_PX}" font-weight="500" fill="${DIAGRAM_VARS.paper}">${escapeSvgText(line1)}</text>`,
    line2
      ? `<text x="14" y="296" font-family='${DIAGRAM_FONTS.body}' font-size="${STONE_SCALE_MIN_FONT_PX}" font-weight="500" fill="${DIAGRAM_VARS.paper}">${escapeSvgText(line2)}</text>`
      : '',
    '</g>',
    '</g>',
    `<rect x="0.75" y="0.75" width="${w - 1.5}" height="${h - 1.5}" rx="10" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.5" opacity="0.22"/>`,
    '</svg>',
  ].join('');

  return {
    material,
    id: cardId,
    title: specCopy.title,
    badge: badgeText,
    badgeTone,
    detail: detailText,
    ariaLabel,
    mode,
    pxPerInch,
    svg,
    viewBoxWidth: w,
    viewBoxHeight: h,
  };
}

export interface StoneSizeLadderOptions {
  readonly idPrefix?: string;
  readonly grades?: readonly CleanStoneGrade[];
  readonly photos?: Partial<Record<CleanStoneGrade, CalibratedMaterialPhoto>>;
}

export interface StoneSizeLadderResult {
  readonly locale: Locale;
  readonly title: string;
  readonly ariaLabel: string;
  readonly caption: string;
  readonly columns: 2 | 3;
  readonly pxPerInch: number;
  readonly quarterDiameterIn: number;
  readonly scaleBarIn: number;
  readonly cards: readonly MaterialScaleCardOutput[];
}

const DEFAULT_LADDER_GRADES: readonly CleanStoneGrade[] = ['4', '57', '67', '8'];

/**
 * Generates the AASHTO M 43 clean-stone size ladder (#4 -> #57 -> #67 -> #8)
 * or any comparison subset (e.g. #4 vs #57, #57 vs #67) at identical 1:1 scale.
 */
export function buildStoneSizeLadderDiagram(
  locale: Locale = 'en',
  opts: StoneSizeLadderOptions = {},
): StoneSizeLadderResult {
  const { idPrefix = 'oa-stone-ladder', grades = DEFAULT_LADDER_GRADES, photos } = opts;
  const copy = getDiagramLabels(locale).stoneSizeLadder;
  const hasAllPhotos = grades.every((g) => Boolean(photos?.[g]));

  const cards = grades.map((grade) =>
    buildMaterialScaleCard(grade, locale, {
      idPrefix,
      badgeText: copy.badges[grade],
      badgeTone: 'info',
      photo: photos?.[grade],
    }),
  );

  const isDefaultFour = grades.length === 4 && grades.join(',') === '4,57,67,8';
  const title = isDefaultFour
    ? copy.figureTitle
    : `${copy.compareTitlePrefix}: ${grades.map((g) => `#${g}`).join(' vs. ')}`;

  return {
    locale,
    title,
    ariaLabel: copy.figureAriaLabel,
    caption: hasAllPhotos ? copy.captionPhoto : copy.captionVector,
    columns: grades.length === 3 ? 3 : 2,
    pxPerInch: STONE_SCALE_PX_PER_INCH,
    quarterDiameterIn: US_QUARTER_DIAMETER_IN,
    scaleBarIn: SCALE_BAR_IN,
    cards,
  };
}
