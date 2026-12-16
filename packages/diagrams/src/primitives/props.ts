/**
 * Human-scale backyard editorial props for Warm Isometric Field Guide diagrams:
 * - Steel bow garden rake (driveway top-off spreading cue)
 * - Pair of leather work boots (foot-traffic patio scale cue)
 * - Backyard digging shovel with neutral D-grip (pile & trench scale cue)
 * - Terracotta garden planter with leafy sprig (retaining wall height cue)
 */

import { DIAGRAM_COLORS, DIAGRAM_VARS, MINERAL_SHADES } from '../tokens';
import type { SilhouetteTransform } from './silhouettes';

export interface PropTransform extends SilhouetteTransform {
  readonly rotateDeg?: number;
}

/**
 * Renders a backyard digging shovel with wooden shaft, neutral D-grip, and steel blade.
 * Anchor `(x, y)` sits where the steel blade meets the ground/pile.
 */
export function renderBackyardShovel(opts: PropTransform): string {
  const { x, y, scale = 1, rotateDeg = 22 } = opts;
  return [
    `<g transform="translate(${x} ${y}) rotate(${rotateDeg}) scale(${scale})" data-prop="backyard-shovel">`,
    `<path d="M-9,-2 L9,-2 L7,14 Q0,20 -7,14 Z" fill="${MINERAL_SHADES.tireRim}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.8" stroke-linejoin="round"/>`,
    `<line x1="0" y1="-2" x2="0" y2="-46" stroke="${MINERAL_SHADES.pebbleWarm2}" stroke-width="4.4" stroke-linecap="round"/>`,
    `<line x1="0" y1="-2" x2="0" y2="-46" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.4"/>`,
    `<path d="M-7,-56 L7,-56 L6,-46 L-6,-46 Z" fill="none" stroke="${DIAGRAM_VARS.inkSoft}" stroke-width="3.6" stroke-linejoin="round"/>`,
    `<path d="M-7,-56 L7,-56 L6,-46 L-6,-46 Z" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.2" stroke-linejoin="round"/>`,
    '</g>',
  ].join('');
}

/**
 * Renders a steel bow garden rake with wooden handle and neutral rubber grip.
 * Anchor `(x, y)` sits at the center of the rake head resting on gravel.
 */
export function renderGardenRake(opts: PropTransform): string {
  const { x, y, scale = 1, rotateDeg = -18 } = opts;
  const tines = [-13, -9, -5, -1, 3, 7, 11]
    .map((tx) => `<line x1="${tx}" y1="0" x2="${tx - 1}" y2="7" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.5" stroke-linecap="round"/>`)
    .join('');

  return [
    `<g transform="translate(${x} ${y}) rotate(${rotateDeg}) scale(${scale})" data-prop="garden-rake">`,
    `<ellipse cx="0" cy="7" rx="15" ry="3.2" fill="${DIAGRAM_COLORS.ink}" opacity="0.22"/>`,
    // Bow-rake metal brace + crossbar + steel tines
    `<path d="M-11,0 Q0,-9 11,0" fill="none" stroke="${DIAGRAM_VARS.inkSoft}" stroke-width="2" stroke-linecap="round"/>`,
    `<line x1="-15" y1="0" x2="13" y2="0" stroke="${DIAGRAM_VARS.ink}" stroke-width="2.6" stroke-linecap="round"/>`,
    tines,
    // Wooden handle shaft + neutral comfort grip
    `<line x1="-1" y1="-6" x2="-1" y2="-48" stroke="${MINERAL_SHADES.pebbleWarm2}" stroke-width="4.2" stroke-linecap="round"/>`,
    `<line x1="-1" y1="-6" x2="-1" y2="-48" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.3"/>`,
    `<line x1="-1" y1="-40" x2="-1" y2="-52" stroke="${DIAGRAM_VARS.inkSoft}" stroke-width="5.2" stroke-linecap="round"/>`,
    `<line x1="-1" y1="-40" x2="-1" y2="-52" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.2" stroke-linecap="round"/>`,
    '</g>',
  ].join('');
}

/**
 * Renders a pair of warm editorial leather work boots with lugged soles and neutral laces.
 * Anchor `(x, y)` sits between the soles on the patio paver surface.
 */
export function renderWorkBoots(opts: SilhouetteTransform): string {
  const { x, y, scale = 1 } = opts;

  const boot = (ox: number, oy: number, shade: string): string => [
    `<g transform="translate(${ox} ${oy})">`,
    `<ellipse cx="4" cy="2" rx="14" ry="4" fill="${DIAGRAM_COLORS.ink}" opacity="0.22"/>`,
    // Leather boot upper + ankle collar
    `<path d="M-9,-22 L3,-22 L5,-10 C11,-9 16,-6 17,-1 L17,2 L-10,2 L-10,-19 C-10,-21 -9.5,-22 -9,-22 Z" fill="${shade}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.7" stroke-linejoin="round"/>`,
    // Padded dark ankle collar
    `<rect x="-10" y="-23" width="13.5" height="4.5" rx="2" fill="${MINERAL_SHADES.soilSoftSide}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.3"/>`,
    // Lugged rubber sole
    `<path d="M-10,0 L17,0 L17,3.5 L-10,3.5 Z" fill="${DIAGRAM_VARS.ink}"/>`,
    // Neutral bootlaces
    `<path d="M3,-16 L7,-14 M4,-12 L8,-10 M6,-8 L10,-7" stroke="${DIAGRAM_VARS.inkSoft}" stroke-width="1.6" stroke-linecap="round"/>`,
    '</g>',
  ].join('');

  return [
    `<g transform="translate(${x} ${y}) scale(${scale})" data-prop="work-boots">`,
    boot(-9, -4, MINERAL_SHADES.soilFront),
    boot(6, 2, MINERAL_SHADES.pebbleWarm3),
    '</g>',
  ].join('');
}

/**
 * Renders a warm terracotta garden planter with a small hardy backyard shrub.
 * Anchor `(x, y)` sits at the bottom-center of the planter pot.
 */
export function renderGardenPlanter(opts: SilhouetteTransform): string {
  const { x, y, scale = 1 } = opts;
  return [
    `<g transform="translate(${x} ${y}) scale(${scale})" data-prop="garden-planter">`,
    `<ellipse cx="0" cy="1" rx="14" ry="3.2" fill="${DIAGRAM_COLORS.ink}" opacity="0.2"/>`,
    // Small muted dry-sage botanical leaves (editorial yard cue, not saturated UI green)
    `<path d="M-2,-22 C-12,-34 -16,-30 -11,-22 Z" fill="${MINERAL_SHADES.vergeTop}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.3" stroke-linejoin="round"/>`,
    `<path d="M2,-22 C12,-34 16,-30 11,-22 Z" fill="${MINERAL_SHADES.vergeTop}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.3" stroke-linejoin="round"/>`,
    `<path d="M0,-22 C-5,-39 5,-39 0,-22 Z" fill="${MINERAL_SHADES.vergeEdge}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.3" stroke-linejoin="round"/>`,
    // Terracotta pot body + rim
    `<path d="M-12,-19 L12,-19 L9,0 L-9,0 Z" fill="${DIAGRAM_VARS.vehicle}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.6" stroke-linejoin="round"/>`,
    `<path d="M-12,-19 L0,-19 L-1,0 L-9,0 Z" fill="${DIAGRAM_VARS.white}" opacity="0.18"/>`,
    `<rect x="-14" y="-23" width="28" height="5" rx="1.5" fill="${DIAGRAM_VARS.vehicleShade}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.6"/>`,
    '</g>',
  ].join('');
}
