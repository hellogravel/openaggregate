/**
 * Builds the OpenAggregate download gallery: every diagram and material texture as a
 * standalone, optimized SVG and a PNG, in English and Spanish, each with the credit line
 * drawn into the picture and written into its metadata.
 *
 *   npm run build:gallery -w @openaggregate/diagrams
 *
 * Output goes to <repo>/gallery/: files/*.svg, files/*.png, manifest.json and index.html.
 */

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import { optimize } from 'svgo';
import {
  DIAGRAM_COLORS,
  DIAGRAM_FONTS,
  DEFAULT_ART,
  LIFE_SIZE_PX_PER_IN,
  MATERIAL_ART,
  NO_PARTICLE_PICTURE,
  STATIC_DIAGRAM_IDS,
  getDiagramLabels,
  illustrativeTexture,
  pickBand,
  recordDisplayName,
  renderBackyardShovel,
  renderBandPatch,
  renderPowderPatch,
  textureFromBand,
  renderCarTire,
  renderCrownRunoffArrows,
  renderDimensionBracket,
  renderDumpTruckEnvelope,
  renderGardenRake,
  renderHouseFoundation,
  renderMaterialPatch,
  renderPerforatedDrainPipe,
  renderPickupTruck,
  renderScaleBar,
  renderUsDime,
  renderUsQuarter,
  renderWorkBoots,
  resolveDiagram,
  type MaterialRecord,
  type MaterialTextureId,
  type PickedBand,
  type RecordSieve,
  type ScaleTier,
  type ResolvedDiagramFigure,
} from '../src/index';
import type { Locale } from '../src/locale';
import { renderGalleryPage } from './gallery-page';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '../../..');
const OUT = join(REPO, 'gallery');
const FILES = join(OUT, 'files');
const LOCALES: readonly Locale[] = ['en', 'es'];

export const CREDIT_LINE = 'OpenAggregate (openaggregate.org)';
export const LICENSE_NAME = 'CC BY 4.0';
export const LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/';
const SITE_URL = 'https://openaggregate.org';

const UI = {
  en: {
    illustrative: 'Illustrative, not engineering. The state or project spec prevails.',
    texturesTitle: 'Material textures at true scale',
    primitivesTitle: 'Scale references',
    propsTitle: 'Trucks and props',
  },
  es: {
    illustrative: 'Ilustrativo, no es ingeniería. Prevalece la especificación del estado o del proyecto.',
    texturesTitle: 'Texturas de materiales a escala real',
    primitivesTitle: 'Referencias de escala',
    propsTitle: 'Camiones y accesorios',
  },
} as const;

// ---------------------------------------------------------------------------------------------
// Text helpers

