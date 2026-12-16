/**
 * Cross-sections drawn from one public guide each: dry well, septic absorption trench, driveway
 * culvert, construction entrance, livestock heavy-use pad and stone-lined ditch.
 *
 * Each drawing is a 400 x 300 panel: the section on the left, a rail of callouts on the right
 * and one wide pill underneath. Numbers live in the labels (i18n-guides.ts) and in the matching
 * block of specs.ts, which names the guide. The drawings are not to scale.
 */

import type { Locale } from '../locale';
import { getDiagramLabels } from '../i18n';
import { GUIDE_SECTION_IDS, type GuideSectionId, type GuideSectionLabels } from '../i18n-guides';
import { renderMaterialPatch, type Rect2D } from '../primitives/materials';
import { renderPickupTruck } from '../primitives/silhouettes';
import { escapeSvgText, roundCoord, type Point2D } from '../scale';
import {
  CONSTRUCTION_ENTRANCE_SPECS,
  DRIVEWAY_CULVERT_SPECS,
  DRY_WELL_SPECS,
  LIVESTOCK_PAD_SPECS,
  SEPTIC_TRENCH_SPECS,
  STONE_LINED_DITCH_SPECS,
  type MaterialTextureId,
} from '../specs';
import { DIAGRAM_FONTS, DIAGRAM_VARS, MINERAL_SHADES } from '../tokens';
import type { RenderedDiagramPanel } from './driveway-cross-section';

export const GUIDE_SECTION_VIEWBOX_WIDTH = 400;
export const GUIDE_SECTION_VIEWBOX_HEIGHT = 300;
/** 16 px in a 400 px viewBox stays at or above 12 px on a 303 px phone panel. */
export const GUIDE_SECTION_FONT = 16;
/** Callout lines longer than this do not fit the rail. A test holds both languages to it. */
export const GUIDE_SECTION_MAX_CALLOUT_CHARS = 21;

const W = GUIDE_SECTION_VIEWBOX_WIDTH;
const H = GUIDE_SECTION_VIEWBOX_HEIGHT;
const FONT = GUIDE_SECTION_FONT;
/** Drawing column and callout rail. */
const LEFT = 12;
const RIGHT = 196;
const RAIL = 204;
const INK = DIAGRAM_VARS.ink;

export const GUIDE_SECTION_SPECS = {
  'dry-well': DRY_WELL_SPECS,
  'septic-trench': SEPTIC_TRENCH_SPECS,
  'driveway-culvert': DRIVEWAY_CULVERT_SPECS,
  'construction-entrance': CONSTRUCTION_ENTRANCE_SPECS,
  'livestock-pad': LIVESTOCK_PAD_SPECS,
  'stone-lined-ditch': STONE_LINED_DITCH_SPECS,
} as const;

export interface GuideSectionDiagramResult {
  readonly id: GuideSectionId;
  readonly locale: Locale;
  readonly title: string;
  readonly ariaLabel: string;
  readonly caption: string;
  readonly specs: (typeof GUIDE_SECTION_SPECS)[GuideSectionId];
  readonly panel: RenderedDiagramPanel;
}

// ---------------------------------------------------------------------------------------------
// Shared parts

const pts = (points: readonly Point2D[]): string => points.map((p) => `${roundCoord(p.x)},${roundCoord(p.y)}`).join(' ');
const P = (x: number, y: number): Point2D => ({ x, y });

/** A material texture clipped to a polygon instead of its bounding rectangle. */
function patchIn(material: MaterialTextureId, id: string, shape: readonly Point2D[], pxPerInch: number, seed: number): string {
  const xs = shape.map((p) => p.x);
  const ys = shape.map((p) => p.y);
  const rect: Rect2D = {
    x: Math.floor(Math.min(...xs)),
    y: Math.floor(Math.min(...ys)),
    width: Math.ceil(Math.max(...xs) - Math.min(...xs)) + 1,
    height: Math.ceil(Math.max(...ys) - Math.min(...ys)) + 1,
  };
  return [
    `<defs><clipPath id="${id}-shape"><polygon points="${pts(shape)}"/></clipPath></defs>`,
    `<g clip-path="url(#${id}-shape)">${renderMaterialPatch(material, { idPrefix: id, rect, pxPerInch, seed })}</g>`,
  ].join('');
}

