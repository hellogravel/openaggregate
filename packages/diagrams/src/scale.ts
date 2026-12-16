/**
 * Same-SVG 1:1 physical scale math, 30-degree isometric projection helpers,
 * deterministic PRNG, and mobile label legibility validation.
 */

import { SCALE_BAR_IN, US_DIME_DIAMETER_IN, US_QUARTER_DIAMETER_IN } from './specs';

export const ISO_ANGLE_DEG = 30;
export const ISO_COS = Math.cos((ISO_ANGLE_DEG * Math.PI) / 180);
export const ISO_SIN = Math.sin((ISO_ANGLE_DEG * Math.PI) / 180);

export interface Point2D {
  readonly x: number;
  readonly y: number;
}

export interface IsoOrigin {
  readonly x: number;
  readonly y: number;
}

export interface IsoBoxFaces {
  readonly top: string;
  readonly left: string;
  readonly right: string;
  readonly topPoints: readonly [Point2D, Point2D, Point2D, Point2D];
  readonly leftPoints: readonly [Point2D, Point2D, Point2D, Point2D];
  readonly rightPoints: readonly [Point2D, Point2D, Point2D, Point2D];
}

export interface IsoCrownedBoxFaces {
  readonly top: string;
  readonly frontLeft: string;
  readonly frontRight: string;
  readonly crownRidgePath: string;
  readonly topMidLeft: Point2D;
  readonly topMidRight: Point2D;
  readonly topCenter: Point2D;
}

