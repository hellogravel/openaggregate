// Printable paper objects (Layer 3, paper first): each object draws one page from the
// repository's data. Every number on a page is a sieve opening from data/sieves.json, a
// band read from a material record, a cited value from data/terms.json, or arithmetic on
// those. MIT licensed (code); the print files are CC BY 4.0.
import { Page, PAPER, MM_PER_IN, wrap, textWidth } from './draw.mjs';
import { readBand, TOP_MIN_PASSING, BOTTOM_MAX_PASSING } from '../../site/src/lib/size-band.js';
import { placeName } from '../../site/src/lib/states.js';

export const CREDIT = 'OpenAggregate (openaggregate.org)';
export const LANGS = ['en', 'es'];
export const PAPERS = ['letter', 'a4'];
const INK = '#1E2A2E';
const MUTED = '#5B676B';
const RULE = '#9AA3A6';
const HOLE = '#E4E7E8';
const MARGIN = 12;
const CONTENT_W = 186;

// Shared wording. Spanish is plain Latin American Spanish.
const T = {
  en: {
    printAt: 'Print at Actual size (100%), not Fit to page. Card stock holds up best.',
    scaleCheck: 'Scale check: measure both bars with a ruler. If either is off, the sizes on this page are wrong: print again at 100%.',
    notice: 'Illustrative, not a lab test. The state\'s published spec prevails.',
    license: 'Free to print, share and change with credit: CC BY 4.0.',
    sources: 'Sources',
    fullSources: 'Links to every source',
    band: 'Band from',
    size: 'Size',
  },
  es: {
    printAt: 'Imprima en Tamaño real (100%), no en Ajustar a la página. La cartulina dura más.',
    scaleCheck: 'Prueba de escala: mida las dos barras con una regla. Si alguna no coincide, las medidas de esta hoja están mal: vuelva a imprimir al 100%.',
    notice: 'Ilustrativo, no es un ensayo de laboratorio. Rige la especificación publicada por el estado.',
    license: 'Libre para imprimir, compartir y modificar citando la fuente: CC BY 4.0.',
    sources: 'Fuentes',
    fullSources: 'Enlaces a todas las fuentes',
    band: 'Banda de',
    size: 'Tamaño',
  },
};

// ---------- data helpers ----------

/** Build the lookups the objects need from loadData() output (tools/lib.mjs). */
export function prepare(data) {
  const sieves = data.sieves.sieves;
  const sieveById = new Map(sieves.map((s) => [s.id, s]));
  const sourceById = new Map(data.sources.sources.map((s) => [s.id, s]));
  const materials = data.materials.map((m) => m.record);
  return { sieves, sieveById, sourceById, materials, terms: data.terms.terms };
}

// One band per size: the same preference the site's size chart uses.
const PREF = ['US-KY', 'US-VA', 'US-FL', 'US-SC'];
export function sizeBand(ctx, n) {
  const m = ctx.materials.find((x) => x.id === `${n}-stone`);
  if (!m) return null;
  const specs = (m.names.spec || []).filter((s) => s.match === 'designated');
  specs.sort((a, b) => (PREF.indexOf(a.jurisdiction) + 99) % 99 - (PREF.indexOf(b.jurisdiction) + 99) % 99);
  for (const spec of specs) {
    const g = (m.gradations || []).find((x) => x.spec === spec.key);
    const band = g && readBand(g, ctx.sieveById);
    if (band) return { n, material: m, spec, gradation: g, band, citation: g.citation };
  }
  return null;
}

const sieve = (ctx, id) => {
  const s = ctx.sieveById.get(id);
  if (!s || s.opening_in === undefined) throw new Error(`No opening for sieve ${id}`);
  return s;
};
/** Opening in mm: the cited mm for numbered sieves, inches x 25.4 for inch sieves. */
export const openingMm = (s) => s.opening_mm ?? s.opening_in * MM_PER_IN;
const fmt = (v, d = 1) => String(+v.toFixed(d));
const mmText = (s) => `${fmt(openingMm(s), s.opening_mm ? 2 : 1)} mm`;
const sizeLabel = (p, lang) => (p.label.startsWith('No.') ? `${lang === 'es' ? p.label.replace('No.', 'N.º') : p.label} (${p.in} in)` : p.label);

// ---------- page frame ----------

function frame(paper, lang, obj, title, sub) {
  const P = PAPER[paper];
  const page = new Page(P);
  const x0 = (P.w - CONTENT_W) / 2;
  page.text(x0, MARGIN + 6, title, { size: 16, bold: true });
  const y = page.para(x0, MARGIN + 12.5, sub, CONTENT_W, { size: 9, color: MUTED });
  page.text(x0 + CONTENT_W, MARGIN + 6, `openaggregate.org/objects/${obj}/`, { size: 7.5, align: 'right', color: MUTED });
  return { page, P, x0, y: y + 2 };
}