const box = (x: number, y: number, w: number, h: number): Point2D[] => [P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)];

const outline = (shape: readonly Point2D[], width = 1.6): string =>
  `<polygon points="${pts(shape)}" fill="none" stroke="${INK}" stroke-width="${width}" stroke-linejoin="round"/>`;

/** Grass strip with a few blades along a level ground line. */
function turf(x1: number, x2: number, y: number): string {
  const blades: string[] = [];
  for (let gx = x1 + 8; gx < x2 - 4; gx += 19) {
    blades.push(`<path d="M${gx},${y} L${gx - 2},${y - 7} M${gx},${y} L${gx + 2.5},${y - 6}" stroke="${MINERAL_SHADES.vergeEdge}" stroke-width="1.4" stroke-linecap="round"/>`);
  }
  return `<rect x="${x1}" y="${y - 3}" width="${x2 - x1}" height="6" fill="${MINERAL_SHADES.vergeTop}" stroke="${INK}" stroke-width="1.2"/>${blades.join('')}`;
}

/** Geotextile drawn as a blue band with a light dashed centerline. */
function fabricLine(x1: number, y1: number, x2: number, y2: number): string {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${DIAGRAM_VARS.blue}" stroke-width="4.5" stroke-linecap="round"/>`
    + `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${DIAGRAM_VARS.blueLight}" stroke-width="1.5" stroke-dasharray="6 4"/>`;
}