/** Round SVG coordinates consistently so snapshots and diffs stay compact and deterministic. */
export function roundCoord(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function inchesToPx(inches: number, pxPerInch: number): number {
  return roundCoord(inches * pxPerInch);
}

export function mmToPx(mm: number, pxPerInch: number): number {
  return roundCoord((mm / 25.4) * pxPerInch);
}

export function quarterDiameterPx(pxPerInch: number): number {
  return roundCoord(US_QUARTER_DIAMETER_IN * pxPerInch);
}

export function quarterRadiusPx(pxPerInch: number): number {
  return roundCoord((US_QUARTER_DIAMETER_IN / 2) * pxPerInch);
}

export function dimeDiameterPx(pxPerInch: number): number {
  return roundCoord(US_DIME_DIAMETER_IN * pxPerInch);
}

export function dimeRadiusPx(pxPerInch: number): number {
  return roundCoord((US_DIME_DIAMETER_IN / 2) * pxPerInch);
}

export function scaleBarLengthPx(pxPerInch: number, inches = SCALE_BAR_IN): number {
  return roundCoord(inches * pxPerInch);
}

/**
 * Verifies that a rendered quarter diameter and 1-inch scale bar live in the exact same
 * physical scale system (quarter / 1-inch bar === 0.955 within tolerance).
 */
export function isQuarterToInchScaleValid(
  renderedQuarterDiameterPx: number,
  renderedOneInchBarPx: number,
  tolerance = 0.002,
): boolean {
  if (renderedQuarterDiameterPx <= 0 || renderedOneInchBarPx <= 0) return false;
  const ratio = renderedQuarterDiameterPx / renderedOneInchBarPx;
  return Math.abs(ratio - US_QUARTER_DIAMETER_IN) <= tolerance;
}

/**
 * Computes rendered CSS pixel size of an SVG font-size attribute when the SVG viewBox
 * scales to `displayWidthPx` (e.g. ~303px inside a 375px mobile card, or ~234px in a 3-up desktop card).
 */
export function renderedFontPx(
  svgFontSize: number,
  viewBoxWidth: number,
  displayWidthPx: number,
): number {
  return roundCoord(svgFontSize * (displayWidthPx / viewBoxWidth), 2);
}

/**
 * Projects 3D coordinates into a sunlit 30-degree isometric 2D plane.
 * +x goes down-right (front-right axis), +y goes down-left (front-left axis), +z goes straight up.
 */
export function isoProject(
  x: number,
  y: number,
  z: number,
  origin: IsoOrigin,
): Point2D {
  return {
    x: roundCoord(origin.x + (x - y) * ISO_COS),
    y: roundCoord(origin.y + (x + y) * ISO_SIN - z),
  };
}

export function pointsToPath(points: readonly Point2D[], close = true): string {
  if (points.length === 0) return '';
  const cmds = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x},${p.y}`);
  return close ? `${cmds.join(' ')} Z` : cmds.join(' ');
}

/** Builds SVG path strings for the three visible faces of a 30-degree isometric slab. */
export function isoBoxPaths(
  x0: number,
  y0: number,
  z0: number,
  dx: number,
  dy: number,
  dz: number,
  origin: IsoOrigin,
): IsoBoxFaces {
  const p = (x: number, y: number, z: number) => isoProject(x, y, z, origin);

  const tBack = p(x0, y0, z0 + dz);
  const tRight = p(x0 + dx, y0, z0 + dz);
  const tFront = p(x0 + dx, y0 + dy, z0 + dz);
  const tLeft = p(x0, y0 + dy, z0 + dz);

  const bRight = p(x0 + dx, y0, z0);
  const bFront = p(x0 + dx, y0 + dy, z0);
  const bLeft = p(x0, y0 + dy, z0);

  const topPoints: readonly [Point2D, Point2D, Point2D, Point2D] = [tBack, tRight, tFront, tLeft];
  const leftPoints: readonly [Point2D, Point2D, Point2D, Point2D] = [tLeft, tFront, bFront, bLeft];
  const rightPoints: readonly [Point2D, Point2D, Point2D, Point2D] = [tFront, tRight, bRight, bFront];

  return {
    top: pointsToPath(topPoints),
    left: pointsToPath(leftPoints),
    right: pointsToPath(rightPoints),
    topPoints,
    leftPoints,
    rightPoints,
  };
}

/**
 * Builds a 30-degree isometric cutaway slab whose top surface arches gently along the X axis
 * (cross-section width), visually illustrating driveway crown slope from center to edges.
 */
export function isoCrownedBoxPaths(
  x0: number,
  y0: number,
  z0: number,
  dx: number,
  dy: number,
  dzEdge: number,
  crownHeight: number,
  origin: IsoOrigin,
): IsoCrownedBoxFaces {
  const p = (x: number, y: number, z: number) => isoProject(x, y, z, origin);
  const midX = x0 + dx / 2;
  const zEdge = z0 + dzEdge;
  const zPeak = zEdge + crownHeight;

  const backLeft = p(x0, y0, zEdge);
  const backPeak = p(midX, y0, zPeak);
  const backRight = p(x0 + dx, y0, zEdge);

  const frontLeft = p(x0, y0 + dy, zEdge);
  const frontPeak = p(midX, y0 + dy, zPeak);
  const frontRight = p(x0 + dx, y0 + dy, zEdge);

  const botLeft = p(x0, y0 + dy, z0);
  const botFront = p(x0 + dx, y0 + dy, z0);
  const botRight = p(x0 + dx, y0, z0);

  const top = [
    `M${backLeft.x},${backLeft.y}`,
    `Q${backPeak.x},${roundCoord(backPeak.y - crownHeight * 0.45)} ${backRight.x},${backRight.y}`,
    `L${frontRight.x},${frontRight.y}`,
    `Q${frontPeak.x},${roundCoord(frontPeak.y - crownHeight * 0.45)} ${frontLeft.x},${frontLeft.y}`,
    'Z',
  ].join(' ');

  const frontLeftFace = [
    `M${frontLeft.x},${frontLeft.y}`,
    `Q${frontPeak.x},${roundCoord(frontPeak.y - crownHeight * 0.45)} ${frontRight.x},${frontRight.y}`,
    `L${botFront.x},${botFront.y}`,
    `L${botLeft.x},${botLeft.y}`,
    'Z',
  ].join(' ');

  const frontRightFace = pointsToPath([frontRight, backRight, botRight, botFront]);

  const crownRidgePath = `M${backPeak.x},${backPeak.y} L${frontPeak.x},${frontPeak.y}`;

  return {
    top,
    frontLeft: frontLeftFace,
    frontRight: frontRightFace,
    crownRidgePath,
    topMidLeft: p(x0 + dx * 0.25, y0 + dy * 0.5, zEdge + crownHeight * 0.6),
    topMidRight: p(x0 + dx * 0.75, y0 + dy * 0.5, zEdge + crownHeight * 0.6),
    topCenter: p(midX, y0 + dy * 0.5, zPeak),
  };
}

/** Mulberry32 deterministic PRNG so stone textures are byte-identical across builds and locales. */
export function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Escape plain text before interpolating into SVG `<text>` or attribute values. */
export function escapeSvgText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
