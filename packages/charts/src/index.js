// Gradation curve charts for OpenAggregate. MIT licensed. No dependencies.
//
// A chart draws one or more cited bands (min and max percent passing per sieve) on a
// log-scale sieve-opening axis. It states no numbers of its own: every opening comes from
// the sieve list you pass (data/sieves.json) and every percent from the band rows.

export const CREDIT = 'OpenAggregate (openaggregate.org)';
const MM_PER_IN = 25.4;

/** Band colors: neutral, distinct in light print and for common color-vision types. */
export const BAND_COLORS = ['#1F9A8A', '#C26A2E', '#4F6BB8', '#8A5BA8', '#6B7A2E', '#B8456B', '#3E7C9C', '#8C6D3A'];

const INK = '#1E2A2E';
const MUTED = '#5B6B70';
const GRID = '#D9DFE1';

const LABELS = {
  en: { y: 'Percent passing', x: 'Sieve opening (log scale)', noOpening: 'No opening on file, not drawn', license: 'CC BY 4.0', notice: 'Illustrative. The published state specification prevails.' },
  es: { y: 'Porcentaje que pasa', x: 'Abertura del tamiz (escala logarítmica)', noOpening: 'Sin abertura registrada, no se dibuja', license: 'CC BY 4.0', notice: 'Ilustrativo. Prevalece la especificación estatal publicada.' },
};

export function escapeXml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

/** Opening in millimetres from a sieve entry ({ opening_in } or { opening_mm }), else undefined. */
export function openingMm(sieve) {
  if (!sieve) return undefined;
  if (typeof sieve.opening_mm === 'number') return sieve.opening_mm;
  if (typeof sieve.opening_in === 'number') return sieve.opening_in * MM_PER_IN;
  return undefined;
}

function wrap(text, max) {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    if (line && (line + ' ' + word).length > max) {
      lines.push(line);
      line = '  ' + word;
    } else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  return lines;
}

const fmt = (n) => String(Math.round(n * 10) / 10);

/**
 * Turn a material record's gradations into chart bands.
 * @param {object} record  A material record (data/materials/<id>.json).
 * @param {object} [opts]
 * @param {string[]} [opts.specs]  Spec keys to include (default: all bands in the record).
 * @param {Array|Map} [opts.sources]  Sources (data/sources.json `sources`) to name each band's source.
 */
export function bandsFromRecord(record, opts = {}) {
  const srcMap = opts.sources instanceof Map ? opts.sources : new Map((opts.sources || []).map((s) => [s.id, s]));
  const specByKey = new Map((record.names?.spec || []).map((s) => [s.key, s]));
  let grads = record.gradations || [];
  if (opts.specs?.length) {
    const want = new Set(opts.specs);
    grads = grads.filter((g) => want.has(g.spec));
  }
  return grads.map((g) => {
    const spec = specByKey.get(g.spec) || {};
    const place = (spec.jurisdiction || '').replace(/^US-/, '');
    const src = srcMap.get(g.citation?.source);
    return {
      key: g.spec,
      label: [place, spec.designation].filter(Boolean).join(' ') || g.spec,
      rows: g.sieves,
      source: [spec.agency || src?.publisher, g.citation?.locator].filter(Boolean).join(', '),
      sourceUrl: src?.url,
    };
  });
}

/**
 * Draw a gradation chart.
 * @param {object} input
 * @param {Array<{id:string,label:string,opening_in?:number,opening_mm?:number}>} input.sieves
 * @param {Array<{label:string,rows:Array<{sieve:string,min?:number,max?:number}>,source?:string}>} input.bands
 * @returns {string} A standalone SVG document.
 */