const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Greedy word wrap using an average glyph width; good enough for Inter and Helvetica. */
function wrap(text: string, maxWidth: number, fontSize: number, factor = 0.52): string[] {
  const maxChars = Math.max(10, Math.floor(maxWidth / (fontSize * factor)));
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    if (!word) continue;
    if ((line ? `${line} ${word}` : word).length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function textBlock(
  lines: readonly string[],
  x: number,
  y: number,
  opts: { size: number; lead?: number; weight?: number; fill?: string; family?: string; upper?: boolean },
): string {
  const lead = opts.lead ?? Math.round(opts.size * 1.35);
  return lines
    .map((l, i) => `<text x="${x}" y="${y + i * lead}" font-family='${opts.family ?? DIAGRAM_FONTS.body}' font-size="${opts.size}"${opts.weight ? ` font-weight="${opts.weight}"` : ''} fill="${opts.fill ?? DIAGRAM_COLORS.ink}"${opts.upper ? ' letter-spacing="0.6"' : ''}>${esc(opts.upper ? l.toUpperCase() : l)}</text>`)
    .join('');
}

let clipCounter = 0;

/**
 * Places a generated panel at (x, y). The panel's outer <svg> becomes a translated, clipped <g>,
 * because nested <svg> elements import badly into Illustrator, PowerPoint and Google Slides.
 */
function place(svg: string, x: number, y: number, w: number, h: number): string {
  const open = /^<svg\b[^>]*>/.exec(svg);
  if (!open || !svg.endsWith('</svg>')) throw new Error('place() expects a single <svg> element');
  const vb = /viewBox="([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"/.exec(open[0]);
  const [vx, vy, vw, vh] = vb ? vb.slice(1).map(Number) : [0, 0, w, h];
  const sx = w / vw;
  const sy = h / vh;
  const id = `oa-clip-${++clipCounter}`;
  const inner = svg.slice(open[0].length, -'</svg>'.length);
  const scale = sx === 1 && sy === 1 ? '' : ` scale(${sx} ${sy})`;
  const shift = vx === 0 && vy === 0 ? '' : ` translate(${-vx} ${-vy})`;
  return `<clipPath id="${id}"><rect x="${vx}" y="${vy}" width="${vw}" height="${vh}"/></clipPath>`
    + `<g transform="translate(${x} ${y})${scale}${shift}"><g clip-path="url(#${id})">${inner}</g></g>`;
}

// ---------------------------------------------------------------------------------------------
// Figure composition

interface Composed {
  readonly svg: string;
  readonly width: number;
  readonly height: number;
}

const PAD = 24;
const GAP = 16;

function header(title: string, width: number): { svg: string; height: number } {
  const lines = wrap(title, width - PAD * 2, 22, 0.55);
  return {
    svg: textBlock(lines, PAD, PAD + 22, { size: 22, weight: 700, family: DIAGRAM_FONTS.display, lead: 28 }),
    height: PAD + lines.length * 28 + 10,
  };
}

function footer(caption: string, locale: Locale, width: number, y: number): { svg: string; height: number } {
  const inner = width - PAD * 2;
  const capLines = wrap(caption, inner, 13);
  const illLines = wrap(UI[locale].illustrative, inner, 12);
  const capSvg = textBlock(capLines, PAD, y + 22, { size: 13, fill: DIAGRAM_COLORS.inkSoft, lead: 18 });
  let cy = y + 22 + capLines.length * 18;
  const illSvg = textBlock(illLines, PAD, cy + 2, { size: 12, fill: DIAGRAM_COLORS.inkSoft, lead: 16 });
  cy += illLines.length * 16 + 10;
  const credit = `${CREDIT_LINE} · ${LICENSE_NAME}`;
  // 0.62 em per character covers 600-weight text in the system fallback fonts, which run wider
  // than Inter; when the line might not fit, the license goes on a second line.
  const creditLines = credit.length * 12 * 0.62 > inner ? [CREDIT_LINE, LICENSE_NAME] : [credit];
  const creditSvg = [
    `<line x1="${PAD}" y1="${cy}" x2="${width - PAD}" y2="${cy}" stroke="${DIAGRAM_COLORS.rule}" stroke-width="1"/>`,
    `<text x="${PAD}" y="${cy + 20}" font-family='${DIAGRAM_FONTS.body}' font-size="12" font-weight="600" fill="${DIAGRAM_COLORS.ink}" data-credit="">${creditLines
      .map((l, i) => `<tspan x="${PAD}" dy="${i === 0 ? 0 : 16}">${esc(l)}</tspan>`)
      .join('')}</text>`,
  ].join('');
  return {
    svg: `<line x1="${PAD}" y1="${y + 4}" x2="${width - PAD}" y2="${y + 4}" stroke="${DIAGRAM_COLORS.rule}" stroke-width="1"/>${capSvg}${illSvg}${creditSvg}`,
    height: cy + 20 + (creditLines.length - 1) * 16 + PAD - y,
  };
}

function frame(inner: string, width: number, height: number, title: string, desc: string, id: string): string {
  const metadata = [
    '<metadata>',
    '<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:cc="http://creativecommons.org/ns#">',
    `<cc:Work rdf:about="${SITE_URL}/gallery/#${esc(id)}">`,
    `<dc:title>${esc(title)}</dc:title>`,
    `<dc:creator>${esc(CREDIT_LINE)}</dc:creator>`,
    '<dc:publisher>Hello Gravel (maintainer)</dc:publisher>',
    `<dc:rights>${esc(`${CREDIT_LINE}. Licensed ${LICENSE_NAME}: ${LICENSE_URL}`)}</dc:rights>`,
    `<dc:source>${SITE_URL}</dc:source>`,
    `<cc:license rdf:resource="${LICENSE_URL}"/>`,
    `<cc:attributionName>${esc(CREDIT_LINE)}</cc:attributionName>`,
    '</cc:Work>',
    '</rdf:RDF>',
    '</metadata>',
  ].join('');
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="${id}-t ${id}-d">`,
    `<title id="${id}-t">${esc(title)}</title>`,
    `<desc id="${id}-d">${esc(desc)} ${esc(CREDIT_LINE)}, ${LICENSE_NAME}.</desc>`,
    metadata,
    `<rect width="${width}" height="${height}" fill="${DIAGRAM_COLORS.white}"/>`,
    inner,
    '</svg>',
  ].join('');
}

function composeFigure(d: ResolvedDiagramFigure, locale: Locale, fileId: string): Composed {
  const items = d.panels ?? d.cards ?? [];
  const cols = Math.min(d.columns, items.length);
  const cellW = Math.max(...items.map((p) => p.viewBoxWidth));
  const width = PAD * 2 + cols * cellW + (cols - 1) * GAP;
  const head = header(d.title, width);
  const parts: string[] = [head.svg];
  let y = head.height;

  const rows = Math.ceil(items.length / cols);
  for (let r = 0; r < rows; r++) {
    const rowItems = items.slice(r * cols, r * cols + cols);
    let rowH = 0;
    rowItems.forEach((item, i) => {
      const x = PAD + i * (cellW + GAP);
      if ('eyebrow' in item) {
        // Field-guide panel: eyebrow, heading, picture, footer note, inside a light card.
        const headLines = wrap(item.heading, cellW - 24, 15, 0.56);
        const footLines = wrap(item.footerNote, cellW - 24, 13);
        const topH = 22 + headLines.length * 20 + 8;
        const footH = footLines.length * 18 + 18;
        const h = topH + item.viewBoxHeight + footH;
        parts.push(
          `<rect x="${x + 0.5}" y="${y + 0.5}" width="${cellW - 1}" height="${h - 1}" rx="8" fill="${DIAGRAM_COLORS.paper}" stroke="${DIAGRAM_COLORS.rule}"/>`,
          textBlock([item.eyebrow], x + 12, y + 18, { size: 11, weight: 600, family: DIAGRAM_FONTS.mono, fill: DIAGRAM_COLORS.inkSoft, upper: true }),
          textBlock(headLines, x + 12, y + 38, { size: 15, weight: 700, family: DIAGRAM_FONTS.display, lead: 20 }),
          place(item.svg, x, y + topH, item.viewBoxWidth, item.viewBoxHeight),
          textBlock(footLines, x + 12, y + topH + item.viewBoxHeight + 18, { size: 13, fill: DIAGRAM_COLORS.inkSoft, lead: 18 }),
        );
        rowH = Math.max(rowH, h);
      } else {
        parts.push(place(item.svg, x, y, item.viewBoxWidth, item.viewBoxHeight));
        rowH = Math.max(rowH, item.viewBoxHeight);
      }
    });
    y += rowH + GAP;
  }

  const foot = footer(d.caption, locale, width, y - GAP + 8);
  parts.push(foot.svg);
  const height = y - GAP + 8 + foot.height;
  return { svg: frame(parts.join(''), width, height, d.title, d.ariaLabel, fileId), width, height };
}

// ---------------------------------------------------------------------------------------------
// Texture swatches (the 15 materials)

interface SwatchDef {
  readonly id: MaterialTextureId;
  readonly name: Record<Locale, string>;
  readonly note: Record<Locale, string>;
  readonly showScale: boolean;
  readonly seed: number;
}

/** Size notes restate the nominal ranges in specs.ts; trade products name the state band they are drawn with. See gallery/SOURCES.md. */
const SWATCHES: readonly SwatchDef[] = [
  { id: '4', name: { en: '#4 stone', es: 'Piedra #4' }, note: { en: 'Clean, angular. 3/4" to 1 1/2" nominal', es: 'Limpia, angular. 3/4" a 1 1/2" nominal' }, showScale: true, seed: 401 },
  { id: '57', name: { en: '#57 stone', es: 'Piedra #57' }, note: { en: 'Clean, angular. No. 4 sieve to 1" nominal', es: 'Limpia, angular. Tamiz No. 4 a 1" nominal' }, showScale: true, seed: 571 },
  { id: '67', name: { en: '#67 stone', es: 'Piedra #67' }, note: { en: 'Clean, angular. No. 4 sieve to 3/4" nominal', es: 'Limpia, angular. Tamiz No. 4 a 3/4" nominal' }, showScale: true, seed: 671 },
  { id: '8', name: { en: '#8 stone', es: 'Piedra #8' }, note: { en: 'Clean, angular. No. 8 sieve to 3/8" nominal', es: 'Limpia, angular. Tamiz No. 8 a 3/8" nominal' }, showScale: true, seed: 801 },
  { id: 'road-base', name: { en: 'Dense-graded base', es: 'Base de granulometría densa' }, note: { en: 'Angular, up to 3/4" with fines', es: 'Angular, hasta 3/4" con finos' }, showScale: true, seed: 901 },
  { id: 'pea-gravel', name: { en: 'Pea gravel', es: 'Gravilla redonda' }, note: { en: 'Rounded. Drawn with the No. 8 band', es: 'Redonda. Dibujada con la banda No. 8' }, showScale: true, seed: 902 },
  { id: 'river-rock', name: { en: 'River rock', es: 'Piedra de río' }, note: { en: 'Rounded. Drawn with the No. 4 band', es: 'Redonda. Dibujada con la banda No. 4' }, showScale: true, seed: 903 },
  { id: 'crushed-concrete', name: { en: 'Crushed concrete', es: 'Concreto triturado' }, note: { en: 'Recycled. Drawn with the dense-graded band', es: 'Reciclado. Dibujado con la banda de base densa' }, showScale: true, seed: 907 },
  { id: 'decomposed-granite', name: { en: 'Decomposed granite', es: 'Granito descompuesto' }, note: { en: 'Fines. Drawn with the No. 10 band', es: 'Con finos. Dibujado con la banda No. 10' }, showScale: true, seed: 908 },
  { id: 'washed-sand', name: { en: 'Washed sand', es: 'Arena lavada' }, note: { en: 'Bedding sand', es: 'Arena de asiento' }, showScale: false, seed: 909 },
  { id: 'topsoil', name: { en: 'Screened topsoil', es: 'Tierra negra cernida' }, note: { en: 'Dark organic loam', es: 'Marga orgánica oscura' }, showScale: false, seed: 910 },
  { id: 'mulch', name: { en: 'Shredded mulch', es: 'Mantillo triturado' }, note: { en: 'Bark fiber', es: 'Fibra de corteza' }, showScale: false, seed: 911 },
  { id: 'subgrade-soil', name: { en: 'Subgrade soil', es: 'Suelo de subrasante' }, note: { en: 'Native soil in section', es: 'Suelo natural en corte' }, showScale: false, seed: 904 },
  { id: 'geotextile-fabric', name: { en: 'Geotextile fabric', es: 'Tela geotextil' }, note: { en: 'Separation layer', es: 'Capa de separación' }, showScale: false, seed: 905 },
  { id: 'poured-concrete', name: { en: 'Poured concrete', es: 'Concreto colado' }, note: { en: 'Slab or footing in section', es: 'Losa o zapata en corte' }, showScale: false, seed: 906 },
];

const SW_W = 360;
const SW_H = 240;
const SW_PX_PER_IN = 68;

function composeSwatch(s: SwatchDef, locale: Locale, fileId: string): Composed {
  const prim = getDiagramLabels(locale).primitives;
  const patch = renderMaterialPatch(s.id, {
    idPrefix: `${fileId}-p`,
    rect: { x: 0, y: 0, width: SW_W, height: SW_H },
    pxPerInch: SW_PX_PER_IN,
    seed: s.seed,
  });
  const scale = s.showScale
    ? renderScaleBar({ x: 14, y: 14, pxPerInch: SW_PX_PER_IN, inches: 1, label: prim.oneInchShort, fontSize: 13, darkBacking: true })
      + renderUsQuarter({ idPrefix: `${fileId}-q`, cx: SW_W - 56, cy: 58, pxPerInch: SW_PX_PER_IN, label: '0.955"', fontSize: 13 })
    : '';
  const width = SW_W + PAD * 2;
  const title = s.name[locale];
  const head = header(title, width);
  const noteY = head.height + SW_H + 22;
  const inner = [
    head.svg,
    place(`<svg viewBox="0 0 ${SW_W} ${SW_H}">${patch}${scale}</svg>`, PAD, head.height, SW_W, SW_H),
    textBlock([s.note[locale]], PAD, noteY, { size: 14, fill: DIAGRAM_COLORS.inkSoft }),
  ].join('');
  const scaleNote = s.showScale
    ? (locale === 'en' ? 'Shown at true scale beside a U.S. quarter (0.955 in) and a 1 in bar when printed at 68 px per inch.' : 'A escala real junto a una moneda de 25 centavos (0.955 pulg) y una barra de 1 pulg, impreso a 68 px por pulgada.')
    : (locale === 'en' ? 'Texture for cutaway diagrams. Not to scale.' : 'Textura para diagramas en corte. Sin escala.');
  const foot = footer(scaleNote, locale, width, noteY + 6);
  const height = noteY + 6 + foot.height;
  return {
    svg: frame(inner + foot.svg, width, height, `${title}: ${s.note[locale]}`, title, fileId),
    width,
    height,
  };
}

// ---------------------------------------------------------------------------------------------
// Pictures drawn from the material records (data/materials/*.json)

export function loadRecords(): { records: MaterialRecord[]; sieves: Map<string, RecordSieve> } {
  const dir = join(REPO, 'data/materials');
  const records = readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')) as MaterialRecord);
  const sieveFile = JSON.parse(readFileSync(join(REPO, 'data/sieves.json'), 'utf8')) as { sieves: RecordSieve[] };
  return { records, sieves: new Map(sieveFile.sieves.map((s) => [s.id, s])) };
}

/** Records whose page already has a gallery texture drawn with a named borrowed band. */
export const BORROWED_BAND_TEXTURE: Readonly<Record<string, string>> = {
  'pea-gravel': 'texture-pea-gravel',
  'river-rock': 'texture-river-rock',
  'decomposed-granite': 'texture-decomposed-granite',
  'recycled-concrete-aggregate': 'texture-crushed-concrete',
};

const SCALE_CUE: Readonly<Record<ScaleTier, { inches: number; label: string; coin: boolean; note: Record<Locale, string> }>> = {
  272: {
    inches: 0.25,
    label: '1/4 in',
    coin: false,
    note: { en: 'Drawn at four times life size: the bar is 1/4 in.', es: 'Dibujado a cuatro veces el tamaño real: la barra mide 1/4 pulg.' },
  },
  68: {
    inches: 1,
    label: '1 in',
    coin: true,
    note: {
      en: 'Shown at true scale beside a U.S. quarter (0.955 in) and a 1 in bar when printed at 68 px per inch.',
      es: 'A escala real junto a una moneda de 25 centavos (0.955 pulg) y una barra de 1 pulg, impreso a 68 px por pulgada.',
    },
  },
  34: {
    inches: 2,
    label: '2 in',
    coin: true,
    note: {
      en: 'Drawn at half size: the bar is 2 in and the coin is a U.S. quarter (0.955 in).',
      es: 'Dibujado a la mitad del tamaño real: la barra mide 2 pulg y la moneda es de 25 centavos (0.955 pulg).',
    },
  },
  17: {
    inches: 4,
    label: '4 in',
    coin: false,
    note: { en: 'Drawn at one quarter of life size: the bar is 4 in.', es: 'Dibujado a un cuarto del tamaño real: la barra mide 4 pulg.' },
  },
};

const RECORD_UI = {
  en: {
    band: (b: PickedBand) => `Band: ${b.spec.designation}, ${b.spec.agency}`,
    source: (b: PickedBand) => `Source: ${b.spec.agency}, ${b.gradation.citation.locator}. Other agencies print other bands.`,
    powder: 'Too fine to draw grain by grain, so it is shown as powder with no scale.',
    illustrative: 'Illustrative texture. Not to scale.',
    noSize: 'No size is stated: the record has no agency band that can be drawn yet.',
    chartTitle: 'Stone size numbers at one scale',
    chartCaption: 'Every patch is drawn at half size from one agency band; the bar on the first patch is 2 in. A bigger number means smaller stone.',
    chartNoBand: 'No public band read yet',
  },
  es: {
    band: (b: PickedBand) => `Banda: ${b.spec.designation}, ${b.spec.agency}`,
    source: (b: PickedBand) => `Fuente: ${b.spec.agency}, ${b.gradation.citation.locator}. Otras agencias publican otras bandas.`,
    powder: 'Demasiado fino para dibujar grano por grano; se muestra como polvo, sin escala.',
    illustrative: 'Textura ilustrativa. Sin escala.',
    noSize: 'No se indica tamaño: el registro aún no tiene una banda de una agencia que se pueda dibujar.',
    chartTitle: 'Números de tamaño de piedra a una misma escala',
    chartCaption: 'Cada muestra está dibujada a la mitad del tamaño real con la banda de una agencia; la barra de la primera muestra mide 2 pulg. Un número mayor indica piedra más pequeña.',
    chartNoBand: 'Aún sin banda pública leída',
  },
} as const;

function seedOf(id: string): number {
  let h = 7;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 100000;
  return 1000 + h;
}

interface RecordPicture {
  readonly composed: Composed;
  readonly title: string;
  readonly description: string;
  readonly kind: 'band' | 'powder' | 'illustrative';
}

/** One material picture: a patch, the band it was drawn from (or a no-size label), and the credit. */
export function composeRecordPicture(
  record: MaterialRecord,
  sieves: Map<string, RecordSieve>,
  locale: Locale,
  fileId: string,
  opts: { specKey?: string; title?: string } = {},
): RecordPicture | undefined {
  const art = MATERIAL_ART[record.id] ?? DEFAULT_ART;
  const ui = RECORD_UI[locale];
  const title = opts.title ?? (locale === 'es' && art.es ? art.es : recordDisplayName(record));
  const picked = pickBand(record, opts.specKey);
  const tex = picked ? textureFromBand(record.id, picked.gradation, sieves, art) : undefined;
  if (opts.specKey && !tex) return undefined;
  const rect = { x: 0, y: 0, width: SW_W, height: SW_H };
  const seed = seedOf(fileId.replace(/-(en|es)$/, ''));

  let art2: string;
  let note: string;
  let caption: string;
  let kind: RecordPicture['kind'];
  if (picked && tex && !tex.powder) {
    const cue = SCALE_CUE[tex.pxPerInch];
    art2 = renderBandPatch(tex.spec, { idPrefix: `${fileId}-p`, rect, pxPerInch: tex.pxPerInch, seed })
      + renderScaleBar({ x: 14, y: 14, pxPerInch: tex.pxPerInch, inches: cue.inches, label: cue.label, fontSize: 13, darkBacking: true })
      + (cue.coin ? renderUsQuarter({ idPrefix: `${fileId}-q`, cx: SW_W - 56, cy: 58, pxPerInch: tex.pxPerInch, label: tex.pxPerInch === LIFE_SIZE_PX_PER_IN ? '0.955"' : undefined, fontSize: 13 }) : '');
    note = ui.band(picked);
    caption = `${cue.note[locale]} ${ui.source(picked)}`;
    kind = 'band';
  } else if (picked && tex) {
    art2 = renderPowderPatch({ idPrefix: `${fileId}-p`, rect, pxPerInch: LIFE_SIZE_PX_PER_IN, seed }, art.tone);
    note = ui.band(picked);
    caption = `${ui.powder} ${ui.source(picked)}`;
    kind = 'powder';
  } else {
    art2 = renderBandPatch(illustrativeTexture(record.id, art), { idPrefix: `${fileId}-p`, rect, pxPerInch: LIFE_SIZE_PX_PER_IN, seed });
    note = ui.illustrative;
    caption = ui.noSize;
    kind = 'illustrative';
  }

  const width = SW_W + PAD * 2;
  const head = header(title, width);
  const noteLines = wrap(note, SW_W, 14);
  const noteY = head.height + SW_H + 22;
  const afterNote = noteY + (noteLines.length - 1) * 19;
  const inner = [
    head.svg,
    place(`<svg viewBox="0 0 ${SW_W} ${SW_H}">${art2}</svg>`, PAD, head.height, SW_W, SW_H),
    textBlock(noteLines, PAD, noteY, { size: 14, fill: DIAGRAM_COLORS.inkSoft, lead: 19 }),
  ].join('');
  const foot = footer(caption, locale, width, afterNote + 6);
  const height = afterNote + 6 + foot.height;
  return {
    composed: { svg: frame(inner + foot.svg, width, height, `${title}. ${note}`, `${title}. ${caption}`, fileId), width, height },
    title,
    description: `${note}. ${caption}`,
    kind,
  };
}

const SIZE_CHART_ORDER = ['1', '2', '3', '357', '4', '467', '5', '56', '57', '6', '67', '68', '7', '78', '8', '89', '9'];
const CHART_PX_PER_IN: ScaleTier = 34;

/** Every standard size number side by side at one scale, each from one agency band. */
export function composeSizeChart(records: readonly MaterialRecord[], sieves: Map<string, RecordSieve>, locale: Locale, fileId: string): { composed: Composed; title: string; description: string } {
  const ui = RECORD_UI[locale];
  const CW = 196;
  const CH = 118;
  const LABEL_H = 44;
  const COLS = 4;
  const width = PAD * 2 + COLS * CW + (COLS - 1) * GAP;
  const head = header(ui.chartTitle, width);
  const parts: string[] = [head.svg];
  const agencies = new Map<string, string[]>();
  SIZE_CHART_ORDER.forEach((n, i) => {
    const record = records.find((r) => r.id === `${n}-stone`);
    if (!record) throw new Error(`No record for size ${n}`);
    const x = PAD + (i % COLS) * (CW + GAP);
    const y = head.height + Math.floor(i / COLS) * (CH + LABEL_H + GAP);
    const picked = pickBand(record);
    const tex = picked ? textureFromBand(record.id, picked.gradation, sieves, MATERIAL_ART[record.id] ?? DEFAULT_ART) : undefined;
    const rect = { x: 0, y: 0, width: CW, height: CH };
    let patch: string;
    let sub: string;
    if (picked && tex) {
      patch = renderBandPatch(tex.spec, { idPrefix: `${fileId}-${n}`, rect, pxPerInch: CHART_PX_PER_IN, seed: seedOf(`chart-${n}`) })
        + (i === 0 ? renderScaleBar({ x: 8, y: 8, pxPerInch: CHART_PX_PER_IN, inches: 2, label: '2 in', fontSize: 12, darkBacking: true }) : '');
      sub = `${picked.spec.designation}, ${picked.spec.jurisdiction.replace('US-', '')}`;
      const key = `${picked.spec.agency}, ${picked.gradation.citation.locator.replace(/,? row [^ ,(]+/, '')}`;
      agencies.set(key, [...(agencies.get(key) ?? []), `#${n}`]);
    } else {
      patch = `<rect width="${CW}" height="${CH}" fill="${DIAGRAM_COLORS.paper}" stroke="${DIAGRAM_COLORS.rule}"/>`;
      sub = ui.chartNoBand;
    }
    parts.push(
      place(`<svg viewBox="0 0 ${CW} ${CH}">${patch}</svg>`, x, y, CW, CH),
      textBlock([`#${n}`], x, y + CH + 20, { size: 15, weight: 700, family: DIAGRAM_FONTS.display }),
      textBlock([sub], x, y + CH + 37, { size: 12, fill: DIAGRAM_COLORS.inkSoft }),
    );
  });
  const rows = Math.ceil(SIZE_CHART_ORDER.length / COLS);
  const bottom = head.height + rows * (CH + LABEL_H + GAP) - GAP;
  const sources = [...agencies.entries()].map(([k, sizes]) => `${sizes.join(', ')}: ${k}`).join('. ');
  const caption = `${ui.chartCaption} ${locale === 'en' ? 'Sources' : 'Fuentes'}: ${sources}.`;
  const foot = footer(caption, locale, width, bottom + 8);
  const height = bottom + 8 + foot.height;
  return {
    composed: { svg: frame(parts.join('') + foot.svg, width, height, ui.chartTitle, caption, fileId), width, height },
    title: ui.chartTitle,
    description: caption,
  };
}

