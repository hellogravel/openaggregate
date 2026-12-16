/**
 * Neutral design tokens and WCAG 2.1 contrast helpers for the OpenAggregate diagrams.
 * The default theme is deliberately unbranded so any supplier, agency or teacher can use it.
 * Every color is also exposed as a CSS custom property (--oa-*) so a page that inlines an
 * SVG can recolor it; standalone files fall back to the literal values below.
 */

export interface DiagramColorPalette {
  readonly accent: string;
  readonly accentDark: string;
  readonly paper: string;
  readonly panel: string;
  readonly rule: string;
  readonly clay: string;
  readonly inkSoft: string;
  readonly ink: string;
  readonly white: string;
  /** Neutral painted-steel body color for trucks and equipment (never a brand color). */
  readonly vehicle: string;
  readonly vehicleShade: string;
  readonly blue: string;
  readonly blueLight: string;
  readonly signalGreen: string;
  readonly signalGreenLight: string;
  readonly signalRed: string;
  readonly signalRedLight: string;
  readonly signalAmber: string;
  readonly signalAmberLight: string;
}

export const DIAGRAM_COLORS: DiagramColorPalette = {
  accent: '#1F9A8A',
  accentDark: '#167567',
  paper: '#F5F5F3',
  panel: '#E8E8E5',
  rule: '#CFCFCB',
  clay: '#9C9C97',
  inkSoft: '#5C5C59',
  ink: '#1B1B1A',
  white: '#FFFFFF',
  vehicle: '#D3D7DB',
  vehicleShade: '#AEB4BA',
  blue: '#3D5A73',
  blueLight: '#E6ECF1',
  signalGreen: '#3A7D44',
  signalGreenLight: '#EAF4EC',
  signalRed: '#C43A2F',
  signalRedLight: '#FCECEA',
  signalAmber: '#D4940A',
  signalAmberLight: '#FEF7E6',
};

/** CSS custom properties backed by literal fallbacks so SVGs render both in-page and standalone. */
export const DIAGRAM_VARS = {
  accent: `var(--oa-accent, ${DIAGRAM_COLORS.accent})`,
  accentDark: `var(--oa-accent-dark, ${DIAGRAM_COLORS.accentDark})`,
  paper: `var(--oa-paper, ${DIAGRAM_COLORS.paper})`,
  panel: `var(--oa-panel, ${DIAGRAM_COLORS.panel})`,
  rule: `var(--oa-rule, ${DIAGRAM_COLORS.rule})`,
  clay: `var(--oa-muted, ${DIAGRAM_COLORS.clay})`,
  inkSoft: `var(--color-inkSoft, ${DIAGRAM_COLORS.inkSoft})`,
  ink: `var(--oa-ink, ${DIAGRAM_COLORS.ink})`,
  white: DIAGRAM_COLORS.white,
  vehicle: `var(--oa-vehicle, ${DIAGRAM_COLORS.vehicle})`,
  vehicleShade: `var(--oa-vehicle-shade, ${DIAGRAM_COLORS.vehicleShade})`,
  blue: `var(--oa-blue, ${DIAGRAM_COLORS.blue})`,
  blueLight: `var(--oa-blue-light, ${DIAGRAM_COLORS.blueLight})`,
  signalGreen: `var(--oa-signal-green, ${DIAGRAM_COLORS.signalGreen})`,
  signalGreenLight: `var(--oa-signal-green-light, ${DIAGRAM_COLORS.signalGreenLight})`,
  signalRed: `var(--oa-signal-red, ${DIAGRAM_COLORS.signalRed})`,
  signalRedLight: `var(--oa-signal-red-light, ${DIAGRAM_COLORS.signalRedLight})`,
  signalAmber: `var(--oa-signal-amber, ${DIAGRAM_COLORS.signalAmber})`,
  signalAmberLight: `var(--oa-signal-amber-light, ${DIAGRAM_COLORS.signalAmberLight})`,
} as const;

/**
 * Mineral shading palette for 30-degree Warm Isometric Field Guide cutaway fills.
 * Used strictly for non-text physical material shading, never for UI copy or decoration.
 */
export const MINERAL_SHADES = {
  stoneLight: '#DCD6CD',
  stoneMid: '#C0B8AC',
  stoneDark: '#8E867C',
  stoneDeep: '#6B6560',
  stoneVoid: '#3D3732',
  finesTop: '#C9C0B3',
  finesFront: '#B0A596',
  finesSide: '#968A7B',
  finesSpeck: '#7A7065',
  pebbleWarm1: '#D8C7AE',
  pebbleWarm2: '#C3AB8C',
  pebbleWarm3: '#A8947C',
  pebbleWarm4: '#8C7D6E',
  pebbleHighlight: '#F1E8DA',
  soilTop: '#9A846B',
  soilFront: '#7D6852',
  soilSide: '#63513F',
  soilSoftFront: '#6A5846',
  soilSoftSide: '#524334',
  soilStrata: '#584736',
  concreteTop: '#E5E1D9',
  concreteFront: '#CFCAC0',
  concreteSide: '#B5AFA4',
  /** Muted sun-dried verge grass cue inside terrain cutaways only (never saturated UI green). */
  vergeTop: '#8C9172',
  vergeEdge: '#6E7358',
  /** Editorial metal/coin neutral tones for the 0.955" U.S. quarter. */
  coinRim: '#B9B3A9',
  coinFaceLight: '#ECE8E1',
  coinFaceMid: '#CFC9BF',
  coinFaceDark: '#8D877E',
  /** House siding warm mineral neutrals. */
  sidingLight: '#F3EFE7',
  sidingShadow: '#DDD6CA',
  /** Tire rubber tones. */
  tireDark: '#2A2623',
  tireMid: '#433E39',
  tireRim: '#D8D2C8',
  /** Expanded catalog materials: washed sand, topsoil, mulch, decomposed granite, crushed concrete, pavers. */
  sandBase: '#DFCBA7',
  sandLight: '#EFE0C4',
  sandGrain: '#B99F76',
  topsoilBase: '#574637',
  topsoilDark: '#3E3126',
  topsoilSpeck: '#7A6450',
  mulchBase: '#6B4832',
  mulchLight: '#8E6246',
  mulchDark: '#472E1E',
  dgBase: '#D1BC99',
  dgLight: '#E5D5B9',
  dgSpeck: '#9B8564',
  crushedConcreteLight: '#E4E0D8',
  crushedConcreteMid: '#C9C4BA',
  crushedConcreteFines: '#D7D2C8',
  paverTop: '#C9B39B',
  paverFront: '#B0987F',
  paverSide: '#947E68',
  blockTop: '#D2C9BC',
  blockFront: '#B8AEA0',
  blockSide: '#9B9183',
} as const;