/** Footer anchored to the page bottom: scale bars, credit, license, notice, sources. */
function footer(f, lang, obj, cites) {
  const { page, P, x0 } = f;
  const t = T[lang];
  // Sources block height first, so the footer sits on the bottom margin.
  const srcLines = cites.map((c, i) => wrap(`${i + 1}. ${c.text}`, 6.5, CONTENT_W));
  const srcH = cites.length ? 3.5 + srcLines.flat().length * 3 : 0;
  const top = P.h - MARGIN - 30 - srcH;
  page.line(x0, top, x0 + CONTENT_W, top, { w: 0.2, color: RULE });

  // Scale bars: 100 mm and 4 in, ticks every 10 mm and every inch.
  const by = top + 9;
  const bar = (x, len, step, n, label) => {
    page.line(x, by, x + len, by, { w: 0.4 });
    for (let i = 0; i <= n; i++) page.line(x + i * step, by - (i % n === 0 ? 2.5 : 1.5), x + i * step, by, { w: 0.25 });
    page.text(x + len / 2, by + 3.6, label, { size: 7, align: 'center' });
  };
  bar(x0, 80, 10, 8, '80 mm');
  bar(x0 + 80 + 14, 3 * MM_PER_IN, MM_PER_IN, 3, '3 in');
  page.para(x0, top + 16, t.scaleCheck, CONTENT_W, { size: 7, color: MUTED });

  let y = top + 23.5;
  page.text(x0, y, `${CREDIT}. ${t.license}`, { size: 7, bold: true });
  y += 3.3;
  page.text(x0, y, t.notice, { size: 7, color: MUTED });
  if (cites.length) {
    y += 4.5;
    page.text(x0, y, `${t.sources} (${t.fullSources}: openaggregate.org/objects/${obj}/)`, { size: 6.5, bold: true, color: MUTED });
    y += 3;
    for (const lines of srcLines) for (const ln of lines) { page.text(x0, y, ln, { size: 6.5, color: MUTED }); y += 3; }
  }
  return top;
}

/** Numbered source list for a page, one entry per document, locators joined. */
function citeList(ctx) {
  const list = [];
  const add = (c, locator = c.locator) => {
    let e = list.find((x) => x.source === c.source);
    if (!e) {
      const s = ctx.sourceById.get(c.source);
      if (!s) throw new Error(`Unknown source ${c.source}`);
      e = { source: c.source, s, locators: [], checked: c.checked, read_from: c.read_from };
      list.push(e);
    }
    if (!e.locators.includes(locator)) e.locators.push(locator);
    return list.indexOf(e) + 1;
  };
  const out = () => list.map((e) => ({ source: e.source, locator: e.locators.join('; '), checked: e.checked, read_from: e.read_from, url: e.s.url, text: `${e.s.publisher}, ${e.s.title}${e.s.edition && !e.s.title.includes(e.s.edition) ? ` (${e.s.edition})` : ''}. ${e.locators.join('; ')}.` }));
  return { add, out };
}

const stripRow = (loc) => loc.replace(/,? rows? [^,(;]+/, ' ').replace(/\s+/g, ' ').replace(/ \)/g, ')').trim();

// ---------- 1. stone sizing card ----------

const CARD_HOLES = [['in-2', 'in-1-1-2', 'in-1'], ['in-3-4', 'in-1-2', 'in-3-8', 'no-4']];
const PRINTED_ONLY = 'no-8';
const CARD_SIZES = ['3', '4', '5', '56', '57', '67', '7', '78', '8', '9'];