// ---------------------------------------------------------------------------------------------
// Scale references and props sheets

function composeScaleSheet(locale: Locale, fileId: string): Composed {
  const prim = getDiagramLabels(locale).primitives;
  const W = 720;
  const H = 190;
  const art = [
    `<rect width="${W}" height="${H}" rx="8" fill="${DIAGRAM_COLORS.paper}"/>`,
    renderUsQuarter({ idPrefix: `${fileId}-q`, cx: 70, cy: 84, pxPerInch: 76, label: prim.quarterShort, fontSize: 14 }),
    renderUsDime({ idPrefix: `${fileId}-d`, cx: 170, cy: 84, pxPerInch: 76, label: '0.705"', fontSize: 14 }),
    renderScaleBar({ x: 236, y: 62, pxPerInch: 76, inches: 1, label: prim.oneInchShort, fontSize: 14, darkBacking: true }),
    renderDimensionBracket({ orientation: 'vertical', x1: 392, y1: 40, x2: 392, y2: 150, label: '4"', subLabel: locale === 'en' ? 'Layer depth' : 'Espesor', labelSide: 'right', accent: 'accent', fontSize: 15, subFontSize: 13 }),
    renderCrownRunoffArrows({ idPrefix: `${fileId}-c`, peakX: 600, peakY: 100, leftEndX: 510, leftEndY: 140, rightEndX: 690, rightEndY: 140, label: prim.crownSlopeShort, showRaindrops: true, fontSize: 14 }),
  ].join('');
  const width = W + PAD * 2;
  const title = UI[locale].primitivesTitle;
  const head = header(title, width);
  const caption = locale === 'en'
    ? 'U.S. quarter 0.955 in and dime 0.705 in diameter (U.S. Mint coin specifications). Coins and the 1 in bar are drawn at 76 px per inch.'
    : 'Moneda de 25 centavos de 0.955 pulg y de 10 centavos de 0.705 pulg de diámetro (especificaciones de la Casa de Moneda de EE. UU.). Dibujadas a 76 px por pulgada.';
  const foot = footer(caption, locale, width, head.height + H + 8);
  const height = head.height + H + 8 + foot.height;
  return {
    svg: frame(`${head.svg}${place(`<svg viewBox="0 0 ${W} ${H}">${art}</svg>`, PAD, head.height, W, H)}${foot.svg}`, width, height, title, title, fileId),
    width,
    height,
  };
}