/** Pipe seen end-on: blue wall, dark bore, a little water in the bottom. */
function pipeEnd(cx: number, cy: number, r: number, holes: 'none' | 'lower' = 'none'): string {
  const bore = r - Math.max(4, r * 0.22);
  const dx = roundCoord(r * 0.87);
  const dy = roundCoord(r * 0.5);
  return [
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${DIAGRAM_VARS.blue}" stroke="${INK}" stroke-width="2"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${roundCoord(bore)}" fill="${INK}"/>`,
    `<path d="M${roundCoord(cx - bore * 0.8)},${roundCoord(cy + bore * 0.6)} A${roundCoord(bore)},${roundCoord(bore)} 0 0,0 ${roundCoord(cx + bore * 0.8)},${roundCoord(cy + bore * 0.6)} Z" fill="${DIAGRAM_VARS.blueLight}" opacity="0.7"/>`,
    holes === 'lower'
      ? `<circle cx="${roundCoord(cx - dx)}" cy="${roundCoord(cy + dy)}" r="2.2" fill="${DIAGRAM_VARS.accent}"/><circle cx="${roundCoord(cx + dx)}" cy="${roundCoord(cy + dy)}" r="2.2" fill="${DIAGRAM_VARS.accent}"/>`
      : '',
  ].join('');
}

/** Accent dimension bracket: a spine with a tick at each end. */
function bracketV(x: number, y1: number, y2: number): string {
  const a = DIAGRAM_VARS.accent;
  return `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${a}" stroke-width="2.4" stroke-linecap="round"/>`
    + `<line x1="${x - 5}" y1="${y1}" x2="${x + 5}" y2="${y1}" stroke="${a}" stroke-width="2.2" stroke-linecap="round"/>`
    + `<line x1="${x - 5}" y1="${y2}" x2="${x + 5}" y2="${y2}" stroke="${a}" stroke-width="2.2" stroke-linecap="round"/>`;
}

/** Accent arrow along a straight line, head at the second point. */
function arrow(x1: number, y1: number, x2: number, y2: number): string {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const bx = x2 - ux * 8;
  const by = y2 - uy * 8;
  const head = [P(x2, y2), P(bx - uy * 4.5, by + ux * 4.5), P(bx + uy * 4.5, by - ux * 4.5)];
  return `<line x1="${x1}" y1="${y1}" x2="${roundCoord(bx)}" y2="${roundCoord(by)}" stroke="${DIAGRAM_VARS.accent}" stroke-width="2.6" stroke-linecap="round"/>`
    + `<polygon points="${pts(head)}" fill="${DIAGRAM_VARS.accent}"/>`;
}

interface Callout {
  /** Point on the drawing the leader starts from. */
  readonly from: readonly [number, number];
  /** Baseline row on the rail. */
  readonly y: number;
  readonly text: string;
  readonly sub?: string;
  readonly dot?: string;
}

function callout(c: Callout): string {
  const [x1, y1] = c.from;
  return [
    '<g data-callout="layer-leader">',
    `<polyline points="${x1},${y1} ${RAIL - 8},${c.y} ${RAIL},${c.y}" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`,
    `<circle cx="${x1}" cy="${y1}" r="3" fill="${c.dot ?? INK}" stroke="${DIAGRAM_VARS.white}" stroke-width="1"/>`,
    `<text x="${RAIL + 5}" y="${c.y + 5}" font-family='${DIAGRAM_FONTS.body}' font-size="${FONT}" font-weight="600" fill="${INK}">${escapeSvgText(c.text)}</text>`,
    c.sub
      ? `<text x="${RAIL + 5}" y="${c.y + 24}" font-family='${DIAGRAM_FONTS.body}' font-size="${FONT}" font-weight="500" fill="${DIAGRAM_VARS.inkSoft}">${escapeSvgText(c.sub)}</text>`
      : '',
    '</g>',
  ].join('');
}

/** Wide ink pill under the drawing. Its width follows the text; nothing else does. */
function bottomPill(text: string): string {
  const pw = Math.min(W - 24, Math.max(roundCoord(text.length * FONT * 0.61 + 28), 180));
  return `<rect x="${roundCoord((W - pw) / 2)}" y="270" width="${pw}" height="24" rx="12" fill="${INK}"/>`
    + `<text x="${W / 2}" y="287" text-anchor="middle" font-family='${DIAGRAM_FONTS.mono}' font-size="${FONT}" font-weight="600" fill="${DIAGRAM_VARS.paper}">${escapeSvgText(text)}</text>`;
}

function frame(id: GuideSectionId, locale: Locale, aria: string, skyHeight: number, body: readonly string[]): string {
  return [
    `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeSvgText(aria)}" xmlns="http://www.w3.org/2000/svg" class="oa-diagram-svg" data-diagram="${id}" data-locale="${locale}">`,
    `<rect x="0" y="0" width="${W}" height="${H}" fill="${DIAGRAM_VARS.paper}"/>`,
    `<rect x="0" y="0" width="${W}" height="${skyHeight}" fill="${DIAGRAM_VARS.white}" opacity="0.6"/>`,
    ...body,
    '</svg>',
  ].join('');
}

/** Moves each vertex of an open polyline along its averaged left-hand normal. */
function offsetPolyline(line: readonly Point2D[], distance: number): Point2D[] {
  const normal = (a: Point2D, b: Point2D): Point2D => {
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return P((b.y - a.y) / len, -(b.x - a.x) / len);
  };
  return line.map((p, i) => {
    const n1 = i > 0 ? normal(line[i - 1], p) : normal(p, line[i + 1]);
    const n2 = i < line.length - 1 ? normal(p, line[i + 1]) : n1;
    const nx = n1.x + n2.x;
    const ny = n1.y + n2.y;
    const len = Math.hypot(nx, ny) || 1;
    // Keep the band the same thickness through a corner.
    const k = distance / Math.max(0.5, (nx / len) * n1.x + (ny / len) * n1.y);
    return P(p.x + (nx / len) * k, p.y + (ny / len) * k);
  });
}

type Draw = (c: GuideSectionLabels['callouts'], id: string) => { readonly sky: number; readonly body: string[] };

// ---------------------------------------------------------------------------------------------
// Dry well (NHDES Soak Up the Rain)

const drawDryWell: Draw = (c, id) => {
  const ground = 78;
  const pitX = 58;
  const pitW = 108;
  const pitBottom = 246; // 168 px for 3 ft
  const stoneTop = 108; // 6 in of planting soil
  const cx = pitX + pitW / 2;
  return {
    sky: ground,
    body: [
      renderMaterialPatch('subgrade-soil', { idPrefix: `${id}-soil`, rect: { x: LEFT, y: ground, width: RIGHT - LEFT, height: 184 }, pxPerInch: 22, seed: 4101 }),
      // House wall and downspout
      `<rect x="${LEFT}" y="18" width="9" height="${ground - 18}" fill="${MINERAL_SHADES.sidingLight}" stroke="${INK}" stroke-width="1.4"/>`,
      `<rect x="22" y="26" width="9" height="92" fill="${DIAGRAM_VARS.vehicle}" stroke="${INK}" stroke-width="1.4"/>`,
      turf(31, RIGHT, ground),
      // Planting soil over the well
      renderMaterialPatch('topsoil', { idPrefix: `${id}-top`, rect: { x: pitX, y: ground + 3, width: pitW, height: stoneTop - ground - 3 }, pxPerInch: 22, seed: 4102 }),
      renderMaterialPatch('57', { idPrefix: `${id}-stone`, rect: { x: pitX, y: stoneTop, width: pitW, height: pitBottom - stoneTop }, pxPerInch: 13, seed: 4103 }),
      `<polyline points="${pitX},${ground + 3} ${pitX},${pitBottom} ${pitX + pitW},${pitBottom} ${pitX + pitW},${ground + 3}" fill="none" stroke="${INK}" stroke-width="1.6"/>`,
      // Fabric on the sides and folded over the top of the stone; none on the bottom
      fabricLine(pitX, stoneTop, pitX, pitBottom - 3),
      fabricLine(pitX + pitW, stoneTop, pitX + pitW, pitBottom - 3),
      fabricLine(pitX, stoneTop, pitX + pitW, stoneTop),
      // Buried pipe pitched from the downspout to the middle of the well
      `<polygon points="22,112 ${cx},118 ${cx},130 22,124" fill="${DIAGRAM_VARS.blue}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`,
      arrow(cx + 4, 134, cx + 4, 164),
      arrow(84, pitBottom + 4, 84, pitBottom + 22),
      arrow(cx, pitBottom + 4, cx, pitBottom + 22),
      arrow(140, pitBottom + 4, 140, pitBottom + 22),
      bracketV(180, ground + 3, stoneTop),
      callout({ from: [31, 52], y: 40, text: c.inlet }),
      callout({ from: [183, 94], y: 84, text: c.soil, dot: DIAGRAM_VARS.accent }),
      callout({ from: [pitX + pitW, 142], y: 128, text: c.fabric, dot: DIAGRAM_VARS.blue }),
      callout({ from: [146, 190], y: 172, text: c.stone, sub: c.stoneSub, dot: DIAGRAM_VARS.accent }),
      callout({ from: [143, pitBottom + 14], y: 240, text: c.soak, dot: DIAGRAM_VARS.accent }),
    ],
  };
};

// ---------------------------------------------------------------------------------------------
// Septic absorption trench, gravel system (Iowa Administrative Code 567-69.9)

const drawSepticTrench: Draw = (c, id) => {
  const ground = 54;
  const x = 52;
  const w = 108;
  const bottom = 200;
  const gravelTop = 132;
  const pipeY = 150;
  const pipeR = 13;
  const cx = x + w / 2;
  const water = 250;
  return {
    sky: ground,
    body: [
      renderMaterialPatch('subgrade-soil', { idPrefix: `${id}-soil`, rect: { x: LEFT, y: ground, width: RIGHT - LEFT, height: 208 }, pxPerInch: 22, seed: 4201 }),
      turf(LEFT, RIGHT, ground),
      // Soil backfill over the gravel
      `<rect x="${x}" y="${ground + 3}" width="${w}" height="${gravelTop - ground - 3}" fill="${MINERAL_SHADES.soilTop}"/>`,
      renderMaterialPatch('river-rock', { idPrefix: `${id}-gravel`, rect: { x, y: gravelTop, width: w, height: bottom - gravelTop }, pxPerInch: 9, seed: 4202 }),
      `<polyline points="${x},${ground + 3} ${x},${bottom} ${x + w},${bottom} ${x + w},${ground + 3}" fill="none" stroke="${INK}" stroke-width="1.6"/>`,
      fabricLine(x + 2, gravelTop, x + w - 2, gravelTop),
      pipeEnd(cx, pipeY, pipeR, 'lower'),
      // Groundwater or rock below
      `<path d="M${LEFT},${water} q11,-5 22,0 t22,0 t22,0 t22,0 t22,0 t22,0 t22,0 t22,0 l8,0" fill="none" stroke="${DIAGRAM_VARS.blue}" stroke-width="2.2" stroke-dasharray="7 4"/>`,
      bracketV(cx, bottom + 6, water - 6),
      bracketV(172, ground + 3, pipeY - pipeR),
      bracketV(172, pipeY + pipeR, bottom),
      callout({ from: [175, 96], y: 36, text: c.soil, dot: DIAGRAM_VARS.accent }),
      callout({ from: [x + w - 4, gravelTop], y: 76, text: c.barrier, dot: DIAGRAM_VARS.blue }),
      callout({ from: [cx + pipeR - 2, pipeY - 4], y: 114, text: c.pipe, dot: DIAGRAM_VARS.blue }),
      callout({ from: [146, 172], y: 152, text: c.gravel, sub: c.gravelSub, dot: DIAGRAM_VARS.accent }),
      callout({ from: [175, 184], y: 208, text: c.under, dot: DIAGRAM_VARS.accent }),
      callout({ from: [cx + 3, 228], y: 244, text: c.separation, dot: DIAGRAM_VARS.accent }),
    ],
  };
};

// ---------------------------------------------------------------------------------------------
// Driveway culvert (Stark County Engineer, Ohio)

const drawDrivewayCulvert: Draw = (c, id) => {
  const surface = 92; // 4.5 px per inch below this line
  const pipeR = 27;
  const pipeY = surface + 54 + pipeR;
  const bedTop = pipeY + pipeR;
  const bottom = bedTop + 27;
  const cx = 104;
  const stone = [P(28, surface), P(180, surface), P(160, bottom), P(48, bottom)];
  return {
    sky: surface,
    body: [
      renderMaterialPatch('subgrade-soil', { idPrefix: `${id}-soil`, rect: { x: LEFT, y: surface, width: RIGHT - LEFT, height: 262 - surface }, pxPerInch: 22, seed: 4301 }),
      patchIn('57', `${id}-stone`, stone, 11, 4302),
      outline(stone),
      pipeEnd(cx, pipeY, pipeR),
      // Driveway running surface
      `<rect x="${LEFT}" y="${surface - 4}" width="${RIGHT - LEFT}" height="8" fill="${MINERAL_SHADES.finesFront}" stroke="${INK}" stroke-width="1.4"/>`,
      bracketV(188, surface + 4, pipeY - pipeR),
      bracketV(188, bedTop, bottom),
      callout({ from: [130, surface], y: 52, text: c.surface }),
      callout({ from: [191, 124], y: 104, text: c.cover, dot: DIAGRAM_VARS.accent }),
      callout({ from: [cx + pipeR - 3, pipeY - 6], y: 150, text: c.pipe, dot: DIAGRAM_VARS.blue }),
      callout({ from: [156, pipeY + 10], y: 196, text: c.stone, dot: DIAGRAM_VARS.accent }),
      callout({ from: [191, bedTop + 14], y: 240, text: c.bedding, dot: DIAGRAM_VARS.accent }),
    ],
  };
};

// ---------------------------------------------------------------------------------------------
// Construction entrance (Ohio EPA Rainwater and Land Development, Chapter 5.2)

const drawConstructionEntrance: Draw = (c, id) => {
  const road = 152;
  const padX = 58;
  const stoneTop = 144;
  const stoneBottom = 182;
  const stone = [P(padX, road), P(padX + 10, stoneTop), P(RIGHT, stoneTop), P(RIGHT, stoneBottom), P(padX, stoneBottom)];
  return {
    sky: stoneTop,
    body: [
      renderMaterialPatch('subgrade-soil', { idPrefix: `${id}-soil`, rect: { x: LEFT, y: road + 8, width: RIGHT - LEFT, height: 262 - road - 8 }, pxPerInch: 22, seed: 4401 }),
      // Paved road and its base
      `<rect x="${LEFT}" y="${road + 12}" width="${padX - LEFT}" height="18" fill="${MINERAL_SHADES.finesFront}" stroke="${INK}" stroke-width="1.2"/>`,
      `<rect x="${LEFT}" y="${road}" width="${padX - LEFT}" height="12" fill="${MINERAL_SHADES.stoneDeep}" stroke="${INK}" stroke-width="1.4"/>`,
      patchIn('4', `${id}-stone`, stone, 8, 4402),
      outline(stone),
      fabricLine(padX + 2, stoneBottom + 2, RIGHT - 2, stoneBottom + 2),
      // Pickup heading for the road
      `<g transform="translate(182 0) scale(-1 1)">${renderPickupTruck({ x: 0, y: roundCoord(stoneTop - 86.5 * 0.62), scale: 0.62 })}</g>`,
      `<text x="${LEFT + 2}" y="${road - 10}" font-family='${DIAGRAM_FONTS.body}' font-size="${FONT}" font-weight="600" fill="${INK}">${escapeSvgText(c.road)}</text>`,
      bracketV(188, stoneTop, stoneBottom),
      callout({ from: [191, 158], y: 116, text: c.thick, sub: c.thickSub, dot: DIAGRAM_VARS.accent }),
      callout({ from: [160, 168], y: 168, text: c.stone, sub: c.stoneSub, dot: DIAGRAM_VARS.accent }),
      callout({ from: [140, stoneBottom + 2], y: 216, text: c.fabric, dot: DIAGRAM_VARS.blue }),
      callout({ from: [150, 232], y: 248, text: c.subgrade }),
    ],
  };
};

// ---------------------------------------------------------------------------------------------
// Livestock heavy-use pad (Penn State Extension; University of Kentucky AEN-79)

const drawLivestockPad: Draw = (c, id) => {
  const ground = 158;
  const x1 = 30;
  const x2 = 178;
  const fabricY = 186;
  const coarseTop = 138;
  const coarse = [P(x1, fabricY), P(x1, ground - 6), P(x1 + 10, coarseTop), P(x2 - 10, coarseTop), P(x2, ground - 6), P(x2, fabricY)];
  const fine = [P(x1 + 10, coarseTop), P(x1 + 10, coarseTop - 8), P(104, coarseTop - 20), P(x2 - 10, coarseTop - 8), P(x2 - 10, coarseTop)];
  return {
    sky: ground,
    body: [
      renderMaterialPatch('subgrade-soil', { idPrefix: `${id}-soil`, rect: { x: LEFT, y: ground, width: RIGHT - LEFT, height: 262 - ground }, pxPerInch: 22, seed: 4501 }),
      turf(LEFT, x1, ground),
      turf(x2, RIGHT, ground),
      patchIn('57', `${id}-coarse`, coarse, 8, 4502),
      outline(coarse),
      patchIn('decomposed-granite', `${id}-fine`, fine, 22, 4503),
      outline(fine),
      fabricLine(x1 + 2, fabricY + 1, x2 - 2, fabricY + 1),
      // Rain running off the crown
      arrow(86, coarseTop - 34, 52, coarseTop - 22),
      arrow(122, coarseTop - 34, 156, coarseTop - 22),
      bracketV(187, coarseTop, fabricY),
      callout({ from: [104, coarseTop - 20], y: 56, text: c.crown }),
      callout({ from: [150, coarseTop - 6], y: 96, text: c.fine, sub: c.fineSub, dot: DIAGRAM_VARS.accent }),
      callout({ from: [190, 160], y: 148, text: c.coarse, sub: c.coarseSub, dot: DIAGRAM_VARS.accent }),
      callout({ from: [160, fabricY + 1], y: 204, text: c.fabric, dot: DIAGRAM_VARS.blue }),
      callout({ from: [150, 228], y: 244, text: c.soil }),
    ],
  };
};

// ---------------------------------------------------------------------------------------------
// Stone-lined ditch (Vermont Better Roads Manual)

const drawStoneLinedDitch: Draw = (c, id) => {
  const shoulder = P(52, 100);
  const toe1 = P(108, 182);
  const toe2 = P(136, 182);
  const top = P(RIGHT, 130);
  const soil = [P(LEFT, 96), shoulder, toe1, toe2, top, P(RIGHT, 262), P(LEFT, 262)];
  // Stone starts below the shoulder on the road side and runs up the back slope.
  const along = (a: Point2D, b: Point2D, y: number): Point2D => P(a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y), y);
  const lower = [along(shoulder, toe1, 120), toe1, toe2, along(toe2, top, 142)];
  const upper = offsetPolyline(lower, 16);
  const stone = [...lower, ...[...upper].reverse()];
  const stoneBed = roundCoord((upper[1].y + upper[2].y) / 2);
  return {
    sky: 96,
    body: [
      patchIn('subgrade-soil', `${id}-soil`, soil, 22, 4601),
      `<polyline points="${pts(soil.slice(0, 5))}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`,
      // Gravel road surface
      `<polygon points="${pts([P(LEFT, 96), shoulder, P(58, 110), P(LEFT, 107)])}" fill="${MINERAL_SHADES.finesTop}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`,
      patchIn('4', `${id}-stone`, stone, 9, 4602),
      outline(stone),
      // Shoulder height carried across the ditch, and the depth below it
      `<line x1="${shoulder.x}" y1="${shoulder.y}" x2="140" y2="${shoulder.y}" stroke="${DIAGRAM_VARS.inkSoft}" stroke-width="1.3" stroke-dasharray="5 4"/>`,
      bracketV(122, shoulder.y, stoneBed),
      callout({ from: [30, 97], y: 52, text: c.road }),
      callout({ from: [125, 132], y: 104, text: c.depth, dot: DIAGRAM_VARS.accent }),
      callout({ from: [168, 148], y: 156, text: c.stone, sub: c.stoneSub, dot: DIAGRAM_VARS.accent }),
      callout({ from: [170, 236], y: 240, text: c.soil }),
    ],
  };
};

