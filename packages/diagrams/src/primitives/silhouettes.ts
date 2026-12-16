/**
 * Warm editorial human-scale silhouettes for Isometric Field Guide diagrams:
 * - Car tire resting on gravel
 * - House siding + poured concrete foundation cutaway
 * - Perforated 4" corrugated drain pipe cutaway
 * - Dump truck delivery clearance envelope
 */

import { ISO_COS, ISO_SIN, escapeSvgText, pointsToPath, roundCoord, type Point2D } from '../scale';
import { DIAGRAM_COLORS, DIAGRAM_FONTS, DIAGRAM_VARS, MINERAL_SHADES } from '../tokens';

export interface SilhouetteTransform {
  readonly x: number;
  readonly y: number;
  readonly scale?: number;
}

/** Projects a local 3D wheel point (axial x, forward y, vertical z) onto the 30° isometric plane. */
function wheelIso(ax: number, radius: number, thetaRad: number, centerZ: number): Point2D {
  const wy = radius * Math.cos(thetaRad);
  const wz = centerZ + radius * Math.sin(thetaRad);
  return {
    x: roundCoord((ax - wy) * ISO_COS),
    y: roundCoord((ax + wy) * ISO_SIN - wz),
  };
}

function wheelEllipsePath(ax: number, radius: number, centerZ: number, segments = 36): string {
  const pts: Point2D[] = [];
  for (let i = 0; i < segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    pts.push(wheelIso(ax, radius, theta, centerZ));
  }
  return pointsToPath(pts, true);
}

/**
 * Renders a mathematically projected 30° isometric car tire resting on a gravel surface,
 * with sculpted 3D wrap-around tread blocks, stepped metallic rim lip, 5-spoke alloy wheel,
 * lug bolts, contact shadow, and tucked gravel stones.
 * Anchor point `(x, y)` is the bottom-center contact patch of the tire.
 */
