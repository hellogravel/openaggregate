// Builds the true-scale SVG for the stone size check (/sizes/compare/). MIT licensed.
// One SVG user unit is 1/96 in, and the root carries width/height in inches, so the
// downloaded file prints at true size. The quarter, dime and scale bar come from
// @openaggregate/diagrams so they match every other diagram on the site.
import { renderScaleBar, renderUsDime, renderUsQuarter } from '../../../packages/diagrams/src/primitives/scale-cues';
import { createRng, escapeSvgText } from '../../../packages/diagrams/src/scale';
import { DIAGRAM_COLORS, MINERAL_SHADES } from '../../../packages/diagrams/src/tokens';

export const PX = 96;
const FONT = 'Inter, "Helvetica Neue", Arial, sans-serif';
const INK = DIAGRAM_COLORS.ink;
const SOFT = DIAGRAM_COLORS.inkSoft;
const MARGIN = 0.3;
const GAP = 0.35;
const PAGE_W = 7.5; // a letter page with 1/2 in margins
const LABEL_H = 0.42;
const FINES_PATCH = 0.35; // inches; patch shown for pieces under 3 units wide

export interface StoneItem { kind: 'stone'; name: string; size: string; in: number; seed: number }
export interface ObjectItem { kind: 'object'; id: string; shape: string; name: string; size: string; w: number; h: number; mark?: string }
export type Item = StoneItem | ObjectItem;

export interface SizeCheckInput {
  title: string;
  subtitle?: string;
  items: Item[];
  caption: string[];
}

const r2 = (v: number) => Math.round(v * 100) / 100;
const px = (inches: number) => r2(inches * PX);
const textW = (s: string, sizePx: number) => (s.length * sizePx * 0.56) / PX; // rough width in inches

function stone(cx: number, cy: number, d: number, seed: number): string {
  const rng = createRng(seed);
  if (d * PX < 3) {
    // Too small to draw one piece: a patch of specks, each as wide as the size (at least 1 unit).
    const half = px(FINES_PATCH / 2);
    const r = Math.max(r2((d * PX) / 2), 0.5);
    const dots = Array.from({ length: 160 }, () => `<circle cx="${r2(cx + (rng() * 2 - 1) * half)}" cy="${r2(cy + (rng() * 2 - 1) * half * 0.9)}" r="${r}"/>`);
    return `<rect x="${r2(cx - half)}" y="${r2(cy - half * 0.92)}" width="${r2(half * 2)}" height="${r2(half * 1.84)}" fill="${MINERAL_SHADES.finesTop}" stroke="${MINERAL_SHADES.stoneDark}" stroke-width="0.6" stroke-dasharray="2 2"/><g fill="${MINERAL_SHADES.stoneDeep}">${dots.join('')}</g>`;
  }
  const n = 9;
  const raw = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + (rng() - 0.5) * 0.35;
    const rr = 0.82 + rng() * 0.18;
    return [Math.cos(a) * rr, Math.sin(a) * rr * 0.9];
  });
  // Scale so the drawn width is exactly the sieve opening.
  const xs = raw.map((p) => p[0]);
  const ys = raw.map((p) => p[1]);
  const w = Math.max(...xs) - Math.min(...xs);
  const midX = (Math.max(...xs) + Math.min(...xs)) / 2;
  const midY = (Math.max(...ys) + Math.min(...ys)) / 2;
  const k = (d * PX) / w;
  const pts = raw.map(([x, y]) => [r2(cx + (x - midX) * k), r2(cy + (y - midY) * k)]);
  const path = `M${pts.map((p) => p.join(',')).join(' L')} Z`;
  const facet = pts.slice(0, 4).map(([x, y]) => [r2(cx + (x - cx) * 0.55 - d * PX * 0.06), r2(cy + (y - cy) * 0.55 - d * PX * 0.08)]);
  const sw = Math.min(1.2, Math.max(0.5, d * PX * 0.02));
  return [
    `<path d="${path}" fill="${MINERAL_SHADES.stoneMid}" stroke="${MINERAL_SHADES.stoneDeep}" stroke-width="${sw}" stroke-linejoin="round"/>`,
    d * PX > 14 ? `<path d="M${facet.map((p) => p.join(',')).join(' L')} Z" fill="${MINERAL_SHADES.stoneLight}" opacity="0.7"/>` : '',
  ].join('');
}