function composePropsSheet(locale: Locale, fileId: string): Composed {
  const prim = getDiagramLabels(locale).primitives;
  const W = 800;
  const H = 300;
  const art = [
    `<rect width="${W}" height="${H}" rx="8" fill="${DIAGRAM_COLORS.paper}"/>`,
    renderPickupTruck({ x: 16, y: 20, scale: 1.2 }),
    renderDumpTruckEnvelope({ x: 280, y: 4, scale: 1.25, heightLabel: prim.truckHeightClearance, fontSize: 12 }),
    renderPerforatedDrainPipe({ x: 620, y: 40, scale: 1.0, label: prim.drainPipeLabel, fontSize: 13 }),
    renderHouseFoundation({ x: 16, y: 160, scale: 1.0, gradeLabel: prim.houseGradeLine, fontSize: 13 }),
    renderCarTire({ x: 300, y: 270, scale: 1.3 }),
    renderBackyardShovel({ x: 430, y: 280, scale: 1.4 }),
    renderGardenRake({ x: 500, y: 280, scale: 1.4 }),
    renderWorkBoots({ x: 620, y: 278, scale: 1.4 }),
  ].join('');
  const width = W + PAD * 2;
  const title = UI[locale].propsTitle;
  const head = header(title, width);
  const caption = locale === 'en'
    ? 'Unbranded silhouettes for building diagrams. Not to scale with each other.'
    : 'Siluetas sin marca para armar diagramas. Sin escala entre sí.';
  const foot = footer(caption, locale, width, head.height + H + 8);
  const height = head.height + H + 8 + foot.height;
  return {
    svg: frame(`${head.svg}${place(`<svg viewBox="0 0 ${W} ${H}">${art}</svg>`, PAD, head.height, W, H)}${foot.svg}`, width, height, title, title, fileId),
    width,
    height,
  };
}