function sizingCard(ctx, paper, lang) {
  const es = lang === 'es';
  const f = frame(paper, lang, 'stone-sizing-card',
    es ? 'Tarjeta para medir piedra' : 'Stone sizing card',
    es
      ? 'Recorte cada cuadro por la línea continua. Una piedra que pasa por un cuadro, en cualquier posición, es más chica que ese cuadro: así trabaja una malla de tamizado. Imprima la hoja en cartulina.'
      : 'Cut out each square on the solid line. A stone that goes through a square, turned any way, is smaller than that square: that is what a sieve does. Print on card stock.');
  const { page, x0 } = f;
  const cites = citeList(ctx);
  const sieveNote = cites.add(sieve(ctx, 'no-4').citation, 'Table 2-3, p. 2-10 (sieve openings)');

  // The card itself.
  const gap = 11;
  const cardY = f.y + 1;
  const pad = 7;
  const rows = CARD_HOLES.map((ids) => ids.map((id) => sieve(ctx, id)));
  const rowH = rows.map((r) => Math.max(...r.map(openingMm)));
  const labelH = 8.5;
  const cardH = pad + 4 + rowH[0] + labelH + 3 + rowH[1] + labelH + pad - 4;
  const cardW = 172;
  const cx = x0 + (CONTENT_W - cardW) / 2;
  page.rect(cx, cardY, cardW, cardH, { w: 0.35 });
  page.text(cx + 4, cardY + 5, es ? 'Tarjeta para medir piedra' : 'Stone sizing card', { size: 7.5, bold: true });
  page.text(cx + cardW - 4, cardY + 5, CREDIT, { size: 6.5, align: 'right', color: MUTED });

  let y = cardY + pad + 4;
  rows.forEach((row, ri) => {
    const widths = row.map(openingMm);
    const extra = ri === 1 ? sieve(ctx, PRINTED_ONLY) : null;
    const total = widths.reduce((a, b) => a + b, 0) + gap * (row.length - 1) + (extra ? gap + 22 : 0);
    let x = cx + (cardW - total) / 2;
    const mid = y + rowH[ri] / 2;
    row.forEach((s, i) => {
      const w = widths[i];
      page.rect(x, mid - w / 2, w, w, { fill: HOLE, w: 0.3, role: `hole:${s.id}` });
      page.text(x + w / 2, y + rowH[ri] + 4.2, es ? s.label.replace('No.', 'N.º') : s.label, { size: 8.5, bold: true, align: 'center' });
      page.text(x + w / 2, y + rowH[ri] + 7.6, s.opening_mm ? `${mmText(s)} (${s.opening_in} in)` : mmText(s), { size: 6.5, align: 'center', color: MUTED });
      x += w + gap;
    });
    if (extra) {
      const w = openingMm(extra);
      page.rect(x + 11 - w / 2, mid - w / 2, w, w, { fill: INK, stroke: null, role: `printed:${extra.id}` });
      page.text(x + 11, y + rowH[ri] + 4.2, es ? 'N.º 8' : 'No. 8', { size: 8.5, bold: true, align: 'center' });
      page.text(x + 11, y + rowH[ri] + 7.6, es ? `${mmText(extra)}, solo impreso` : `${mmText(extra)}, printed only`, { size: 6.5, align: 'center', color: MUTED });
    }
    y += rowH[ri] + labelH + 3;
  });

  // Accuracy note: what a cutting error does to each opening.
  const no4 = sieve(ctx, 'no-4');
  const errPct = (s) => fmt((0.5 / openingMm(s)) * 100, 0);
  let ty = cardY + cardH + 5;
  ty = f.page.para(x0, ty, es
    ? `Exactitud: el papel y el corte a mano son aproximados. Un error de 0.5 mm es el ${errPct(no4)}% del cuadro N.º 4 y el ${errPct(sieve(ctx, 'in-1'))}% del cuadro de 1 in. Use la tarjeta para clasificar a ojo. Si un material cumple una especificación lo decide un ensayo de tamizado en laboratorio. El cuadro N.º 8 es solo para comparar: es muy chico para cortarlo.`
    : `Accuracy: paper and hand cutting are rough. A 0.5 mm cutting error is ${errPct(no4)}% of the No. 4 square and ${errPct(sieve(ctx, 'in-1'))}% of the 1 in square. Use the card to sort by eye; a lab sieve test decides whether a material meets a spec. The No. 8 square is too small to cut cleanly, so it is printed for comparison only.`,
    CONTENT_W, { size: 7.5 });
  page.text(x0 + CONTENT_W, ty - 2.8, `[${sieveNote}]`, { size: 6.5, align: 'right', color: MUTED });

  // What the squares say about each size.
  ty += 2;
  page.text(x0, ty, es ? 'Qué indican los cuadros para cada tamaño' : 'What the squares tell you for each size', { size: 10, bold: true });
  ty = page.para(x0, ty + 4.2, es
    ? `Lectura de OpenAggregate de una banda estatal: "ninguna más grande" es el tamiz más fino por el que pasa el 100%; "casi todas pasan" es el tamiz más fino por el que pasa el ${TOP_MIN_PASSING}% o más; "la mayoría se queda en" es el tamiz más grueso por el que pasa el ${BOTTOM_MAX_PASSING}% o menos.`
    : `OpenAggregate's reading of one state band: "none larger than" is the finest sieve 100% passes; "nearly all pass" is the finest sieve ${TOP_MIN_PASSING}% or more passes; "most stay on" is the coarsest sieve ${BOTTOM_MAX_PASSING}% or less passes.`,
    CONTENT_W, { size: 7.5, color: MUTED });
  const cols = [0, 22, 60, 98, 140];
  const heads = es ? ['Tamaño', 'Ninguna más grande', 'Casi todas pasan', 'La mayoría se queda en', 'Banda de'] : ['Size', 'None larger than', 'Nearly all pass', 'Most stay on', 'Band from'];
  ty += 3.5;
  heads.forEach((h, i) => page.text(x0 + cols[i], ty, h, { size: 7.5, bold: true }));
  page.line(x0, ty + 1.3, x0 + CONTENT_W, ty + 1.3, { w: 0.2, color: RULE });
  const onCard = new Set(CARD_HOLES.flat());
  for (const n of CARD_SIZES) {
    const b = sizeBand(ctx, n);
    if (!b) continue;
    ty += 4;
    const note = cites.add(b.citation, stripRow(b.citation.locator));
    const cell = (p) => (p ? `${sizeLabel(p, lang)}${onCard.has(p.sieve) ? '' : es ? ' *' : ' *'}` : '-');
    page.text(x0 + cols[0], ty, `#${n}`, { size: 7.5, bold: true });
    page.text(x0 + cols[1], ty, cell(b.band.largest), { size: 7.5 });
    page.text(x0 + cols[2], ty, cell(b.band.top), { size: 7.5 });
    page.text(x0 + cols[3], ty, cell(b.band.bottom), { size: 7.5 });
    page.text(x0 + cols[4], ty, `${placeName(b.spec.jurisdiction)}, ${b.spec.designation} [${note}]`, { size: 7.5 });
  }
  ty += 4.2;
  page.text(x0, ty, es ? '* No está en la tarjeta.' : '* Not on the card.', { size: 7, color: MUTED });
  const top = footer(f, lang, 'stone-sizing-card', cites.out());
  return { page, bottom: ty, footerTop: top, cites: cites.out() };
}