function coin(cx: number, cy: number, d: number, mark = ''): string {
  const r = px(d / 2);
  return [
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${MINERAL_SHADES.coinFaceMid}" stroke="${INK}" stroke-width="1.2"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${r2(r * 0.86)}" fill="none" stroke="${SOFT}" stroke-width="0.8" opacity="0.8"/>`,
    `<text x="${cx}" y="${r2(cy + r * 0.16)}" text-anchor="middle" font-family='${FONT}' font-size="${r2(Math.max(7, r * 0.42))}" font-weight="700" fill="${SOFT}">${escapeSvgText(mark)}</text>`,
  ].join('');
}

function ball(shape: string, cx: number, cy: number, d: number, id: string): string {
  const r = px(d / 2);
  const clip = `${id}-clip`;
  const out = [`<defs><clipPath id="${clip}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath></defs>`];
  const fill = shape === 'tennis' ? '#DDE3A6' : DIAGRAM_COLORS.white;
  out.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`);
  if (shape === 'golf') {
    const step = px(0.13);
    const dots: string[] = [];
    for (let row = -12; row <= 12; row++) {
      for (let col = -12; col <= 12; col++) {
        const x = cx + col * step + (row % 2 ? step / 2 : 0);
        const y = cy + row * step * 0.87;
        if ((x - cx) ** 2 + (y - cy) ** 2 < (r - 2) ** 2) dots.push(`<circle cx="${r2(x)}" cy="${r2(y)}" r="${px(0.04)}"/>`);
      }
    }
    out.push(`<g fill="${SOFT}" opacity="0.22">${dots.join('')}</g>`);
  } else if (shape === 'tennis') {
    out.push(`<g clip-path="url(#${clip})" fill="none" stroke="${DIAGRAM_COLORS.white}" stroke-width="${r2(r * 0.07)}">`
      + `<path d="M${r2(cx - r)},${r2(cy - r * 0.5)} C${r2(cx - r * 0.2)},${r2(cy - r * 0.55)} ${r2(cx - r * 0.2)},${r2(cy + r * 0.55)} ${r2(cx - r)},${r2(cy + r * 0.5)}"/>`
      + `<path d="M${r2(cx + r)},${r2(cy - r * 0.5)} C${r2(cx + r * 0.2)},${r2(cy - r * 0.55)} ${r2(cx + r * 0.2)},${r2(cy + r * 0.55)} ${r2(cx + r)},${r2(cy + r * 0.5)}"/></g>`);
  } else if (shape === 'baseball') {
    const seam = (s: number) => `M${r2(cx + s * r * 0.95)},${r2(cy - r * 0.55)} C${r2(cx + s * r * 0.35)},${r2(cy - r * 0.35)} ${r2(cx + s * r * 0.35)},${r2(cy + r * 0.35)} ${r2(cx + s * r * 0.95)},${r2(cy + r * 0.55)}`;
    out.push(`<g clip-path="url(#${clip})" fill="none" stroke="${DIAGRAM_COLORS.signalRed}" stroke-width="1.2"><path d="${seam(-1)}"/><path d="${seam(1)}"/>`
      + `<path d="${seam(-1)}" stroke-width="${r2(r * 0.09)}" stroke-dasharray="1.2 ${r2(r * 0.07)}" opacity="0.8"/><path d="${seam(1)}" stroke-width="${r2(r * 0.09)}" stroke-dasharray="1.2 ${r2(r * 0.07)}" opacity="0.8"/></g>`);
  } else if (shape === 'soccer') {
    const pent = (R: number, rot: number) => Array.from({ length: 5 }, (_, i) => {
      const a = rot + (i / 5) * Math.PI * 2;
      return [r2(cx + Math.cos(a) * R), r2(cy + Math.sin(a) * R)];
    });
    const inner = pent(r * 0.28, -Math.PI / 2);
    const spokes = pent(r * 0.62, -Math.PI / 2);
    out.push(`<path d="M${inner.map((p) => p.join(',')).join(' L')} Z" fill="${INK}"/>`);
    out.push(`<g stroke="${INK}" stroke-width="1.2" fill="none">${inner.map((p, i) => `<line x1="${p[0]}" y1="${p[1]}" x2="${spokes[i][0]}" y2="${spokes[i][1]}"/>`).join('')}</g>`);
    out.push(`<g clip-path="url(#${clip})">${spokes.map((p) => {
      const a = Math.atan2(p[1] - cy, p[0] - cx);
      const outer = pent(r * 0.24, a).map(([x, y]) => [r2(x + Math.cos(a) * r * 0.62), r2(y + Math.sin(a) * r * 0.62)]);
      return `<path d="M${outer.map((q) => q.join(',')).join(' L')} Z" fill="${INK}"/>`;
    }).join('')}</g>`);
  }
  out.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${INK}" stroke-width="1.2"/>`);
  return out.join('');
}

