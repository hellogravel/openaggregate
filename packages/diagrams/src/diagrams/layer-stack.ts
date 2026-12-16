/**
 * Generic data-driven Warm Isometric Field Guide 3D layer-stack builder.
 * Powers project cross-sections (paver patios, paver driveways, shed pads, calculator
 * depth previews) from a declarative array of physical layers without duplicating geometry.
 */

import type { Locale } from '../locale';
import { renderIsoLayerGrain } from '../primitives/materials';
import { renderGardenRake, renderWorkBoots } from '../primitives/props';
import { renderCrownRunoffArrows, renderDimensionBracket } from '../primitives/scale-cues';
import { renderCarTire } from '../primitives/silhouettes';
import {
  escapeSvgText,
  isoBoxPaths,
  isoCrownedBoxPaths,
  isoProject,
  pointsToPath,
  roundCoord,
} from '../scale';
import { DIAGRAM_COLORS, DIAGRAM_FONTS, DIAGRAM_VARS, MINERAL_SHADES } from '../tokens';

export type IsometricStackMaterial =
  | '4'
  | '57'
  | '67'
  | '8'
  | 'road-base'
  | 'crushed-concrete'
  | 'decomposed-granite'
  | 'washed-sand'
  | 'topsoil'
  | 'mulch'
  | 'subgrade-soil'
  | 'geotextile-fabric'
  | 'poured-concrete'
  | 'pavers';

export interface StackLayerSpec {
  readonly id: string;
  readonly material: IsometricStackMaterial;
  /** Visual thickness in isometric Z units (e.g. 5 for fabric, 12 for 1" sand, 36 for 6" base). */
  readonly thicknessZ: number;
  /** Concise right-rail callout label. */
  readonly label: string;
  readonly dotAccent?: 'accent' | 'blue' | 'ink';
  /** Optional override for leader Y position; auto-spaced when omitted. */
  readonly labelY?: number;
}

export interface StackBracketSpec {
  /** Inclusive layer index range spanned by the orange vertical dimension bracket. */
  readonly fromLayerIndex: number;
  readonly toLayerIndex: number;
  readonly label: string;
  readonly subLabel?: string;
}

export type SurfacePropKind = 'car-tire' | 'work-boots' | 'garden-rake' | 'none';

export interface IsometricLayerStackConfig {
  readonly id: string;
  readonly locale: Locale;
  readonly ariaLabel: string;
  /** Bottom-to-top ordered physical layers. */
  readonly layers: readonly StackLayerSpec[];
  readonly bracket?: StackBracketSpec;
  readonly showGrassVerge?: boolean;
  readonly showCarTire?: boolean;
  /** Human-scale editorial prop resting on the top surface (supersedes showCarTire when set). */
  readonly surfaceProp?: SurfacePropKind;
  readonly crownHeight?: number;
  readonly crownLabel?: string;
  readonly seedBase?: number;
}

export const LAYER_STACK_VIEWBOX_WIDTH = 380;
export const LAYER_STACK_VIEWBOX_HEIGHT = 296;
export const LAYER_STACK_FONT_PX = 15.5;