// ---------------------------------------------------------------------------------------------
// Finishing: resolve theme variables, optimize, rasterize

/** Replaces var(--x, fallback) with its fallback so files render in Illustrator, Inkscape and slide tools. */
export function resolveCssVars(svg: string): string {
  let out = svg;
  for (let i = 0; i < 3 && out.includes('var(--'); i++) {
    out = out.replace(/var\(--[\w-]+,\s*((?:[^()]|\([^()]*\))+)\)/g, (_m, fb: string) => fb.trim());
  }
  return out;
}

export function optimizeSvg(svg: string): string {
  const result = optimize(svg, {
    multipass: true,
    floatPrecision: 2,
    plugins: [
      {
        name: 'preset-default',
        params: {
          overrides: {
            // Keep the shared class rules in <style>; inlining them would undo the size savings.
            inlineStyles: false,
            // Keep titles, descriptions and the license metadata.
            removeTitle: false,
            removeDesc: false,
            removeMetadata: false,
            removeUnknownsAndDefaults: { keepDataAttrs: false, keepRoleAttr: true, keepAriaAttrs: true },
            cleanupIds: { minify: false, preserve: [], remove: false },
            removeHiddenElems: false,
          },
        },
      },
      { name: 'removeAttrs', params: { attrs: ['data-.*', 'class:oa-diagram-svg'] } },
    ],
  });
  return result.data;
}