// ---------- 2. depth gauge ----------

const LIFT_ROWS = [
  ['Crushed surfacing base course (WSDOT)', 'Base de agregado triturado (WSDOT)'],
  ['Crushed surfacing top course (WSDOT)', 'Capa superior de agregado triturado (WSDOT)'],
  ['Dense graded base 3/4-inch (Wisconsin samples)', 'Base de gradación densa 3/4 in (muestras de Wisconsin)'],
  ['Dense graded base 1 1/4-inch (Wisconsin samples)', 'Base de gradación densa 1 1/4 in (muestras de Wisconsin)'],
  ['Gravel, dry, well graded (FHWA)', 'Grava seca bien graduada (FHWA)'],
];

function depthGauge(ctx, paper, lang) {
  const es = lang === 'es';
  const f = frame(paper, lang, 'depth-gauge',
    es ? 'Regla de profundidad para zanjas y capas' : 'Trench depth and lift gauge',
    es
      ? 'Recorte las cuatro tiras. Pegue la tira B sobre la zona gris de la tira A, con el borde de B en la línea de 6 in (o 15 cm). Pegada a un palo o a cartón grueso, el cero va en el fondo de la zanja o sobre la capa de abajo.'
      : 'Cut out the four strips. Glue strip B over the gray area of strip A, with the end of B on the 6 in (or 15 cm) line. Glued to a stick or stiff cardboard, the zero end goes on the trench floor or on the layer below.');
  const { page, x0 } = f;
  const stripH = 20;
  const glue = 14;
  let y = f.y + 4;

  // A horizontal strip: zero at the left end, ticks from the top edge.
  const strip = (from, to, unit, name, withGlue) => {
    const per = unit === 'in' ? MM_PER_IN : 10;
    const len = (to - from) * per;
    page.rect(x0, y, len + (withGlue ? glue : 0), stripH, { w: 0.35 });
    if (withGlue) {
      page.rect(x0 + len, y, glue, stripH, { fill: HOLE, stroke: null });
      page.text(x0 + len + glue / 2, y + stripH / 2 + 1, es ? 'pegar B' : 'glue B', { size: 6, align: 'center', color: MUTED });
    }
    const steps = unit === 'in' ? 8 : 10; // 1/8 in or 1 mm
    for (let i = 0; i <= (to - from) * steps; i++) {
      const x = x0 + (i / steps) * per;
      const whole = i % steps === 0;
      const half = i % (steps / 2) === 0;
      const quarter = unit === 'in' && i % 2 === 0;
      const h = whole ? 7 : half ? 4.5 : quarter ? 3.2 : 2;
      page.line(x, y, x, y + h, { w: whole ? 0.3 : 0.18 });
      if (whole) page.text(x + (i === 0 ? 1.2 : 0), y + 10.5, String(from + i / steps), { size: 8, bold: true, align: i === 0 ? 'left' : 'center' });
    }
    page.text(x0 + 2, y + stripH - 2.5, `${name} · ${unit}${from === 0 ? (es ? ' · cero en este extremo' : ' · zero at this end') : ''}`, { size: 6.5, color: MUTED });
    page.text(x0 + len + (withGlue ? glue : 0) - 2, y + stripH - 2.5, 'openaggregate.org', { size: 6, align: 'right', color: MUTED });
    y += stripH + 6;
  };
  strip(0, 6, 'in', es ? 'Tira A' : 'Strip A', true);
  strip(6, 12, 'in', es ? 'Tira B' : 'Strip B', false);
  strip(0, 15, 'cm', es ? 'Tira A' : 'Strip A', true);
  strip(15, 30, 'cm', es ? 'Tira B' : 'Strip B', false);

  // Loose depth to spread for a compacted depth, from cited ratios.
  const cites = citeList(ctx);
  const ratios = ctx.terms.find((t) => t.id === 'loose-to-compacted-ratio').values;
  y += 2;
  page.text(x0, y, es ? 'Profundidad suelta para una profundidad compactada' : 'Loose depth for a compacted depth', { size: 10, bold: true });
  y = page.para(x0, y + 4.2, es
    ? 'Una capa se esparce suelta y baja al compactarla. Profundidad suelta = profundidad compactada × relación suelta a compactada. Las relaciones son valores de estimación publicados; la real depende del material, la humedad y el equipo.'
    : 'A layer is spread loose and drops when compacted. Loose depth = compacted depth × loose-to-compacted ratio. The ratios are published estimating values; the real one depends on the material, its moisture and the equipment.',
    CONTENT_W, { size: 7.5, color: MUTED });
  const cols = [0, 80, 98, 120, 142, 166];
  const heads = es
    ? ['Material (fuente)', 'Relación', '4 in', '6 in', '10 cm', '15 cm']
    : ['Material (source)', 'Ratio', '4 in', '6 in', '10 cm', '15 cm'];
  y += 3.5;
  page.text(x0 + cols[2], y - 3.6, es ? 'Esparcir suelto para lograr compactado:' : 'Spread loose to end compacted at:', { size: 6.5, color: MUTED });
  heads.forEach((h, i) => page.text(x0 + cols[i], y, h, { size: 7.5, bold: true }));
  page.line(x0, y + 1.3, x0 + CONTENT_W, y + 1.3, { w: 0.2, color: RULE });
  for (const [label, labelEs] of LIFT_ROWS) {
    const v = ratios.find((r) => r.label === label);
    if (!v) throw new Error(`No ratio ${label}`);
    const note = cites.add(v.citation);
    const r = (d) => (v.low === v.high ? fmt(d * v.low) : `${fmt(d * v.low)}-${fmt(d * v.high)}`);
    y += 4;
    page.text(x0 + cols[0], y, `${es ? labelEs : label} [${note}]`, { size: 7.5 });
    page.text(x0 + cols[1], y, v.low === v.high ? String(v.low) : `${v.low}-${v.high}`, { size: 7.5 });
    page.text(x0 + cols[2], y, `${r(4)} in`, { size: 7.5 });
    page.text(x0 + cols[3], y, `${r(6)} in`, { size: 7.5 });
    page.text(x0 + cols[4], y, `${r(10)} cm`, { size: 7.5 });
    page.text(x0 + cols[5], y, `${r(15)} cm`, { size: 7.5 });
  }
  y += 5;
  y = page.para(x0, y, es
    ? 'Exactitud: el papel se estira con la humedad y una impresora puede escalar unos milímetros. Revise la prueba de escala abajo antes de usar la regla.'
    : 'Accuracy: paper stretches with moisture, and a printer can scale by a few millimetres. Check the scale bars below before you trust the gauge.',
    CONTENT_W, { size: 7.5 });
  const top = footer(f, lang, 'depth-gauge', cites.out());
  return { page, bottom: y, footerTop: top, cites: cites.out() };
}