export const DIAGRAM_FONTS = {
  display: 'var(--oa-font-display, Inter, "Helvetica Neue", Arial, ui-sans-serif, system-ui, sans-serif)',
  body: 'var(--oa-font-body, Inter, "Helvetica Neue", Arial, ui-sans-serif, system-ui, sans-serif)',
  mono: 'var(--oa-font-mono, "DejaVu Sans Mono", Menlo, Consolas, ui-monospace, monospace)',
} as const;

export interface RgbColor {
  readonly r: number;
  readonly g: number;
  readonly b: number;
}

export function hexToRgb(hex: string): RgbColor {
  const clean = hex.trim().replace(/^#/, '');
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

function linearizeChannel(channel255: number): number {
  const s = channel255 / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

/** WCAG 2.1 relative luminance in [0, 1]. */
export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * linearizeChannel(r) + 0.7152 * linearizeChannel(g) + 0.0722 * linearizeChannel(b);
}

/** WCAG 2.1 contrast ratio in [1, 21]. */
export function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = relativeLuminance(foregroundHex);
  const l2 = relativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * True if foreground/background meets WCAG 2.1 AA:
 * 4.5:1 for normal text, 3.0:1 for large text (18.66px+ bold or 24px+ regular) and UI graphics.
 */
export function meetsWcagAA(
  foregroundHex: string,
  backgroundHex: string,
  options: { largeText?: boolean } = {},
): boolean {
  const floor = options.largeText ? 3.0 : 4.5;
  return contrastRatio(foregroundHex, backgroundHex) >= floor;
}

/**
 * Approved accessible text + surface pairs enforced across the diagram kit.
 * Never place clay (muted) or accent small text on paper, panel, or white.
 */
export interface TextSurfacePair {
  readonly id: string;
  readonly fg: string;
  readonly bg: string;
  readonly largeText?: boolean;
}

export const APPROVED_DIAGRAM_TEXT_PAIRS: readonly TextSurfacePair[] = [
  { id: 'ink-on-paper', fg: DIAGRAM_COLORS.ink, bg: DIAGRAM_COLORS.paper },
  { id: 'ink-on-white', fg: DIAGRAM_COLORS.ink, bg: DIAGRAM_COLORS.white },
  { id: 'ink-on-panel', fg: DIAGRAM_COLORS.ink, bg: DIAGRAM_COLORS.panel },
  { id: 'inkSoft-on-paper', fg: DIAGRAM_COLORS.inkSoft, bg: DIAGRAM_COLORS.paper },
  { id: 'inkSoft-on-white', fg: DIAGRAM_COLORS.inkSoft, bg: DIAGRAM_COLORS.white },
  { id: 'inkSoft-on-panel', fg: DIAGRAM_COLORS.inkSoft, bg: DIAGRAM_COLORS.panel },
  { id: 'white-on-ink', fg: DIAGRAM_COLORS.white, bg: DIAGRAM_COLORS.ink },
  { id: 'paper-on-ink', fg: DIAGRAM_COLORS.paper, bg: DIAGRAM_COLORS.ink },
  { id: 'rule-on-ink', fg: DIAGRAM_COLORS.rule, bg: DIAGRAM_COLORS.ink },
  { id: 'accent-on-ink', fg: DIAGRAM_COLORS.accent, bg: DIAGRAM_COLORS.ink },
  { id: 'ink-on-accent', fg: DIAGRAM_COLORS.ink, bg: DIAGRAM_COLORS.accent },
  { id: 'white-on-signal-green', fg: DIAGRAM_COLORS.white, bg: DIAGRAM_COLORS.signalGreen },
  { id: 'white-on-signal-red', fg: DIAGRAM_COLORS.white, bg: DIAGRAM_COLORS.signalRed },
  { id: 'white-on-core-blue', fg: DIAGRAM_COLORS.white, bg: DIAGRAM_COLORS.blue },
  { id: 'signal-green-on-white', fg: DIAGRAM_COLORS.signalGreen, bg: DIAGRAM_COLORS.white },
  { id: 'signal-green-on-paper', fg: DIAGRAM_COLORS.signalGreen, bg: DIAGRAM_COLORS.paper },
  { id: 'signal-red-on-white', fg: DIAGRAM_COLORS.signalRed, bg: DIAGRAM_COLORS.white },
  { id: 'signal-red-on-paper', fg: DIAGRAM_COLORS.signalRed, bg: DIAGRAM_COLORS.paper },
];