function flat(shape: string, x: number, y: number, w: number, h: number): string {
  const W = px(w);
  const H = px(h);
  if (shape === 'brick') {
    return `<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="2" fill="#B9806A" stroke="${INK}" stroke-width="1.2"/>`
      + `<rect x="${r2(x + 4)}" y="${r2(y + 4)}" width="${r2(W - 8)}" height="${r2(H - 8)}" fill="none" stroke="#9A6551" stroke-width="0.8" opacity="0.6"/>`;
  }
  // Dollar bill: border and portrait oval only, no artwork.
  const inset = px(0.12);
  return [
    `<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="3" fill="#E4E9DD" stroke="${INK}" stroke-width="1.2"/>`,
    `<rect x="${r2(x + inset)}" y="${r2(y + inset)}" width="${r2(W - 2 * inset)}" height="${r2(H - 2 * inset)}" fill="none" stroke="#7F8C76" stroke-width="1"/>`,
    `<ellipse cx="${r2(x + W / 2)}" cy="${r2(y + H / 2)}" rx="${px(0.55)}" ry="${px(0.7)}" fill="none" stroke="#7F8C76" stroke-width="1"/>`,
    `<text x="${r2(x + inset + 6)}" y="${r2(y + inset + 18)}" font-family='${FONT}' font-size="16" font-weight="700" fill="#7F8C76">1</text>`,
    `<text x="${r2(x + W - inset - 6)}" y="${r2(y + H - inset - 6)}" text-anchor="end" font-family='${FONT}' font-size="16" font-weight="700" fill="#7F8C76">1</text>`,
  ].join('');
}

function itemBox(it: Item) {
  if (it.kind === 'stone') return it.in * PX < 3 ? { w: FINES_PATCH, h: FINES_PATCH * 0.92 } : { w: it.in, h: it.in * 0.92 };
  return { w: it.w, h: it.h };
}

function renderItem(it: Item, x: number, baseY: number, idx: number): string {
  const { w, h } = itemBox(it);
  const cx = px(x + w / 2);
  const cy = px(baseY - h / 2);
  if (it.kind === 'stone') return stone(cx, cy, it.in, it.seed);
  if (it.shape === 'coin' && it.id === 'quarter') return renderUsQuarter({ idPrefix: `sc${idx}`, cx, cy, pxPerInch: PX });
  if (it.shape === 'coin' && it.id === 'dime') return renderUsDime({ idPrefix: `sc${idx}`, cx, cy, pxPerInch: PX });
  if (it.shape === 'coin') return coin(cx, cy, it.w, it.mark);
  if (it.shape === 'bill' || it.shape === 'brick') return flat(it.shape, px(x), px(baseY - h), w, h);
  return ball(it.shape, cx, cy, w, `sc${idx}`);
}