// ---------- 3. slope card ----------

// Slopes as rise per run. Arithmetic only: 1 ft = 12 in; percent = rise/run x 100.
const SLOPES = [
  { id: 'eighth', en: '1/8 in per ft', es: '1/8 in por pie', perIn: 1 / 8 / 12 },
  { id: 'quarter', en: '1/4 in per ft', es: '1/4 in por pie', perIn: 1 / 4 / 12 },
  { id: 'one-pct', en: '1%', es: '1%', perIn: 0.01 },
  { id: 'two-pct', en: '2%', es: '2%', perIn: 0.02 },
];
const LEVELS = [24, 48, 72]; // level lengths in inches: 2, 4 and 6 ft

function slopeCard(ctx, paper, lang) {
  const es = lang === 'es';
  const f = frame(paper, lang, 'slope-card',
    es ? 'Tarjeta de pendiente para un nivel' : 'Slope card for a level',
    es
      ? 'Ponga el nivel sobre la superficie con un bloque bajo el extremo de abajo. Si la burbuja queda centrada, la superficie cae con la pendiente del bloque. Mida el bloque contra las barras de abajo o con una regla.'
      : 'Lay the level on the surface with a block under its low end. When the bubble centers, the surface falls at the slope for that block. Measure the block against the bars below or with a ruler.');
  const { page, x0 } = f;
  let y = f.y + 4;

  // Sketch: surface falling to the right, level held flat on a block at the low end.
  const sx = x0 + 10, sw = 120, drop = 10;
  page.poly([[sx, y + 8], [sx + sw, y + 8 + drop], [sx + sw, y + 24], [sx, y + 24]], { fill: HOLE, stroke: null });
  page.line(sx, y + 8, sx + sw, y + 8 + drop, { w: 0.4 });
  page.rect(sx + 6, y + 4.5, sw - 16, 4, { w: 0.35 });
  page.rect(sx + sw - 10 - 7, y + 8.5, 7, (sw - 17) / sw * drop - 0.5, { fill: INK, stroke: null });
  page.rect(sx + sw / 2 - 6, y + 5.3, 12, 2.4, { w: 0.25 });
  page.text(sx + sw / 2, y + 1.5, es ? 'nivel, burbuja centrada' : 'level, bubble centered', { size: 7, align: 'center', color: MUTED });
  page.text(sx + sw + 3, y + 12, es ? 'bloque en el extremo bajo' : 'block at the low end', { size: 7, color: MUTED });
  page.text(sx + sw / 2, y + 21, es ? 'la superficie cae hacia este lado' : 'surface falls this way', { size: 7, align: 'center', color: MUTED });
  y += 34;

  // Table: one column per slope, one row per level length; each cell a true-height bar.
  const labelW = 26;
  const colW = (CONTENT_W - labelW) / SLOPES.length;
  page.text(x0, y, es ? 'Largo del nivel' : 'Level length', { size: 7.5, bold: true });
  SLOPES.forEach((s, i) => page.text(x0 + labelW + i * colW, y, es ? s.es : s.en, { size: 8.5, bold: true }));
  page.line(x0, y + 1.5, x0 + CONTENT_W, y + 1.5, { w: 0.2, color: RULE });
  y += 4;
  for (const L of LEVELS) {
    const maxH = Math.max(...SLOPES.map((s) => s.perIn * L)) * MM_PER_IN;
    const rowH = maxH + 12;
    page.text(x0, y + 5, `${L / 12} ft (${L} in)`, { size: 8.5, bold: true });
    page.text(x0, y + 8.6, `${fmt(L * MM_PER_IN / 10, 0)} cm`, { size: 7, color: MUTED });
    SLOPES.forEach((s, i) => {
      const hIn = s.perIn * L;
      const hMm = hIn * MM_PER_IN;
      const bx = x0 + labelW + i * colW;
      const base = y + maxH + 2;
      page.rect(bx, base - hMm, 9, hMm, { fill: INK, stroke: null, role: `block:${s.id}:${L}` });
      page.line(bx - 1.5, base, bx + 10.5, base, { w: 0.2, color: RULE });
      page.text(bx + 12, base - 3.5, `${fmt(hIn, 3)} in`, { size: 8, bold: true });
      page.text(bx + 12, base, `${fmt(hMm, 1)} mm`, { size: 7, color: MUTED });
    });
    y += rowH;
    page.line(x0, y - 3, x0 + CONTENT_W, y - 3, { w: 0.15, color: RULE });
  }
  y += 2;
  const pctOf = (perIn) => fmt(perIn * 100, 2);
  y = page.para(x0, y, es
    ? `Equivalencias: 1/8 in por pie = ${pctOf(1 / 96)}%; 1/4 in por pie = ${pctOf(1 / 48)}%; 1% = ${fmt(0.12, 2)} in por pie; 2% = ${fmt(0.24, 2)} in por pie. Son solo aritmética: pendiente = caída ÷ largo. Esta tarjeta no dice qué pendiente necesita un trabajo; eso lo dice el diseño o el código local.`
    : `Same slopes another way: 1/8 in per ft = ${pctOf(1 / 96)}%; 1/4 in per ft = ${pctOf(1 / 48)}%; 1% = ${fmt(0.12, 2)} in per ft; 2% = ${fmt(0.24, 2)} in per ft. This is arithmetic only: slope = drop ÷ length. The card does not say what slope a job needs; the design or the local code does.`,
    CONTENT_W, { size: 7.5 });
  y = page.para(x0, y + 2, es
    ? 'Exactitud: un bloque de 0.1 in de más en un nivel de 2 pies cambia la pendiente en 0.42%. En pendientes chicas use el nivel más largo que tenga.'
    : 'Accuracy: a block 0.1 in too thick on a 2 ft level changes the slope by 0.42%. For small slopes use the longest level you have.',
    CONTENT_W, { size: 7.5 });
  const top = footer(f, lang, 'slope-card', []);
  return { page, bottom: y, footerTop: top, cites: [] };
}