/** Inter and DejaVu Sans Mono when installed (fonts-inter, fonts-dejavu-core); otherwise system fonts. */
const FONT_FILES = [
  '/usr/share/fonts/opentype/inter/Inter-Regular.otf',
  '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf',
  '/usr/share/fonts/opentype/inter/Inter-Bold.otf',
  '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf',
  '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf',
  '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf',
].filter((f) => existsSync(f));

function rasterize(svg: string, width: number): Buffer {
  const r = new Resvg(svg, {
    fitTo: { mode: 'width', value: width * 2 },
    background: '#ffffff',
    font: { fontFiles: FONT_FILES, loadSystemFonts: true, defaultFontFamily: 'Inter', sansSerifFamily: 'Inter', monospaceFamily: 'DejaVu Sans Mono' },
  });
  return r.render().asPng();
}

// ---------------------------------------------------------------------------------------------
// Main

export interface ManifestItem {
  readonly id: string;
  readonly group: 'diagram' | 'material' | 'name' | 'texture' | 'reference';
  readonly locale: Locale;
  readonly title: string;
  readonly description: string;
  readonly svg: string;
  readonly png: string;
  readonly svgBytes: number;
  readonly pngBytes: number;
  readonly width: number;
  readonly height: number;
}

async function main(): Promise<void> {
  rmSync(FILES, { recursive: true, force: true });
  mkdirSync(FILES, { recursive: true });
  const manifest: ManifestItem[] = [];

  const emit = (id: string, group: ManifestItem['group'], locale: Locale, title: string, description: string, c: Composed): void => {
    const base = `${id}.${locale}`;
    const svg = optimizeSvg(resolveCssVars(c.svg));
    const png = rasterize(svg, c.width);
    writeFileSync(join(FILES, `${base}.svg`), svg);
    writeFileSync(join(FILES, `${base}.png`), png);
    manifest.push({
      id,
      group,
      locale,
      title,
      description,
      svg: `files/${base}.svg`,
      png: `files/${base}.png`,
      svgBytes: Buffer.byteLength(svg),
      pngBytes: png.length,
      width: c.width,
      height: c.height,
    });
    console.log(`${base.padEnd(36)} svg ${(Buffer.byteLength(svg) / 1024).toFixed(1).padStart(6)} KB   png ${(png.length / 1024).toFixed(0).padStart(5)} KB`);
  };

  // Name pages (/names/<slug>/) are listed by the site; each gets the band its first spec names.
  const namePagesModule = (await import(pathToFileURL(join(REPO, 'site/src/data/name-pages.js')).href)) as {
    NAME_PAGES: readonly { slug: string; name: string; specs: readonly string[] }[];
  };
  const namePages = namePagesModule.NAME_PAGES;

  for (const locale of LOCALES) {
    for (const id of STATIC_DIAGRAM_IDS) {
      const fileId = `oa-${id}-${locale}`;
      const d = resolveDiagram(id, locale, { idPrefix: fileId });
      if (!d) throw new Error(`Unknown diagram ${id}`);
      emit(id, 'diagram', locale, d.title, d.caption, composeFigure(d, locale, fileId));
    }
    for (const s of SWATCHES) {
      const id = `texture-${s.id}`;
      emit(id, 'texture', locale, s.name[locale], s.note[locale], composeSwatch(s, locale, `oa-${id}-${locale}`));
    }
    const { records, sieves } = loadRecords();
    const chart = composeSizeChart(records, sieves, locale, `oa-size-chart-${locale}`);
    emit('size-chart', 'diagram', locale, chart.title, chart.description, chart.composed);
    for (const record of records) {
      if (!pickBand(record) && BORROWED_BAND_TEXTURE[record.id]) continue;
      if (NO_PARTICLE_PICTURE.has(record.category)) continue;
      const id = `material-${record.id}`;
      const pic = composeRecordPicture(record, sieves, locale, `oa-${id}-${locale}`);
      if (pic) emit(id, 'material', locale, pic.title, pic.description, pic.composed);
    }
    const base = records.find((r) => r.id === 'dense-graded-base');
    for (const page of namePages) {
      const id = `name-${page.slug}`;
      const pic = base && composeRecordPicture(base, sieves, locale, `oa-${id}-${locale}`, { specKey: page.specs[0], title: page.name });
      if (pic) emit(id, 'name', locale, pic.title, pic.description, pic.composed);
    }
    emit('scale-references', 'reference', locale, UI[locale].primitivesTitle, '', composeScaleSheet(locale, `oa-scale-${locale}`));
    emit('trucks-and-props', 'reference', locale, UI[locale].propsTitle, '', composePropsSheet(locale, `oa-props-${locale}`));
  }

  writeFileSync(join(OUT, 'manifest.json'), `${JSON.stringify({ credit: CREDIT_LINE, license: LICENSE_NAME, licenseUrl: LICENSE_URL, items: manifest }, null, 2)}\n`);
  writeFileSync(join(OUT, 'index.html'), renderGalleryPage(manifest, { credit: CREDIT_LINE, license: LICENSE_NAME, licenseUrl: LICENSE_URL }));
  const total = manifest.reduce((n, m) => n + m.svgBytes, 0);
  const max = manifest.reduce((m, i) => (i.svgBytes > m.svgBytes ? i : m));
  console.log(`\n${manifest.length} files. SVG total ${(total / 1024).toFixed(0)} KB, largest ${max.svg} at ${(max.svgBytes / 1024).toFixed(1)} KB.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}