function wrap(text: string, maxIn: number, sizePx: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (textW(next, sizePx) > maxIn && line) { lines.push(line); line = w; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Returns the SVG markup and its size in inches. */
export function buildSizeCheckSvg(input: SizeCheckInput): { svg: string; widthIn: number; heightIn: number } {
  const slots = input.items.map((it) => {
    const b = itemBox(it);
    return { it, ...b, slot: Math.max(b.w, textW(it.name, 12), textW(it.size, 11)) };
  });
  const contentW = Math.max(PAGE_W - 2 * MARGIN, ...slots.map((s) => s.slot));
  const rows: (typeof slots)[] = [];
  let row: typeof slots = [];
  let used = 0;
  for (const s of slots) {
    const need = (row.length ? GAP : 0) + s.slot;
    if (row.length && used + need > contentW) { rows.push(row); row = []; used = 0; }
    used += (row.length ? GAP : 0) + s.slot;
    row.push(s);
  }
  if (row.length) rows.push(row);

  const parts: string[] = [];
  let y = MARGIN;
  parts.push(`<text x="${px(MARGIN)}" y="${px(y + 0.17)}" font-family='${FONT}' font-size="16" font-weight="600" fill="${INK}">${escapeSvgText(input.title)}</text>`);
  y += 0.25;
  if (input.subtitle) {
    for (const l of wrap(input.subtitle, contentW, 11)) {
      y += 0.17;
      parts.push(`<text x="${px(MARGIN)}" y="${px(y)}" font-family='${FONT}' font-size="11" fill="${SOFT}">${escapeSvgText(l)}</text>`);
    }
  }
  y += 0.3;

  let idx = 0;
  for (const r of rows) {
    const rowH = Math.max(...r.map((s) => s.h));
    const baseY = y + rowH;
    let x = MARGIN;
    for (const s of r) {
      const sx = x + (s.slot - s.w) / 2;
      parts.push(`<g data-item="${escapeSvgText(s.it.kind === 'stone' ? 'stone' : s.it.id)}">${renderItem(s.it, sx, baseY, idx++)}</g>`);
      const tx = px(x + s.slot / 2);
      parts.push(`<text x="${tx}" y="${px(baseY + 0.2)}" text-anchor="middle" font-family='${FONT}' font-size="12" font-weight="600" fill="${INK}">${escapeSvgText(s.it.name)}</text>`);
      parts.push(`<text x="${tx}" y="${px(baseY + 0.36)}" text-anchor="middle" font-family='${FONT}' font-size="11" fill="${SOFT}">${escapeSvgText(s.it.size)}</text>`);
      x += s.slot + GAP;
    }
    y = baseY + LABEL_H + 0.2;
  }

  parts.push(renderScaleBar({ x: px(MARGIN) - 10, y: px(y), pxPerInch: PX, label: '1 in', fontSize: 11, darkBacking: false }));
  y += 0.6;
  for (const para of input.caption) {
    for (const l of wrap(para, contentW, 10)) {
      y += 0.16;
      parts.push(`<text x="${px(MARGIN)}" y="${px(y)}" font-family='${FONT}' font-size="10" fill="${SOFT}">${escapeSvgText(l)}</text>`);
    }
    y += 0.05;
  }
  y += MARGIN;

  const widthIn = r2(contentW + 2 * MARGIN);
  const heightIn = r2(y);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${widthIn}in" height="${heightIn}in" viewBox="0 0 ${px(widthIn)} ${px(heightIn)}" role="img" aria-label="${escapeSvgText(input.title)}">`
    + `<title>${escapeSvgText(input.title)}</title>`
    + `<rect width="100%" height="100%" fill="${DIAGRAM_COLORS.white}"/>`
    + parts.join('')
    + '</svg>';
  return { svg, widthIn, heightIn };
}
