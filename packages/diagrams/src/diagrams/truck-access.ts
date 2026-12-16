/**
 * Production Diagram: Dump Truck Access & Safe Drop-Spot Guide
 * Grounded verbatim in src/components/delivery/logistics.ts ("truck-access" & "order-sizes"):
 * Drop-off only in one pile, driver makes final safety call, overhead wires & low branches
 * when bed tips up, clear gate & turn, firm ground vs. curb/end-of-driveway drop for old/cracked
 * concrete, and 2 materials = 2 separate deliveries & 2 piles.
 */

import type { Locale } from '../locale';
import { getDiagramLabels } from '../i18n';
import { renderDumpTruckEnvelope } from '../primitives/silhouettes';
import { escapeSvgText, roundCoord } from '../scale';
import { TRUCK_ACCESS_SPECS } from '../specs';
import { DIAGRAM_FONTS, DIAGRAM_VARS, MINERAL_SHADES } from '../tokens';
import type { RenderedDiagramPanel } from './driveway-cross-section';

export const TRUCK_ACCESS_VIEWBOX_WIDTH = 380;
export const TRUCK_ACCESS_VIEWBOX_HEIGHT = 296;
const TRUCK_FONT = 15.5;

export interface TruckAccessDiagramResult {
  readonly locale: Locale;
  readonly title: string;
  readonly ariaLabel: string;
  readonly caption: string;
  readonly specs: typeof TRUCK_ACCESS_SPECS;
  readonly panels: readonly [RenderedDiagramPanel, RenderedDiagramPanel];
}

function renderClearancePanel(locale: Locale, idPrefix: string): RenderedDiagramPanel {
  const copy = getDiagramLabels(locale).truckAccess.clearancePanel;
  const w = TRUCK_ACCESS_VIEWBOX_WIDTH;
  const h = TRUCK_ACCESS_VIEWBOX_HEIGHT;

  // Reuse dump truck + dashed clearance envelope silhouette scaled generously
  const truckSvg = renderDumpTruckEnvelope({ x: 34, y: 108, scale: 1.38 });

  const tag = (x: number, y: number, text: string, bg: string, fg: string, border: string): string => {
    const pw = Math.min(w - x - 10, Math.max(roundCoord(text.length * TRUCK_FONT * 0.56 + 18), 96));
    return [
      `<rect x="${x}" y="${y}" width="${pw}" height="26" rx="6" fill="${bg}" stroke="${border}" stroke-width="1.5"/>`,
      `<text x="${roundCoord(x + pw / 2)}" y="${roundCoord(y + 18)}" text-anchor="middle" font-family='${DIAGRAM_FONTS.body}' font-size="${TRUCK_FONT}" font-weight="600" fill="${fg}">${escapeSvgText(text)}</text>`,
    ].join('');
  };

  const svg = [
    `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${escapeSvgText(copy.ariaLabel)}" xmlns="http://www.w3.org/2000/svg" class="oa-diagram-svg" data-diagram="truck-access-clearance" data-locale="${locale}">`,
    `<rect x="0" y="0" width="${w}" height="${h}" fill="${DIAGRAM_VARS.paper}"/>`,
    `<rect x="0" y="0" width="${w}" height="184" fill="${DIAGRAM_VARS.white}" opacity="0.6"/>`,
    // Overhead utility wire sweeping across upper left (visual hazard cue)
    `<line x1="16" y1="20" x2="16" y2="246" stroke="${DIAGRAM_VARS.inkSoft}" stroke-width="4" stroke-linecap="round"/>`,
    `<line x1="6" y1="30" x2="26" y2="30" stroke="${DIAGRAM_VARS.inkSoft}" stroke-width="3"/>`,
    `<path d="M16,30 Q120,66 250,42" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.8" stroke-dasharray="4 3"/>`,
    // Low overhanging tree branch silhouette on right (muted dry earth-olive, not bright green)
    `<path d="M366,248 L366,70" stroke="${MINERAL_SHADES.soilSide}" stroke-width="8" stroke-linecap="round"/>`,
    `<path d="M366,94 Q324,84 282,102" fill="none" stroke="${MINERAL_SHADES.soilSide}" stroke-width="4" stroke-linecap="round"/>`,
    `<ellipse cx="304" cy="84" rx="34" ry="18" fill="${MINERAL_SHADES.vergeTop}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.5"/>`,
    `<ellipse cx="342" cy="76" rx="28" ry="18" fill="${MINERAL_SHADES.vergeEdge}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.5"/>`,
    // Firm paved/gravel drive strip under wheels
    `<rect x="14" y="244" width="352" height="16" rx="3" fill="${MINERAL_SHADES.concreteFront}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.5"/>`,
    truckSvg,
    // Clear callout pills for real delivery hazards
    tag(32, 14, copy.wiresLabel, DIAGRAM_VARS.signalRed, DIAGRAM_VARS.white, DIAGRAM_VARS.signalRed),
    tag(212, 14, copy.branchesLabel, DIAGRAM_VARS.signalRed, DIAGRAM_VARS.white, DIAGRAM_VARS.signalRed),
    tag(160, 74, copy.bedUpCallout, DIAGRAM_VARS.ink, DIAGRAM_VARS.accent, DIAGRAM_VARS.ink),
    tag(18, 264, copy.gateLabel, DIAGRAM_VARS.white, DIAGRAM_VARS.ink, DIAGRAM_VARS.ink),
    tag(226, 264, copy.firmGroundLabel, DIAGRAM_VARS.white, DIAGRAM_VARS.ink, DIAGRAM_VARS.ink),
    '</svg>',
  ].join('');

  return {
    id: `${idPrefix}-clearance`,
    eyebrow: copy.eyebrow,
    heading: copy.heading,
    footerNote: copy.footerNote,
    ariaLabel: copy.ariaLabel,
    svg,
    viewBoxWidth: w,
    viewBoxHeight: h,
  };
}