function faceFillsForMaterial(material: IsometricStackMaterial): {
  top: string;
  front: string;
  side: string;
} {
  switch (material) {
    case 'subgrade-soil':
      return { top: MINERAL_SHADES.soilTop, front: MINERAL_SHADES.soilFront, side: MINERAL_SHADES.soilSide };
    case 'topsoil':
      return { top: MINERAL_SHADES.topsoilSpeck, front: MINERAL_SHADES.topsoilBase, side: MINERAL_SHADES.topsoilDark };
    case 'geotextile-fabric':
      return { top: DIAGRAM_VARS.blue, front: DIAGRAM_VARS.blue, side: DIAGRAM_VARS.blue };
    case 'washed-sand':
      return { top: MINERAL_SHADES.sandLight, front: MINERAL_SHADES.sandBase, side: MINERAL_SHADES.sandGrain };
    case 'mulch':
      return { top: MINERAL_SHADES.mulchLight, front: MINERAL_SHADES.mulchBase, side: MINERAL_SHADES.mulchDark };
    case 'poured-concrete':
      return { top: MINERAL_SHADES.concreteTop, front: MINERAL_SHADES.concreteFront, side: MINERAL_SHADES.concreteSide };
    case 'pavers':
      return { top: MINERAL_SHADES.paverTop, front: MINERAL_SHADES.paverFront, side: MINERAL_SHADES.paverSide };
    case 'road-base':
    case 'crushed-concrete':
      return { top: MINERAL_SHADES.finesTop, front: MINERAL_SHADES.finesFront, side: MINERAL_SHADES.finesSide };
    case 'decomposed-granite':
      return { top: MINERAL_SHADES.dgLight, front: MINERAL_SHADES.dgBase, side: MINERAL_SHADES.dgSpeck };
    case '4':
    case '57':
    case '67':
    case '8':
      return { top: MINERAL_SHADES.stoneDark, front: MINERAL_SHADES.stoneDeep, side: MINERAL_SHADES.stoneVoid };
  }
}

function renderPaverJointLines(
  dx: number,
  dy: number,
  zBottom: number,
  zTop: number,
  origin: { readonly x: number; readonly y: number },
): string {
  const lines: string[] = [];
  // Running-bond paver grid across top plane + vertical joints on front/side faces
  const cols = 4;
  const rows = 3;
  for (let r = 1; r < rows; r++) {
    const py = (r / rows) * dy;
    const p1 = isoProject(0, py, zTop, origin);
    const p2 = isoProject(dx, py, zTop, origin);
    lines.push(`<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.2" opacity="0.75"/>`);
    // Side vertical joint
    const sBot = isoProject(dx, py, zBottom, origin);
    lines.push(`<line x1="${p2.x}" y1="${p2.y}" x2="${sBot.x}" y2="${sBot.y}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.2" opacity="0.75"/>`);
  }
  for (let r = 0; r < rows; r++) {
    const yA = (r / rows) * dy;
    const yB = ((r + 1) / rows) * dy;
    const offset = r % 2 === 0 ? 0 : dx / (cols * 2);
    for (let c = 1; c < cols; c++) {
      const px = (c / cols) * dx + offset;
      if (px <= 4 || px >= dx - 4) continue;
      const p1 = isoProject(px, yA, zTop, origin);
      const p2 = isoProject(px, yB, zTop, origin);
      lines.push(`<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.2" opacity="0.75"/>`);
      if (r === rows - 1) {
        const fBot = isoProject(px, dy, zBottom, origin);
        lines.push(`<line x1="${p2.x}" y1="${p2.y}" x2="${fBot.x}" y2="${fBot.y}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.2" opacity="0.75"/>`);
      }
    }
  }
  // Dark plastic/metal edge restraint tucked along the front-left paver border
  const edgeFace = pointsToPath([
    isoProject(-4, 0, zTop - 2, origin),
    isoProject(0, 0, zTop - 2, origin),
    isoProject(0, dy, zTop - 2, origin),
    isoProject(-4, dy, zTop - 2, origin),
  ]);
  lines.push(`<path d="${edgeFace}" fill="${DIAGRAM_VARS.ink}" opacity="0.85"/>`);
  return lines.join('');
}

/**
 * Renders a standalone Warm Isometric Field Guide SVG cutaway from any ordered layer stack.
 */