// ---------- 4. stone size chart ----------

const CHART_COLS = [['3', '57', '5'], ['67', '7', '78', '8', '9']];

function sizeChart(ctx, paper, lang) {
  const es = lang === 'es';
  const f = frame(paper, lang, 'stone-size-chart',
    es ? 'Tabla de tamaños de piedra a escala real' : 'True-size stone size chart',
    es
      ? 'Cada tamaño de piedra limpia es una banda, no una sola medida. Los cuadros muestran, a escala real, las aberturas de tamiz que marcan la banda de un estado.'
      : 'Each clean stone size is a band, not one size. The squares show, at true size, the sieve openings that bound one state\'s band.');
  const { page, x0 } = f;
  const cites = citeList(ctx);
  let y = f.y + 2;

  // Legend.
  const lg = (x, kind, label) => {
    if (kind === 'largest') page.rect(x, y - 3, 4, 4, { dash: [1, 0.8], w: 0.3 });
    if (kind === 'top') page.rect(x, y - 3, 4, 4, { w: 0.35 });
    if (kind === 'bottom') page.rect(x, y - 3, 4, 4, { fill: HOLE, w: 0.25 });
    page.text(x + 6, y, label, { size: 7.5 });
    return x + 6 + textWidth(label, 7.5) + 7;
  };
  let lx = x0;
  lx = lg(lx, 'largest', es ? 'ninguna más grande' : 'none larger than');
  lx = lg(lx, 'top', es ? `casi todas pasan (${TOP_MIN_PASSING}% o más)` : `nearly all pass (${TOP_MIN_PASSING}% or more)`);
  lg(lx, 'bottom', es ? `la mayoría se queda en (pasa ${BOTTOM_MAX_PASSING}% o menos)` : `most stay on (${BOTTOM_MAX_PASSING}% or less passes)`);
  y += 6;

  const colX = [0, 112];
  const colW = [110, CONTENT_W - 112];
  const yStart = y;
  let maxY = y;
  CHART_COLS.forEach((sizes, ci) => {
    let cy = yStart;
    const cx = x0 + colX[ci];
    for (const n of sizes) {
      const b = sizeBand(ctx, n);
      if (!b) continue;
      const note = cites.add(b.citation, stripRow(b.citation.locator));
      const L = openingMm(sieve(ctx, b.band.largest.sieve));
      const Tp = openingMm(sieve(ctx, b.band.top.sieve));
      const B = b.band.bottom ? openingMm(sieve(ctx, b.band.bottom.sieve)) : 0;
      const base = cy + L;
      // Squares share their bottom-left corner.
      if (B) page.rect(cx, base - B, B, B, { fill: HOLE, w: 0.25, role: `bottom:${n}` });
      page.rect(cx, base - Tp, Tp, Tp, { w: 0.35, role: `top:${n}` });
      if (L > Tp + 0.01) page.rect(cx, base - L, L, L, { dash: [1.2, 1], w: 0.3, role: `largest:${n}` });
      const tx = cx + L + 4;
      const tw = colW[ci] - L - 6;
      let t = cy + 3.5;
      page.text(tx, t, es ? `Piedra #${n}` : `#${n} stone`, { size: 10, bold: true });
      t += 4.2;
      const lines = [
        `${es ? 'Ninguna más grande que' : 'None larger than'} ${sizeLabel(b.band.largest, lang)}`,
        `${es ? 'Casi todas pasan' : 'Nearly all pass'} ${sizeLabel(b.band.top, lang)}`,
        b.band.bottom ? `${es ? 'La mayoría se queda en' : 'Most stay on'} ${sizeLabel(b.band.bottom, lang)}` : null,
        `${es ? 'Banda' : 'Band'}: ${placeName(b.spec.jurisdiction)}, ${b.spec.designation} [${note}]`,
      ].filter(Boolean);
      for (const ln of lines) t = page.para(tx, t, ln, tw, { size: 7.5, color: ln.startsWith(es ? 'Banda' : 'Band') ? MUTED : INK });
      cy = Math.max(base, t) + 7;
    }
    maxY = Math.max(maxY, cy);
  });
  let y2 = page.para(x0, maxY, es
    ? 'Otros estados publican sus propias bandas, que pueden diferir. Vea todas las bandas en openaggregate.org/sizes/. Los cuadros chicos (N.º 4 y menores) son los más sensibles a la escala de impresión.'
    : 'Other states print their own bands, which can differ. Every band on file: openaggregate.org/sizes/. The small squares (No. 4 and finer) are the most sensitive to print scale.',
    CONTENT_W, { size: 7.5 });
  const top = footer(f, lang, 'stone-size-chart', cites.out());
  return { page, bottom: y2, footerTop: top, cites: cites.out() };
}