export function renderCarTire(opts: SilhouetteTransform): string {
  const { x, y, scale = 1 } = opts;

  const rOuter = 20.5;
  const rSidewallGroove = 16.4;
  const rRimOuter = 13.0;
  const rRimInner = 11.2;
  const rHub = 3.8;
  const halfW = 9.2; // 18.4u axial tread width
  const cz = rOuter; // bottom touches z = 0

  // Exact silhouette tangent angles for +x axis in 30° isometric projection: -45° to +135°
  const tStart = -Math.PI / 4;
  const tEnd = (3 * Math.PI) / 4;
  const arcSteps = 22;

  const backArc: Point2D[] = [];
  const frontArc: Point2D[] = [];
  for (let i = 0; i <= arcSteps; i++) {
    const theta = tStart + (i / arcSteps) * (tEnd - tStart);
    backArc.push(wheelIso(-halfW, rOuter, theta, cz));
    frontArc.push(wheelIso(halfW, rOuter, theta, cz));
  }
  const treadBandPath = pointsToPath([...backArc, ...frontArc.slice().reverse()], true);

  // Sunlit upper shoulder strip across the tread crown (gives subtle 3D curvature)
  const crownStart = Math.PI * 0.12;
  const crownEnd = Math.PI * 0.68;
  const crownBack: Point2D[] = [];
  const crownFront: Point2D[] = [];
  for (let i = 0; i <= 10; i++) {
    const theta = crownStart + (i / 10) * (crownEnd - crownStart);
    crownBack.push(wheelIso(-halfW + 1.8, rOuter - 0.3, theta, cz));
    crownFront.push(wheelIso(halfW - 1.8, rOuter - 0.3, theta, cz));
  }
  const crownHighlightPath = pointsToPath([...crownBack, ...crownFront.slice().reverse()], true);

  // Circumferential center drainage groove running around the tire tread
  const groovePts: Point2D[] = [];
  for (let i = 0; i <= 16; i++) {
    const theta = tStart + 0.08 + (i / 16) * (tEnd - tStart - 0.16);
    groovePts.push(wheelIso(0, rOuter, theta, cz));
  }
  const centerGroovePath = pointsToPath(groovePts, false);

  // Sculpted transverse 3D tread lugs wrapping cleanly across both shoulders
  const treadBlocks: string[] = [];
  const lugCount = 11;
  for (let i = 0; i < lugCount; i++) {
    const a0 = tStart + 0.14 + (i / lugCount) * (tEnd - tStart - 0.24);
    const a1 = a0 + 0.11;
    // Outer-left shoulder block
    const leftBlock = pointsToPath([
      wheelIso(-halfW + 0.8, rOuter, a0, cz),
      wheelIso(-1.6, rOuter, a0 + 0.04, cz),
      wheelIso(-1.6, rOuter, a1 + 0.04, cz),
      wheelIso(-halfW + 0.8, rOuter, a1, cz),
    ]);
    // Inner-right shoulder block (staggered slightly like real all-season tread)
    const rightBlock = pointsToPath([
      wheelIso(1.6, rOuter, a0 + 0.06, cz),
      wheelIso(halfW - 1.0, rOuter, a0 + 0.02, cz),
      wheelIso(halfW - 1.0, rOuter, a1 + 0.02, cz),
      wheelIso(1.6, rOuter, a1 + 0.06, cz),
    ]);
    treadBlocks.push(
      `<path d="${leftBlock}" fill="${MINERAL_SHADES.tireMid}" stroke="${DIAGRAM_VARS.ink}" stroke-width="0.9" stroke-linejoin="round"/>`,
      `<path d="${rightBlock}" fill="${MINERAL_SHADES.tireMid}" stroke="${DIAGRAM_VARS.ink}" stroke-width="0.9" stroke-linejoin="round"/>`,
    );
  }

  // Front rubber sidewall & subtle upper sidewall sheen highlight
  const frontOuterPath = wheelEllipsePath(halfW, rOuter, cz, 36);
  const sidewallRingPath = wheelEllipsePath(halfW, rSidewallGroove, cz, 32);
  const rimOuterPath = wheelEllipsePath(halfW, rRimOuter, cz, 32);
  const rimInnerPath = wheelEllipsePath(halfW - 1.2, rRimInner, cz, 32);
  const hubPath = wheelEllipsePath(halfW - 0.4, rHub, cz, 20);

  // 5 sculpted tapered alloy spokes with dark recessed brake-rotor pockets behind them
  const spokes: string[] = [];
  const lugBolts: string[] = [];
  for (let s = 0; s < 5; s++) {
    const baseA = (s / 5) * Math.PI * 2 + 0.35;
    const p1 = wheelIso(halfW - 0.5, rHub - 0.4, baseA - 0.24, cz);
    const p2 = wheelIso(halfW - 0.5, rHub - 0.4, baseA + 0.24, cz);
    const p3 = wheelIso(halfW - 1.0, rRimInner + 0.3, baseA + 0.13, cz);
    const p4 = wheelIso(halfW - 1.0, rRimInner + 0.3, baseA - 0.13, cz);
    spokes.push(
      `<path d="${pointsToPath([p1, p2, p3, p4])}" fill="${MINERAL_SHADES.tireRim}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.05" stroke-linejoin="round"/>`,
    );
    const bolt = wheelIso(halfW - 0.3, rHub * 0.58, baseA, cz);
    lugBolts.push(`<circle cx="${bolt.x}" cy="${bolt.y}" r="0.85" fill="${DIAGRAM_VARS.ink}"/>`);
  }

  // Sidewall sheen arc (top-right rubber highlight)
  const sheenPts: Point2D[] = [];
  for (let i = 0; i <= 10; i++) {
    const theta = Math.PI * 0.25 + (i / 10) * Math.PI * 0.55;
    sheenPts.push(wheelIso(halfW, rSidewallGroove + 1.5, theta, cz));
  }
  const sheenPath = pointsToPath(sheenPts, false);

  // Ground contact shadow aligned along the 30° isometric ground plane
  const shadowPoly = pointsToPath([
    wheelIso(-halfW - 2, 14, 0, 0),
    wheelIso(halfW + 4, 14, 0, 0),
    wheelIso(halfW + 4, -14, 0, 0),
    wheelIso(-halfW - 2, -14, 0, 0),
  ]);

  return [
    `<g transform="translate(${x} ${y}) scale(${scale})" data-silhouette="car-tire">`,
    // Ground contact shadow hugging the gravel plane
    `<path d="${shadowPoly}" fill="${DIAGRAM_COLORS.ink}" opacity="0.24"/>`,
    `<ellipse cx="2" cy="1.2" rx="22" ry="6.2" fill="${DIAGRAM_COLORS.ink}" opacity="0.22"/>`,
    // Isometric 3D rubber tread cylinder
    `<path d="${treadBandPath}" fill="${MINERAL_SHADES.tireDark}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
    `<path d="${crownHighlightPath}" fill="${MINERAL_SHADES.tireMid}" opacity="0.45"/>`,
    treadBlocks.join(''),
    `<path d="${centerGroovePath}" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.5" stroke-linecap="round"/>`,
    // Outer rubber sidewall face
    `<path d="${frontOuterPath}" fill="${MINERAL_SHADES.tireDark}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
    `<path d="${sidewallRingPath}" fill="none" stroke="${MINERAL_SHADES.tireMid}" stroke-width="1.4" opacity="0.9"/>`,
    `<path d="${sheenPath}" fill="none" stroke="${DIAGRAM_VARS.inkSoft}" stroke-width="1.3" stroke-linecap="round" opacity="0.72"/>`,
    // Stepped brushed-alloy rim lip + recessed dark wheel dish
    `<path d="${rimOuterPath}" fill="${MINERAL_SHADES.tireRim}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.5"/>`,
    `<path d="${rimInnerPath}" fill="${MINERAL_SHADES.tireDark}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.1"/>`,
    // 5 tapered alloy spokes + center hub + lug bolts
    spokes.join(''),
    `<path d="${hubPath}" fill="${DIAGRAM_VARS.paper}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.25"/>`,
    lugBolts.join(''),
    // Crisp settled gravel stones tucked around the bottom tread contact patch
    `<polygon points="-16,3 -11,1 -9,4.5 -14,5.5" fill="${MINERAL_SHADES.stoneLight}" stroke="${DIAGRAM_VARS.ink}" stroke-width="0.9" stroke-linejoin="round"/>`,
    `<polygon points="15,4 20,2 22,5.5 17,6.5" fill="${MINERAL_SHADES.stoneMid}" stroke="${DIAGRAM_VARS.ink}" stroke-width="0.9" stroke-linejoin="round"/>`,
    '</g>',
  ].join('');
}

export interface HouseFoundationOptions extends SilhouetteTransform {
  readonly gradeLabel?: string;
  readonly fontSize?: number;
}

/**
 * Renders a residential house siding + concrete stem-wall foundation cutaway with positive away-grade cue.
 * Anchor point `(x, y)` is top-left of the cutaway frame (width ~140, height ~120 at scale 1).
 */
export function renderHouseFoundation(opts: HouseFoundationOptions): string {
  const { x, y, scale = 1, gradeLabel, fontSize = 14 } = opts;

  const sidingCourses = [10, 21, 32, 43]
    .map(
      (cy) =>
        `<line x1="6" y1="${cy}" x2="62" y2="${cy}" stroke="${MINERAL_SHADES.sidingShadow}" stroke-width="1.5"/>`,
    )
    .join('');

  const labelPill = gradeLabel
    ? [
        `<rect x="74" y="50" width="${Math.max(roundCoord(gradeLabel.length * fontSize * 0.56 + 14), 76)}" height="${roundCoord(fontSize + 8)}" rx="5" fill="${DIAGRAM_VARS.white}" stroke="${DIAGRAM_VARS.accent}" stroke-width="1.4"/>`,
        `<text x="${roundCoord(74 + Math.max(gradeLabel.length * fontSize * 0.56 + 14, 76) / 2)}" y="${roundCoord(50 + fontSize + 2)}" text-anchor="middle" font-family='${DIAGRAM_FONTS.body}' font-size="${fontSize}" font-weight="600" fill="${DIAGRAM_VARS.ink}">${escapeSvgText(gradeLabel)}</text>`,
      ].join('')
    : '';

  return [
    `<g transform="translate(${x} ${y}) scale(${scale})" data-silhouette="house-foundation">`,
    // Siding wall box
    `<rect x="6" y="4" width="56" height="48" fill="${MINERAL_SHADES.sidingLight}" stroke="${DIAGRAM_VARS.ink}" stroke-width="2" stroke-linejoin="round"/>`,
    sidingCourses,
    // Flashing drip edge at sill plate
    `<path d="M6,52 L65,52 L65,56 L62,56" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="2.2"/>`,
    // Poured concrete stem wall + spread footing
    `<path d="M12,56 L62,56 L62,98 L72,98 L72,112 L4,112 L4,98 L12,98 Z" fill="${MINERAL_SHADES.concreteFront}" stroke="${DIAGRAM_VARS.ink}" stroke-width="2" stroke-linejoin="round"/>`,
    // Concrete aggregate stipple
    `<circle cx="24" cy="72" r="1.4" fill="${DIAGRAM_VARS.inkSoft}" opacity="0.6"/>`,
    `<circle cx="44" cy="84" r="1.3" fill="${DIAGRAM_VARS.inkSoft}" opacity="0.6"/>`,
    `<circle cx="32" cy="104" r="1.5" fill="${DIAGRAM_VARS.inkSoft}" opacity="0.6"/>`,
    `<circle cx="54" cy="105" r="1.4" fill="${DIAGRAM_VARS.inkSoft}" opacity="0.6"/>`,
    // Sloping soil grade moving away from the house wall
    `<path d="M62,74 L144,86 L144,112 L72,112 L72,98 L62,98 Z" fill="${MINERAL_SHADES.soilFront}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.6"/>`,
    // Positive drainage slope arrow in accent
    `<path d="M70,71 L132,80" fill="none" stroke="${DIAGRAM_VARS.accent}" stroke-width="2.6" stroke-linecap="round"/>`,
    `<polygon points="130,75 140,81 129,84" fill="${DIAGRAM_VARS.accent}"/>`,
    labelPill,
    '</g>',
  ].join('');
}

export interface DrainPipeOptions extends SilhouetteTransform {
  readonly label?: string;
  readonly fontSize?: number;
}

/**
 * Renders an isometric cutaway of a corrugated 4" perforated drain pipe with lower weep holes.
 * Anchor point `(x, y)` is top-left of the pipe bounding box (width ~140, height ~76 at scale 1).
 */
export function renderPerforatedDrainPipe(opts: DrainPipeOptions): string {
  const { x, y, scale = 1, label, fontSize = 14 } = opts;

  const ribs = [24, 36, 48, 60, 72, 84, 96, 108]
    .map(
      (rx) =>
        `<path d="M${rx},18 C${rx + 5},18 ${rx + 7},28 ${rx + 7},38 C${rx + 7},48 ${rx + 4},56 ${rx},56" fill="none" stroke="${DIAGRAM_VARS.blueLight}" stroke-width="2.2" opacity="0.55"/>`,
    )
    .join('');

  const weepHoles = [36, 56, 76, 96]
    .map((hx) => `<ellipse cx="${hx}" cy="51" rx="3.2" ry="1.8" fill="${DIAGRAM_VARS.ink}"/>`)
    .join('');

  const labelPill = label
    ? [
        `<rect x="16" y="64" width="${Math.max(roundCoord(label.length * fontSize * 0.56 + 16), 92)}" height="${roundCoord(fontSize + 8)}" rx="5" fill="${DIAGRAM_VARS.blue}"/>`,
        `<text x="${roundCoord(16 + Math.max(label.length * fontSize * 0.56 + 16, 92) / 2)}" y="${roundCoord(64 + fontSize + 2)}" text-anchor="middle" font-family='${DIAGRAM_FONTS.mono}' font-size="${fontSize}" font-weight="600" fill="${DIAGRAM_VARS.white}">${escapeSvgText(label)}</text>`,
      ].join('')
    : '';

  return [
    `<g transform="translate(${x} ${y}) scale(${scale})" data-silhouette="perforated-drain-pipe">`,
    // Pipe cylinder body in core-blue
    `<path d="M18,16 L118,16 C127,16 132,26 132,37 C132,48 127,58 118,58 L18,58 Z" fill="${DIAGRAM_VARS.blue}" stroke="${DIAGRAM_VARS.ink}" stroke-width="2" stroke-linejoin="round"/>`,
    ribs,
    // Hollow open cutaway end showing dark interior + water flow arrow
    `<ellipse cx="18" cy="37" rx="11" ry="21" fill="${DIAGRAM_VARS.ink}" stroke="${DIAGRAM_VARS.ink}" stroke-width="2"/>`,
    `<ellipse cx="18" cy="37" rx="7" ry="15" fill="#2A3442"/>`,
    // Water flow arrow exiting pipe
    `<path d="M22,38 L6,38" fill="none" stroke="${DIAGRAM_VARS.accent}" stroke-width="2.6" stroke-linecap="round"/>`,
    `<polygon points="8,33.5 0,38 8,42.5" fill="${DIAGRAM_VARS.accent}"/>`,
    // Lower perforation weep holes
    weepHoles,
    labelPill,
    '</g>',
  ].join('');
}

export interface PickupTruckOptions extends SilhouetteTransform {
  readonly showGravelHeap?: boolean;
}

/**
 * Renders a full-size American pickup truck (F-150 / Silverado proportions) with a heaped
 * angular gravel load and a subtle rear suspension squat. Unbranded neutral paint.
 * Anchor point `(x, y)` is top-left of the bounding box (width ~196, height ~96 at scale 1).
 */
export function renderPickupTruck(opts: PickupTruckOptions): string {
  const { x, y, scale = 1, showGravelHeap = true } = opts;

  const wheel = (cx: number, cy: number): string => [
    `<circle cx="${cx}" cy="${cy}" r="14.5" fill="${MINERAL_SHADES.tireDark}" stroke="${DIAGRAM_VARS.ink}" stroke-width="2.2"/>`,
    `<circle cx="${cx}" cy="${cy}" r="11" fill="none" stroke="${MINERAL_SHADES.tireMid}" stroke-width="1.5"/>`,
    `<circle cx="${cx}" cy="${cy}" r="7.5" fill="${MINERAL_SHADES.tireRim}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.5"/>`,
    `<path d="M${cx},${cy - 7} L${cx},${cy + 7} M${cx - 6.5},${cy - 2.5} L${cx + 6.5},${cy + 2.5} M${cx - 6.5},${cy + 2.5} L${cx + 6.5},${cy - 2.5}" stroke="${DIAGRAM_VARS.inkSoft}" stroke-width="1.3"/>`,
    `<circle cx="${cx}" cy="${cy}" r="2.6" fill="${DIAGRAM_VARS.paper}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.1"/>`,
  ].join('');

  const gravelHeap = showGravelHeap
    ? [
        '<g data-cue="heaped-gravel">',
        // Main heaped gravel mound cresting well above the truck bed rails
        `<path d="M12,42 Q32,16 54,15 Q74,15 90,42 Z" fill="${MINERAL_SHADES.stoneMid}" stroke="${DIAGRAM_VARS.ink}" stroke-width="2" stroke-linejoin="round"/>`,
        // Sunlit top-left shoulder highlight
        `<path d="M22,38 Q38,20 56,19 Q66,20 74,30 Q54,28 32,38 Z" fill="${MINERAL_SHADES.stoneLight}" opacity="0.72"/>`,
        // Individual chunky angular stones sticking out of the heap
        `<polygon points="28,32 34,27 40,30 37,36 30,36" fill="${MINERAL_SHADES.stoneLight}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.2" stroke-linejoin="round"/>`,
        `<polygon points="44,23 51,19 57,23 53,29 46,28" fill="${MINERAL_SHADES.stoneLight}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.2" stroke-linejoin="round"/>`,
        `<polygon points="58,28 65,24 71,29 67,35 60,34" fill="${MINERAL_SHADES.stoneDark}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.2" stroke-linejoin="round"/>`,
        `<polygon points="40,35 47,31 53,35 49,40 42,40" fill="${MINERAL_SHADES.stoneDark}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.1" stroke-linejoin="round"/>`,
        `<polygon points="70,34 76,30 82,35 78,40 72,39" fill="${MINERAL_SHADES.stoneLight}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.1" stroke-linejoin="round"/>`,
        // Two playful loose pebbles tumbling near the rear tailgate
        `<polygon points="4,35 8,33 9,37 5,38" fill="${MINERAL_SHADES.stoneLight}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1"/>`,
        `<polygon points="2,46 5,44 7,47 3,48" fill="${MINERAL_SHADES.stoneMid}" stroke="${DIAGRAM_VARS.ink}" stroke-width="0.95"/>`,
        '</g>',
      ].join('')
    : '';

  return [
    `<g transform="translate(${x} ${y}) scale(${scale})" data-silhouette="pickup-truck">`,
    // Ground contact shadow
    `<ellipse cx="96" cy="86" rx="84" ry="5" fill="${DIAGRAM_COLORS.ink}" opacity="0.18"/>`,
    // Slight -1.5° nose-up squat on rear suspension under 2,800 lb gravel load
    '<g transform="rotate(-1.5 96 72)">',
    gravelHeap,
    // Chassis underbody & mudflaps
    `<rect x="16" y="64" width="156" height="9" rx="2" fill="${DIAGRAM_VARS.ink}"/>`,
    `<rect x="16" y="68" width="6" height="10" rx="1" fill="${DIAGRAM_VARS.ink}"/>`,
    // Full-size squared pickup body: tall deep bed + upright cab + muscular squared hood
    `<path d="M10,41 L92,41 L92,20 C92,16 95,14 99,14 L132,14 C136,14 140,17 143,22 L152,37 L180,39 C184,40 186,43 186,47 L186,65 C186,68 184,70 180,70 L166,70 A17,17 0 0,0 132,70 L66,70 A17,17 0 0,0 32,70 L14,70 C11,70 10,68 10,65 Z" fill="${DIAGRAM_VARS.vehicle}" stroke="${DIAGRAM_VARS.ink}" stroke-width="2.1" stroke-linejoin="round"/>`,
    // Warm sunlit body shoulder highlight + lower mineral rocker trim
    `<path d="M12,46 L183,46" stroke="${DIAGRAM_VARS.white}" stroke-width="1.6" opacity="0.4"/>`,
    `<path d="M68,62 L130,62" stroke="${DIAGRAM_VARS.ink}" stroke-width="2.6" stroke-linecap="round"/>`,
    // Bed rail cap & tailgate rule
    `<rect x="9" y="39" width="83" height="4" rx="1.5" fill="${DIAGRAM_VARS.ink}"/>`,
    `<line x1="92" y1="41" x2="92" y2="69" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.8"/>`,
    `<rect x="12" y="45" width="4" height="10" rx="1" fill="${DIAGRAM_VARS.signalRed}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.1"/>`,
    // Cab window recess + windshield + B-pillar + door rule & handle
    `<path d="M98,20 L129,20 C132,20 135,22 137,26 L144,38 L98,38 Z" fill="${DIAGRAM_VARS.ink}"/>`,
    `<path d="M124,22 L130,22 C132,22 134,24 136,27 L141,36 L124,36 Z" fill="${DIAGRAM_VARS.paper}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.2" stroke-linejoin="round"/>`,
    // Driver head silhouette inside the cab window
    `<circle cx="113" cy="31" r="5" fill="${DIAGRAM_VARS.inkSoft}"/>`,
    // Side mirror & door handle
    `<rect x="139" y="34" width="6" height="5" rx="1.2" fill="${DIAGRAM_VARS.ink}"/>`,
    `<rect x="103" y="48" width="8" height="2.6" rx="1" fill="${DIAGRAM_VARS.ink}"/>`,
    // Front headlight, grille & stepped steel bumpers
    `<rect x="179" y="43" width="7" height="7" rx="1.5" fill="${DIAGRAM_VARS.paper}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.3"/>`,
    `<line x1="183" y1="53" x2="186" y2="53" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.6"/>`,
    `<line x1="183" y1="57" x2="186" y2="57" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.6"/>`,
    `<rect x="178" y="62" width="11" height="7" rx="2" fill="${MINERAL_SHADES.tireRim}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.6"/>`,
    `<rect x="6" y="61" width="9" height="7" rx="2" fill="${MINERAL_SHADES.tireRim}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.6"/>`,
    // Wheel-well dark arch liners
    `<path d="M31,70 A18,18 0 0,1 67,70" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="2.8"/>`,
    `<path d="M131,70 A18,18 0 0,1 167,70" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="2.8"/>`,
    '</g>',
    // Grounded wheels with 5-spoke rims
    wheel(49, 72),
    wheel(149, 72),
    // Ground line
    `<line x1="4" y1="86.5" x2="192" y2="86.5" stroke="${DIAGRAM_VARS.ink}" stroke-width="2" stroke-linecap="round"/>`,
    '</g>',
  ].join('');
}