export function buildIsometricLayerStackSvg(config: IsometricLayerStackConfig): string {
  const {
    id,
    locale,
    ariaLabel,
    layers,
    bracket,
    showGrassVerge = true,
    showCarTire = false,
    surfaceProp,
    crownHeight = 0,
    crownLabel,
    seedBase = 100,
  } = config;
  const resolvedProp: SurfacePropKind = surfaceProp ?? (showCarTire ? 'car-tire' : 'none');

  const w = LAYER_STACK_VIEWBOX_WIDTH;
  const h = LAYER_STACK_VIEWBOX_HEIGHT;
  const origin = { x: 80, y: 174 };
  const dx = 98;
  const dy = 56;

  // Compute cumulative Z intervals bottom-to-top
  const zIntervals: Array<{ z0: number; z1: number }> = [];
  let cursor = 0;
  for (const layer of layers) {
    zIntervals.push({ z0: cursor, z1: cursor + layer.thicknessZ });
    cursor += layer.thicknessZ;
  }
  const totalZ = cursor;

  const vergeMarkup = showGrassVerge
    ? (() => {
        const vSlab = isoBoxPaths(-12, 0, Math.max(0, totalZ - 12), 12, dy, 10, origin);
        const blades: string[] = [];
        for (let i = 0; i < 5; i++) {
          const pt = isoProject(-8 + (i % 2) * 4, 8 + i * 10, totalZ - 2, origin);
          blades.push(
            `<path d="M${pt.x},${pt.y} L${roundCoord(pt.x - 2)},${roundCoord(pt.y - 6)} M${pt.x},${pt.y} L${roundCoord(pt.x + 2.5)},${roundCoord(pt.y - 5)}" stroke="${MINERAL_SHADES.vergeEdge}" stroke-width="1.3" stroke-linecap="round"/>`,
          );
        }
        return [
          '<g data-cue="grass-verge">',
          `<path d="${vSlab.top}" fill="${MINERAL_SHADES.vergeTop}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.5" stroke-linejoin="round"/>`,
          `<path d="${vSlab.left}" fill="${MINERAL_SHADES.vergeEdge}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.5" stroke-linejoin="round"/>`,
          blades.join(''),
          '</g>',
        ].join('');
      })()
    : '';

  const layerGroups = layers.map((layer, idx) => {
    const { z0, z1 } = zIntervals[idx];
    const isTop = idx === layers.length - 1;
    const fills = faceFillsForMaterial(layer.material);
    const inspectKey = `l${Math.min(idx, 5)}`;

    if (layer.material === 'geotextile-fabric') {
      const fSlab = isoBoxPaths(0, 0, z0, dx, dy, layer.thicknessZ, origin);
      const midZ = z0 + layer.thicknessZ / 2;
      const fl = isoProject(0, dy, midZ, origin);
      const fr = isoProject(dx, dy, midZ, origin);
      const br = isoProject(dx, 0, midZ, origin);
      const flap = pointsToPath([
        isoProject(10, dy, z1, origin),
        isoProject(28, dy, z1, origin),
        isoProject(28, dy + 5, z0, origin),
        isoProject(10, dy + 5, z0, origin),
      ]);
      return [
        `<g data-layer="${layer.id}" class="oa-inspect-layer" data-inspect-key="${inspectKey}">`,
        `<path d="${fSlab.left}" fill="${DIAGRAM_VARS.blue}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.5" stroke-linejoin="round"/>`,
        `<path d="${fSlab.right}" fill="${DIAGRAM_VARS.blue}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.5" stroke-linejoin="round"/>`,
        `<line x1="${fl.x}" y1="${fl.y}" x2="${fr.x}" y2="${fr.y}" stroke="${DIAGRAM_VARS.blueLight}" stroke-width="1.4" stroke-dasharray="5 3"/>`,
        `<line x1="${fr.x}" y1="${fr.y}" x2="${br.x}" y2="${br.y}" stroke="${DIAGRAM_VARS.blueLight}" stroke-width="1.4" stroke-dasharray="5 3"/>`,
        `<path d="${flap}" fill="${DIAGRAM_VARS.blue}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.3" stroke-linejoin="round"/>`,
        '</g>',
      ].join('');
    }

    if (isTop && crownHeight > 0 && layer.material !== 'pavers') {
      const cSlab = isoCrownedBoxPaths(0, 0, z0, dx, dy, layer.thicknessZ, crownHeight, origin);
      const grain = renderIsoLayerGrain({
        material: layer.material,
        x0: 0,
        y0: 0,
        z0,
        dx,
        dy,
        dz: layer.thicknessZ,
        origin,
        seed: seedBase + idx * 17,
        clipTopPath: cSlab.top,
        clipFrontPath: cSlab.frontLeft,
        clipSidePath: cSlab.frontRight,
        idPrefix: `${id}-l${idx}`,
        crownHeight,
      });
      return [
        `<g data-layer="${layer.id}" class="oa-inspect-layer" data-inspect-key="${inspectKey}">`,
        `<path d="${cSlab.top}" fill="${fills.top}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
        `<path d="${cSlab.frontLeft}" fill="${fills.front}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
        `<path d="${cSlab.frontRight}" fill="${fills.side}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
        grain,
        `<path d="${cSlab.top}" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
        `<path d="${cSlab.frontLeft}" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
        `<path d="${cSlab.frontRight}" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.9" stroke-linejoin="round"/>`,
        `<path d="${cSlab.crownRidgePath}" fill="none" stroke="${DIAGRAM_COLORS.accent}" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.9"/>`,
        '</g>',
      ].join('');
    }

    const slab = isoBoxPaths(0, 0, z0, dx, dy, layer.thicknessZ, origin);
    const grain = layer.material === 'pavers'
      ? renderPaverJointLines(dx, dy, z0, z1, origin)
      : renderIsoLayerGrain({
          material: layer.material,
          x0: 0,
          y0: 0,
          z0,
          dx,
          dy,
          dz: layer.thicknessZ,
          origin,
          seed: seedBase + idx * 17,
          clipTopPath: isTop ? slab.top : undefined,
          clipFrontPath: slab.left,
          clipSidePath: slab.right,
          idPrefix: `${id}-l${idx}`,
        });

    return [
      `<g data-layer="${layer.id}" class="oa-inspect-layer" data-inspect-key="${inspectKey}">`,
      isTop ? `<path d="${slab.top}" fill="${fills.top}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.8" stroke-linejoin="round"/>` : '',
      `<path d="${slab.left}" fill="${fills.front}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.8" stroke-linejoin="round"/>`,
      `<path d="${slab.right}" fill="${fills.side}" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.8" stroke-linejoin="round"/>`,
      grain,
      isTop ? `<path d="${slab.top}" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.8" stroke-linejoin="round"/>` : '',
      `<path d="${slab.left}" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.8" stroke-linejoin="round"/>`,
      `<path d="${slab.right}" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.8" stroke-linejoin="round"/>`,
      '</g>',
    ].join('');
  });

  // Human-scale prop resting on top surface (car tire, leather work boots, or garden rake)
  const propMarkup = (() => {
    if (resolvedProp === 'car-tire') {
      const pt = isoProject(crownHeight > 0 ? 22 : 46, crownHeight > 0 ? 22 : 28, totalZ + (crownHeight > 0 ? 4 : 0), origin);
      return renderCarTire({ x: pt.x, y: pt.y, scale: crownHeight > 0 ? 0.62 : 0.72 });
    }
    if (resolvedProp === 'work-boots') {
      const pt = isoProject(46, 30, totalZ, origin);
      return renderWorkBoots({ x: pt.x, y: pt.y, scale: 0.92 });
    }
    if (resolvedProp === 'garden-rake') {
      const pt = isoProject(56, 32, totalZ, origin);
      return renderGardenRake({ x: pt.x, y: pt.y, scale: 0.76, rotateDeg: 18 });
    }
    return '';
  })();

  // Optional crown runoff arrows
  const crownMarkup = crownHeight > 0 && crownLabel
    ? (() => {
        const peak = isoProject(dx * 0.56, dy * 0.58, totalZ + crownHeight + 4, origin);
        const leftEnd = isoProject(18, dy * 0.74, totalZ + 2, origin);
        const rightEnd = isoProject(dx - 8, dy * 0.46, totalZ + 2, origin);
        return renderCrownRunoffArrows({
          idPrefix: `${id}-crown`,
          peakX: peak.x,
          peakY: peak.y,
          leftEndX: leftEnd.x,
          leftEndY: leftEnd.y,
          rightEndX: rightEnd.x,
          rightEndY: rightEnd.y,
          label: crownLabel,
          showRaindrops: true,
          fontSize: LAYER_STACK_FONT_PX,
        });
      })()
    : '';

  // Optional orange vertical dimension bracket spanning a layer range
  const bracketMarkup = bracket
    ? (() => {
        const zBot = zIntervals[bracket.fromLayerIndex]?.z0 ?? 0;
        const zTop = zIntervals[bracket.toLayerIndex]?.z1 ?? totalZ;
        const topCorner = isoProject(dx, 0, zTop, origin);
        const botCorner = isoProject(dx, 0, zBot, origin);
        return renderDimensionBracket({
          orientation: 'vertical',
          x1: roundCoord(topCorner.x + 12),
          y1: topCorner.y,
          x2: roundCoord(botCorner.x + 12),
          y2: botCorner.y,
          label: bracket.label,
          subLabel: bracket.subLabel,
          labelSide: 'right',
          accent: 'accent',
          fontSize: 16,
          subFontSize: LAYER_STACK_FONT_PX,
          maxPillWidth: 182,
        });
      })()
    : '';

  // Leader callouts along right rail (`x = 192..374`), ordered top-to-bottom
  const topToBottom = layers.map((layer, idx) => ({ layer, idx })).reverse();
  const leaders = topToBottom
    .map(({ layer, idx }, orderIdx) => {
      const { z0, z1 } = zIntervals[idx];
      const midZ = (z0 + z1) / 2;
      const isTop = idx === layers.length - 1;
      const anchor = isTop
        ? isoProject(dx - 14, 14, z1, origin)
        : isoProject(dx, 16 + orderIdx * 6, midZ, origin);
      const targetY = layer.labelY ?? roundCoord(44 + orderIdx * 56);
      const dotFill = layer.dotAccent === 'accent'
        ? DIAGRAM_VARS.accent
        : layer.dotAccent === 'blue'
          ? DIAGRAM_VARS.blue
          : DIAGRAM_VARS.ink;
      const toX = 192;
      const elbowX = toX - 8;
      const inspectKey = `l${Math.min(idx, 5)}`;
      return [
        `<g data-callout="layer-leader" class="oa-inspect-callout" data-inspect-key="${inspectKey}">`,
        `<rect x="${elbowX}" y="${roundCoord(targetY - 12)}" width="186" height="24" fill="transparent"/>`,
        `<polyline points="${anchor.x},${anchor.y} ${elbowX},${targetY} ${toX},${targetY}" fill="none" stroke="${DIAGRAM_VARS.ink}" stroke-width="1.4" stroke-linejoin="round"/>`,
        `<circle cx="${anchor.x}" cy="${anchor.y}" r="3" fill="${dotFill}" stroke="${DIAGRAM_VARS.white}" stroke-width="1"/>`,
        `<text x="${toX + 5}" y="${targetY + 5}" font-family='${DIAGRAM_FONTS.body}' font-size="${LAYER_STACK_FONT_PX}" font-weight="600" fill="${DIAGRAM_VARS.ink}">${escapeSvgText(layer.label)}</text>`,
        '</g>',
      ].join('');
    })
    .join('');

  return [
    `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${escapeSvgText(ariaLabel)}" xmlns="http://www.w3.org/2000/svg" class="oa-diagram-svg" data-diagram="isometric-layer-stack" data-stack-id="${id}" data-locale="${locale}">`,
    `<rect x="0" y="0" width="${w}" height="${h}" fill="${DIAGRAM_VARS.paper}"/>`,
    `<rect x="0" y="0" width="${w}" height="96" fill="${DIAGRAM_VARS.white}" opacity="0.55"/>`,
    vergeMarkup,
    layerGroups.join(''),
    propMarkup,
    crownMarkup,
    bracketMarkup,
    leaders,
    '</svg>',
  ].join('');
}