function renderDropSpotPanel(locale: Locale, idPrefix: string): RenderedDiagramPanel {
  const copy = getDiagramLabels(locale).truckAccess.dropPanel;
  const w = TRUCK_ACCESS_VIEWBOX_WIDTH;
  const h = TRUCK_ACCESS_VIEWBOX_HEIGHT;

  const badge = (cardCenterX: number, y: number, text: string, bg: string): string => {
    const pw = Math.min(158, Math.max(roundCoord(text.length * TRUCK_FONT * 0.52 + 16), 116));
    const bx = roundCoord(cardCenterX - pw / 2);
    return [
      `<rect x="${bx}" y="${y}" width="${pw}" height="26" rx="13" fill="${bg}"/>`,
      `<text x="${cardCenterX}" y="${roundCoord(y + 18)}" text-anchor="middle" font-family='${DIAGRAM_FONTS.display}' font-size="${TRUCK_FONT}" font-weight="700" fill="${DIAGRAM_VARS.white}">${escapeSvgText(text)}</text>`,
    ].join('');
  };

  const svg = [
    `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${escapeSvgText(copy.ariaLabel)}" xmlns="http://www.w3.org/2000/svg" class="oa-diagram-svg" data-diagram="truck-access-drop-spots" data-locale="${locale}">`,
    `<rect x="0" y="0" width="${w}" height="${h}" fill="${DIAGRAM_VARS.paper}"/>`,
    // Left half: Good drop spot on firm driveway
    `<rect x="14" y="14" width="170" height="232" rx="10" fill="${DIAGRAM_VARS.white}" stroke="${DIAGRAM_VARS.rule}" stroke-width="1.5"/>`,
    badge(99, 24, copy.goodBadge, DIAGRAM_VARS.signalGreen),
    // Top-down schematic of house + firm driveway + orange-ringed gravel dump pile
    `<rect x="28" y="64" width="142" height="32" rx="3" fill="${MINERAL_SHADES.sidingLight}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.6"/>`,
    `<rect x="52" y="96" width="94" height="96" fill="${MINERAL_SHADES.concreteTop}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.6"/>`,
    // Gravel dump pile sitting cleanly on the firm drive
    `<ellipse cx="99" cy="144" rx="28" ry="20" fill="${MINERAL_SHADES.stoneMid}" stroke="${DIAGRAM_VARS.accent}" stroke-width="2.5"/>`,
    `<ellipse cx="97" cy="141" rx="16" ry="10" fill="${MINERAL_SHADES.stoneLight}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1"/>`,
    `<line x1="26" y1="192" x2="172" y2="192" stroke="${DIAGRAM_VARS.ink}" stroke-width="2"/>`,
    `<text x="99" y="232" text-anchor="middle" font-family='${DIAGRAM_FONTS.body}' font-size="${TRUCK_FONT}" font-weight="600" fill="${DIAGRAM_VARS.ink}">${escapeSvgText(copy.goodSpot)}</text>`,

    // Right half: Old or cracked driveway -> drop at curb/end
    `<rect x="196" y="14" width="170" height="232" rx="10" fill="${DIAGRAM_VARS.white}" stroke="${DIAGRAM_VARS.rule}" stroke-width="1.5"/>`,
    badge(281, 24, copy.cautionBadge, DIAGRAM_VARS.signalRed),
    `<rect x="210" y="64" width="142" height="32" rx="3" fill="${MINERAL_SHADES.sidingLight}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.6"/>`,
    `<rect x="234" y="96" width="94" height="86" fill="${MINERAL_SHADES.concreteFront}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.6"/>`,
    // Cracks on old concrete driveway
    `<path d="M248,112 L266,126 L260,144 L278,154 M308,118 L294,138 L302,160" fill="none" stroke="${DIAGRAM_VARS.signalRed}" stroke-width="1.8" stroke-linecap="round"/>`,
    // Safe dump pile placed at end of driveway / curb edge
    `<line x1="208" y1="182" x2="354" y2="182" stroke="${DIAGRAM_VARS.ink}" stroke-width="2"/>`,
    `<ellipse cx="281" cy="186" rx="28" ry="18" fill="${MINERAL_SHADES.stoneMid}" stroke="${DIAGRAM_VARS.accent}" stroke-width="2.5"/>`,
    `<ellipse cx="279" cy="183" rx="15" ry="9" fill="${MINERAL_SHADES.stoneLight}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1"/>`,
    `<text x="281" y="232" text-anchor="middle" font-family='${DIAGRAM_FONTS.body}' font-size="${TRUCK_FONT}" font-weight="600" fill="${DIAGRAM_VARS.ink}">${escapeSvgText(copy.curbSpot)}</text>`,

    // Bottom full-width rule pill: 2 materials = 2 trucks & 2 piles
    `<rect x="14" y="256" width="352" height="30" rx="8" fill="${DIAGRAM_VARS.ink}"/>`,
    `<text x="190" y="276" text-anchor="middle" font-family='${DIAGRAM_FONTS.mono}' font-size="${TRUCK_FONT}" font-weight="600" fill="${DIAGRAM_VARS.accent}">${escapeSvgText(copy.twoPilesNote)}</text>`,
    '</svg>',
  ].join('');

  return {
    id: `${idPrefix}-drop`,
    eyebrow: copy.eyebrow,
    heading: copy.heading,
    footerNote: copy.footerNote,
    ariaLabel: copy.ariaLabel,
    svg,
    viewBoxWidth: w,
    viewBoxHeight: h,
  };
}

export function buildTruckAccessDiagram(
  locale: Locale = 'en',
  idPrefix = 'oa-truck-access',
): TruckAccessDiagramResult {
  const copy = getDiagramLabels(locale).truckAccess;
  return {
    locale,
    title: copy.figureTitle,
    ariaLabel: copy.figureAriaLabel,
    caption: copy.caption,
    specs: TRUCK_ACCESS_SPECS,
    panels: [
      renderClearancePanel(locale, idPrefix),
      renderDropSpotPanel(locale, idPrefix),
    ],
  };
}