export interface DumpTruckEnvelopeOptions extends SilhouetteTransform {
  readonly heightLabel?: string;
  readonly widthLabel?: string;
  readonly fontSize?: number;
}

/**
 * Renders a generic, unbranded tandem dump truck with hydraulic lift ram, ribbed steel dump
 * bed, swinging tailgate, tumbling angular stones, and a dashed accent clearance envelope.
 * Anchor point `(x, y)` is top-left of the bounding box (width ~220, height ~135 at scale 1).
 */
export function renderDumpTruckEnvelope(opts: DumpTruckEnvelopeOptions): string {
  const {
    x,
    y,
    scale = 1,
    heightLabel,
    widthLabel,
    fontSize = 14,
  } = opts;

  const hLabel = heightLabel
    ? [
        `<rect x="150" y="42" width="${Math.max(roundCoord(heightLabel.length * fontSize * 0.56 + 14), 86)}" height="${roundCoord(fontSize + 8)}" rx="5" fill="${DIAGRAM_VARS.white}" stroke="${DIAGRAM_VARS.accent}" stroke-width="1.5"/>`,
        `<text x="${roundCoord(150 + Math.max(heightLabel.length * fontSize * 0.56 + 14, 86) / 2)}" y="${roundCoord(42 + fontSize + 2)}" text-anchor="middle" font-family='${DIAGRAM_FONTS.mono}' font-size="${fontSize}" font-weight="600" fill="${DIAGRAM_VARS.ink}">${escapeSvgText(heightLabel)}</text>`,
      ].join('')
    : '';

  const wLabel = widthLabel
    ? [
        `<rect x="28" y="108" width="${Math.max(roundCoord(widthLabel.length * fontSize * 0.56 + 14), 84)}" height="${roundCoord(fontSize + 8)}" rx="5" fill="${DIAGRAM_VARS.white}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.4"/>`,
        `<text x="${roundCoord(28 + Math.max(widthLabel.length * fontSize * 0.56 + 14, 84) / 2)}" y="${roundCoord(108 + fontSize + 2)}" text-anchor="middle" font-family='${DIAGRAM_FONTS.mono}' font-size="${fontSize}" font-weight="600" fill="${DIAGRAM_VARS.ink}">${escapeSvgText(widthLabel)}</text>`,
      ].join('')
    : '';

  const wheel = (cx: number, cy: number): string => [
    `<circle cx="${cx}" cy="${cy}" r="9.5" fill="${MINERAL_SHADES.tireDark}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9"/>`,
    `<circle cx="${cx}" cy="${cy}" r="4.4" fill="${MINERAL_SHADES.tireRim}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.1"/>`,
    `<circle cx="${cx}" cy="${cy}" r="1.4" fill="${DIAGRAM_VARS.ink}"/>`,
  ].join('');

  return [
    `<g transform="translate(${x} ${y}) scale(${scale})" data-silhouette="dump-truck-envelope">`,
    // Overhead & lateral clearance envelope (dashed accent)
    `<rect x="8" y="8" width="138" height="90" rx="7" fill="${DIAGRAM_VARS.accent}" fill-opacity="0.08" stroke="${DIAGRAM_VARS.accent}" stroke-width="2" stroke-dasharray="6 4"/>`,
    // Small growing gravel pile + tumbling angular stones dropping out the hinged rear tailgate
    `<path d="M12,98 Q22,82 32,98 Z" fill="${MINERAL_SHADES.stoneMid}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.5" stroke-linejoin="round"/>`,
    `<polygon points="18,75 22,73 23,77 19,78" fill="${MINERAL_SHADES.stoneLight}" stroke="${DIAGRAM_VARS.ink}" stroke-width="0.9"/>`,
    `<polygon points="24,80 28,79 29,83 25,84" fill="${MINERAL_SHADES.stoneDark}" stroke="${DIAGRAM_VARS.ink}" stroke-width="0.9"/>`,
    `<polygon points="15,82 18,81 19,84 16,85" fill="${MINERAL_SHADES.stoneLight}" stroke="${DIAGRAM_VARS.ink}" stroke-width="0.9"/>`,
    // Hydraulic lift ram lifting the front of the dump bed 
    `<line x1="78" y1="76" x2="72" y2="42" stroke="${MINERAL_SHADES.tireRim}" stroke-width="4.5" stroke-linecap="round"/>`,
    `<line x1="78" y1="76" x2="72" y2="42" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.6"/>`,
    `<line x1="76" y1="76" x2="74" y2="57" stroke="${DIAGRAM_VARS.inkSoft}" stroke-width="6.5" stroke-linecap="round"/>`,
    // Heaped gravel peeking out of the tilted steel dump bed
    `<path d="M26,46 Q52,20 82,25 L76,42 Z" fill="${MINERAL_SHADES.stoneMid}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.7" stroke-linejoin="round"/>`,
    // Ribbed steel dump bed
    `<path d="M20,48 L84,22 L92,20 L95,26 L88,29 L94,49 L30,75 Z" fill="${DIAGRAM_VARS.panel}" stroke="${DIAGRAM_VARS.ink}" stroke-width="2" stroke-linejoin="round"/>`,
    // Structural steel ribs along the dump bed wall
    `<line x1="42" y1="39" x2="50" y2="66" stroke="${DIAGRAM_VARS.inkSoft}" stroke-width="1.5"/>`,
    `<line x1="62" y1="31" x2="70" y2="58" stroke="${DIAGRAM_VARS.inkSoft}" stroke-width="1.5"/>`,
    // Swinging hinged tailgate flapping open as gravel pours out
    `<path d="M20,48 L14,69" stroke="${DIAGRAM_VARS.ink}" stroke-width="2.4" stroke-linecap="round"/>`,
    // Heavy chassis frame + fuel tank + vertical exhaust stack
    `<rect x="28" y="75" width="106" height="10" rx="2" fill="${DIAGRAM_VARS.ink}"/>`,
    `<rect x="80" y="77" width="14" height="8" rx="2" fill="${MINERAL_SHADES.tireRim}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.3"/>`,
    `<path d="M93,75 L93,38 L97,35" fill="none" stroke="${DIAGRAM_VARS.inkSoft}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`,
    // Squared heavy truck cab in neutral steel + hood + grille + bumper
    `<path d="M96,47 L119,47 C122,47 124,49 125,52 L128,60 L138,62 C140,63 141,65 141,67 L141,82 L96,82 Z" fill="${DIAGRAM_VARS.vehicle}" stroke="${DIAGRAM_VARS.ink}" stroke-width="2" stroke-linejoin="round"/>`,
    // Cab windshield & door window
    `<path d="M101,51 L118,51 L123,61 L101,61 Z" fill="${DIAGRAM_VARS.ink}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.2" stroke-linejoin="round"/>`,
    `<path d="M114,52 L118,52 L122,60 L114,60 Z" fill="${DIAGRAM_VARS.paper}"/>`,
    // Door handle, headlight & chrome front bumper
    `<rect x="103" y="66" width="5" height="2" rx="0.8" fill="${DIAGRAM_VARS.ink}"/>`,
    `<rect x="136" y="66" width="5" height="5" rx="1" fill="${DIAGRAM_VARS.paper}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.1"/>`,
    `<rect x="136" y="76" width="8" height="6" rx="1.5" fill="${MINERAL_SHADES.tireRim}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.4"/>`,
    // Tandem rear wheels + front steer wheel
    wheel(44, 88),
    wheel(66, 88),
    wheel(120, 88),
    // Ground line
    `<line x1="6" y1="98" x2="148" y2="98" stroke="${DIAGRAM_VARS.ink}" stroke-width="2" stroke-linecap="round"/>`,
    hLabel,
    wLabel,
    '</g>',
  ].join('');
}