export function gradationChart(input) {
  const { sieves, bands, title = '', subtitle = '', locale = 'en', width = 720, showSources = true, credit = CREDIT } = input;
  const L = LABELS[locale] || LABELS.en;
  const idp = (input.idPrefix || 'oa-gc').replace(/[^a-z0-9-]/gi, '-');
  if (!Array.isArray(bands) || bands.length === 0) throw new Error('gradationChart: at least one band is required');
  const sieveById = new Map(sieves.map((s) => [s.id, s]));

  const used = new Set(bands.flatMap((b) => b.rows.map((r) => r.sieve)));
  const missing = [...used].filter((id) => openingMm(sieveById.get(id)) === undefined).map((id) => sieveById.get(id)?.label || id);
  const drawn = [...used]
    .map((id) => ({ id, label: sieveById.get(id)?.label || id, mm: openingMm(sieveById.get(id)) }))
    .filter((s) => s.mm !== undefined && s.mm > 0)
    .sort((a, b) => a.mm - b.mm);
  if (drawn.length < 2) throw new Error('gradationChart: need at least two sieves with an opening on file');

  // Layout
  const top = title ? (subtitle ? 64 : 44) : 16;
  const legendRows = Math.ceil(bands.length / 3);
  const legendH = legendRows * 18 + 8;
  const plotTop = top + legendH;
  const plotH = 260;
  const left = 56;
  const right = 20;
  const plotW = width - left - right;
  const axisH = 74;
  const notes = [];
  if (showSources) for (const b of bands) if (b.source) notes.push(`${b.label}: ${b.source}`);
  if (missing.length) notes.push(`${L.noOpening}: ${missing.join(', ')}`);
  notes.push(L.notice);
  // Wrap long notes. 10.5 px text averages about 5.7 px a character.
  const maxChars = Math.max(30, Math.floor((width - left - right) / 5.7));
  const wrapped = notes.flatMap((n) => wrap(n, maxChars));
  notes.length = 0;
  notes.push(...wrapped);
  const noteH = notes.length * 15 + 8;
  const height = plotTop + plotH + axisH + noteH + 22;

  const lo = Math.log10(drawn[0].mm);
  const hi = Math.log10(drawn[drawn.length - 1].mm);
  const pad = (hi - lo) * 0.04 || 0.1;
  const x = (mm) => left + ((Math.log10(mm) - (lo - pad)) / (hi + pad - (lo - pad))) * plotW;
  const y = (pct) => plotTop + plotH - (pct / 100) * plotH;

  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="${idp}-title" font-family="Inter, 'Helvetica Neue', Arial, sans-serif">`);
  out.push(`<title id="${idp}-title">${escapeXml(title || L.y)}</title>`);
  out.push(`<metadata>${escapeXml(`${credit}. ${L.license}: https://creativecommons.org/licenses/by/4.0/`)}</metadata>`);
  out.push(`<rect width="${width}" height="${height}" fill="#FFFFFF"/>`);
  if (title) out.push(`<text x="${left}" y="28" font-size="17" font-weight="600" fill="${INK}">${escapeXml(title)}</text>`);
  if (subtitle) out.push(`<text x="${left}" y="48" font-size="12" fill="${MUTED}">${escapeXml(subtitle)}</text>`);

  // Legend
  bands.forEach((b, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const lx = left + col * (plotW / 3);
    const ly = top + row * 18 + 6;
    const c = BAND_COLORS[i % BAND_COLORS.length];
    out.push(`<rect x="${lx}" y="${ly}" width="14" height="10" fill="${c}" fill-opacity="0.25" stroke="${c}" stroke-width="1.5"/>`);
    out.push(`<text x="${lx + 20}" y="${ly + 9}" font-size="12" fill="${INK}">${escapeXml(b.label)}</text>`);
  });

  // Grid
  for (let p = 0; p <= 100; p += 10) {
    out.push(`<line x1="${left}" x2="${left + plotW}" y1="${fmt(y(p))}" y2="${fmt(y(p))}" stroke="${GRID}" stroke-width="${p % 50 === 0 ? 1 : 0.6}"/>`);
    if (p % 20 === 0) out.push(`<text x="${left - 8}" y="${fmt(y(p) + 4)}" font-size="11" text-anchor="end" fill="${MUTED}">${p}</text>`);
  }
  for (const s of drawn) {
    const sx = fmt(x(s.mm));
    out.push(`<line x1="${sx}" x2="${sx}" y1="${plotTop}" y2="${plotTop + plotH}" stroke="${GRID}" stroke-width="0.6"/>`);
    out.push(`<text transform="translate(${sx} ${plotTop + plotH + 12}) rotate(-40)" font-size="11" text-anchor="end" fill="${MUTED}">${escapeXml(s.label)}</text>`);
  }
  out.push(`<rect x="${left}" y="${plotTop}" width="${plotW}" height="${plotH}" fill="none" stroke="${MUTED}" stroke-width="1"/>`);
  out.push(`<text transform="translate(16 ${plotTop + plotH / 2}) rotate(-90)" font-size="12" text-anchor="middle" fill="${INK}">${escapeXml(L.y)}</text>`);
  out.push(`<text x="${left + plotW / 2}" y="${plotTop + plotH + axisH - 6}" font-size="12" text-anchor="middle" fill="${INK}">${escapeXml(L.x)}</text>`);

  // Bands. A one-sided limit is drawn to 0 (no minimum) or 100 (no maximum).
  bands.forEach((b, i) => {
    const c = BAND_COLORS[i % BAND_COLORS.length];
    const pts = b.rows
      .map((r) => ({ mm: openingMm(sieveById.get(r.sieve)), min: r.min ?? 0, max: r.max ?? 100 }))
      .filter((p) => p.mm !== undefined)
      .sort((a, b2) => a.mm - b2.mm);
    if (pts.length === 0) return;
    const upper = pts.map((p) => `${fmt(x(p.mm))},${fmt(y(p.max))}`);
    const lower = pts.map((p) => `${fmt(x(p.mm))},${fmt(y(p.min))}`);
    const key = escapeXml(b.key || b.label);
    out.push(`<g data-band="${key}">`);
    out.push(`<polygon points="${[...upper, ...lower.reverse()].join(' ')}" fill="${c}" fill-opacity="0.16" stroke="none"/>`);
    out.push(`<polyline points="${upper.join(' ')}" fill="none" stroke="${c}" stroke-width="2"/>`);
    out.push(`<polyline points="${pts.map((p) => `${fmt(x(p.mm))},${fmt(y(p.min))}`).join(' ')}" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="5 3"/>`);
    for (const p of pts) out.push(`<circle cx="${fmt(x(p.mm))}" cy="${fmt(y(p.max))}" r="2.5" fill="${c}"/><circle cx="${fmt(x(p.mm))}" cy="${fmt(y(p.min))}" r="2.5" fill="${c}"/>`);
    out.push('</g>');
  });

  // Notes and credit
  let ny = plotTop + plotH + axisH + 14;
  for (const n of notes) {
    out.push(`<text x="${left}" y="${ny}" font-size="10.5" fill="${MUTED}">${escapeXml(n)}</text>`);
    ny += 15;
  }
  out.push(`<text x="${left}" y="${height - 10}" font-size="11" fill="${INK}">${escapeXml(credit)} · ${L.license}</text>`);
  out.push('</svg>');
  return out.join('\n');
}

/**
 * Draw a chart straight from a material record.
 * @param {object} record  Material record.
 * @param {Array} sieves  data/sieves.json `sieves`.
 * @param {object} [opts]  { specs, sources, locale, title, subtitle, width }
 */
export function gradationChartForRecord(record, sieves, opts = {}) {
  const bands = bandsFromRecord(record, opts);
  if (!bands.length) throw new Error(`gradationChartForRecord: ${record.id} has no gradation${opts.specs?.length ? ` for ${opts.specs.join(', ')}` : ''}`);
  return gradationChart({
    title: opts.title ?? record.title,
    subtitle: opts.subtitle ?? (opts.locale === 'es' ? 'Banda de granulometría por especificación estatal' : 'Gradation band by state specification'),
    ...opts,
    idPrefix: opts.idPrefix || `oa-gc-${record.id}`,
    sieves,
    bands,
  });
}