// ---------- catalog ----------

export const OBJECTS = [
  {
    id: 'stone-sizing-card',
    build: sizingCard,
    en: { name: 'Stone sizing card', summary: 'A card with square openings at sieve sizes from 2 in down to No. 4. Cut them out and push a stone through to see which size it passes.' },
    use: [
      'Print on card stock at Actual size and check the scale bars with a ruler.',
      'Cut out each square on its solid line with a craft knife and a straightedge.',
      'Push a stone through a square, turned any way. If it goes through, it is smaller than that opening. A sieve sorts by the middle dimension of a piece, so long pieces can pass.',
      'The table under the card says, for each common size, which squares nearly all of a delivery should pass and which most of it should stay on.',
    ],
    limits: 'Hand-cut openings are rough: a 0.5 mm error is about a tenth of the No. 4 square. Use the card to sort by eye. Whether a material meets a spec is decided by a lab sieve test on a proper sample. The No. 8 square is printed for comparison only.',
    es: { name: 'Tarjeta para medir piedra', summary: 'Una tarjeta con aberturas cuadradas de tamiz, de 2 in a N.º 4. Recórtelas y pase una piedra para ver por cuál cabe.' },
  },
  {
    id: 'stone-size-chart',
    build: sizeChart,
    en: { name: 'True-size stone size chart', summary: 'One page with #3, #5, #57, #67, #7, #78, #8 and #9 stone drawn as their sieve openings at true size.' },
    use: [
      'Print at Actual size and check the scale bars with a ruler.',
      'Hold a handful of stone next to a size: most pieces should fall between the gray square and the solid square, and none should be bigger than the dashed square.',
      'Each size shows one state band, named with its source. Other states print their own bands.',
    ],
    limits: 'The squares are sieve openings, and a stone passes an opening by its middle dimension, so real pieces are often longer than the square. The 90 and 15 percent cut-offs are how OpenAggregate reads a band, not part of any spec.',
    es: { name: 'Tabla de tamaños de piedra a escala real', summary: 'Una hoja con las piedras #3, #5, #57, #67, #7, #78, #8 y #9 dibujadas con sus aberturas de tamiz a escala real.' },
  },
  {
    id: 'depth-gauge',
    build: depthGauge,
    en: { name: 'Trench depth and lift gauge', summary: 'Paper strips that join into a 12 in and a 30 cm depth gauge, with published loose-to-compacted ratios for spreading a layer.' },
    use: [
      'Print at Actual size and check the scale bars with a ruler.',
      'Cut out the strips and glue strip B over the gray area of strip A, so the end of B sits on the 6 in (or 15 cm) line. Glue the joined strip to a paint stick or stiff cardboard.',
      'Stand the zero end on the trench floor or on the layer below and read the depth at the surface.',
      'To end at a compacted depth, spread the loose depth from the table, then compact and check again.',
    ],
    limits: 'Paper stretches with moisture, so check the gauge against a tape now and then. The loose-to-compacted ratios are published estimating values for named materials; the real ratio depends on the material, its moisture and the equipment.',
    es: { name: 'Regla de profundidad para zanjas y capas', summary: 'Tiras de papel que forman una regla de 12 in y otra de 30 cm, con relaciones publicadas de suelto a compactado.' },
  },
  {
    id: 'slope-card',
    build: slopeCard,
    en: { name: 'Slope card for a level', summary: 'Block heights at true size for 1/8 in and 1/4 in per foot, 1% and 2% on a 2, 4 or 6 ft level.' },
    use: [
      'Print at Actual size and check the scale bars with a ruler.',
      'Find your level length and the slope you want. Make a block that thick: stacked washers, a shim or scrap wood measured against the bar.',
      'Lay the level on the surface with the block under its low end. When the bubble centers, the surface falls at that slope.',
    ],
    limits: 'The heights are arithmetic (slope = drop / length), not a recommendation: the design or the local code says what slope a job needs. A block 0.1 in too thick on a 2 ft level shifts the slope by about 0.4 percent, so use the longest level you have.',
    es: { name: 'Tarjeta de pendiente para un nivel', summary: 'Alturas de bloque a escala real para 1/8 in y 1/4 in por pie, 1% y 2% en un nivel de 2, 4 o 6 pies.' },
  },
];

/** Build every object, language and paper: [{ id, lang, paper, file, page, cites }]. */
export function buildAll(data) {
  const ctx = prepare(data);
  const out = [];
  for (const o of OBJECTS) {
    for (const lang of LANGS) {
      for (const paper of PAPERS) {
        const r = o.build(ctx, paper, lang);
        if (r.bottom > r.footerTop - 1) throw new Error(`${o.id} ${lang} ${paper}: content runs into the footer (${r.bottom.toFixed(1)} > ${r.footerTop.toFixed(1)} mm)`);
        out.push({ id: o.id, lang, paper, file: `${o.id}.${lang}.${paper}`, title: `${o[lang].name} (${PAPER[paper].label})`, page: r.page, cites: r.cites });
      }
    }
  }
  return out;
}