const DRAWINGS: Readonly<Record<GuideSectionId, Draw>> = {
  'dry-well': drawDryWell,
  'septic-trench': drawSepticTrench,
  'driveway-culvert': drawDrivewayCulvert,
  'construction-entrance': drawConstructionEntrance,
  'livestock-pad': drawLivestockPad,
  'stone-lined-ditch': drawStoneLinedDitch,
};

export function isGuideSectionId(id: string): id is GuideSectionId {
  return (GUIDE_SECTION_IDS as readonly string[]).includes(id);
}

export function buildGuideSectionDiagram(
  id: GuideSectionId,
  locale: Locale = 'en',
  idPrefix = `oa-${id}`,
): GuideSectionDiagramResult {
  const copy = getDiagramLabels(locale).guideSections[id];
  const { sky, body } = DRAWINGS[id](copy.callouts, idPrefix);
  return {
    id,
    locale,
    title: copy.figureTitle,
    ariaLabel: copy.figureAriaLabel,
    caption: copy.caption,
    specs: GUIDE_SECTION_SPECS[id],
    panel: {
      id: `${idPrefix}-panel`,
      eyebrow: copy.eyebrow,
      heading: copy.heading,
      footerNote: copy.footerNote,
      ariaLabel: copy.figureAriaLabel,
      svg: frame(id, locale, copy.figureAriaLabel, sky, [...body, bottomPill(copy.pill)]),
      viewBoxWidth: W,
      viewBoxHeight: H,
    },
  };
}
