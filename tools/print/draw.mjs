// A tiny drawing layer for print files: one list of shapes in millimetres, written out as
// a PDF (for printing at true size) and as an SVG (for previews on the site).
// No dependencies; text uses the PDF standard fonts Helvetica and Helvetica-Bold.
// MIT licensed.
import { FIRST, WIDTHS } from './font-metrics.mjs';

export const MM_PER_IN = 25.4; // exact, by definition of the inch
const PT_PER_MM = 72 / MM_PER_IN;

/** Paper sizes in mm. Letter is 8.5 x 11 in; A4 is 210 x 297 mm (ISO 216). */
export const PAPER = {
  letter: { w: 8.5 * MM_PER_IN, h: 11 * MM_PER_IN, label: 'Letter' },
  a4: { w: 210, h: 297, label: 'A4' },
};

// Characters outside WinAnsi are swapped for plain ones so the text prints everywhere.
const SWAP = { '–': '-', '—': '-', '‘': "'", '’': "'", '“': '"', '”': '"', '•': '·', ' ': ' ' };
export const clean = (s) => String(s).replace(/[–—‘’“”• ]/g, (c) => SWAP[c]);

const fontName = (bold) => (bold ? 'Helvetica-Bold' : 'Helvetica');

/** Width of a string in mm at a font size in pt. */
export function textWidth(s, size, bold = false) {
  const w = WIDTHS[fontName(bold)];
  let units = 0;
  for (const ch of clean(s)) {
    const c = ch.charCodeAt(0);
    units += (c >= FIRST && c <= 255 ? w[c - FIRST] : 0) || 556;
  }
  return (units / 1000) * size / PT_PER_MM;
}

/** Break text into lines no wider than maxW mm. */
export function wrap(s, size, maxW, bold = false) {
  const lines = [];
  for (const para of clean(s).split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (line && textWidth(next, size, bold) > maxW) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  return lines;
}

/** A page: collect shapes, then write PDF or SVG. Coordinates in mm, y down from the top. */
export class Page {
  constructor(paper) {
    this.w = paper.w;
    this.h = paper.h;
    this.ops = [];
  }
  line(x1, y1, x2, y2, o = {}) {
    this.ops.push({ t: 'line', x1, y1, x2, y2, w: o.w ?? 0.25, color: o.color ?? '#1E2A2E', dash: o.dash });
    return this;
  }
  rect(x, y, w, h, o = {}) {
    this.ops.push({ t: 'rect', x, y, w, h, stroke: o.stroke === undefined ? '#1E2A2E' : o.stroke, fill: o.fill ?? null, lw: o.w ?? 0.25, dash: o.dash, role: o.role });
    return this;
  }
  poly(points, o = {}) {
    this.ops.push({ t: 'poly', points, stroke: o.stroke === undefined ? '#1E2A2E' : o.stroke, fill: o.fill ?? null, lw: o.w ?? 0.25, close: o.close ?? true });
    return this;
  }
  /** Text with its baseline at y. align: left, center, right. size in pt. */
  text(x, y, s, o = {}) {
    this.ops.push({ t: 'text', x, y, s: clean(s), size: o.size ?? 9, bold: !!o.bold, align: o.align ?? 'left', color: o.color ?? '#1E2A2E', rotate: o.rotate ?? 0 });
    return this;
  }
  /** Wrapped text block; returns the y below the last line. */
  para(x, y, s, maxW, o = {}) {
    const size = o.size ?? 9;
    const lead = o.lead ?? size * 0.3528 * 1.35;
    const lines = wrap(s, size, maxW, o.bold);
    lines.forEach((ln, i) => this.text(x, y + i * lead, ln, o));
    return y + lines.length * lead;
  }

  /** PDF 1.4, one page, uncompressed and deterministic. */
  toPdf(title) {
    const H = this.h;
    const pt = (v) => +(v * PT_PER_MM).toFixed(3);
    const rgb = (hex) => {
      const n = parseInt(hex.slice(1), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => +(v / 255).toFixed(4)).join(' ');
    };
    const dash = (d) => (d ? `[${d.map(pt).join(' ')}] 0 d` : '[] 0 d');
    const esc = (s) => s.replace(/[\\()]/g, (c) => `\\${c}`);
    const latin1 = (s) => Buffer.from(s, 'latin1');
    const out = [];
    for (const op of this.ops) {
      if (op.t === 'line') {
        out.push(`${pt(op.w)} w ${rgb(op.color)} RG ${dash(op.dash)} ${pt(op.x1)} ${pt(H - op.y1)} m ${pt(op.x2)} ${pt(H - op.y2)} l S`);
      } else if (op.t === 'rect' || op.t === 'poly') {
        const path = op.t === 'rect'
          ? `${pt(op.x)} ${pt(H - op.y - op.h)} ${pt(op.w)} ${pt(op.h)} re`
          : op.points.map(([x, y], i) => `${pt(x)} ${pt(H - y)} ${i ? 'l' : 'm'}`).join(' ') + (op.close ? ' h' : '');
        const paint = op.fill && op.stroke ? 'B' : op.fill ? 'f' : 'S';
        out.push(`${pt(op.lw)} w ${op.stroke ? `${rgb(op.stroke)} RG` : ''} ${op.fill ? `${rgb(op.fill)} rg` : ''} ${dash(op.dash)} ${path} ${paint}`);
      } else if (op.t === 'text') {
        const wmm = textWidth(op.s, op.size, op.bold);
        const dx = op.align === 'center' ? -wmm / 2 : op.align === 'right' ? -wmm : 0;
        const f = op.bold ? '/F2' : '/F1';
        if (op.rotate) {
          const a = (-op.rotate * Math.PI) / 180;
          const c = +Math.cos(a).toFixed(6), s = +Math.sin(a).toFixed(6);
          const ox = op.x + dx * Math.cos(-a), oy = op.y + dx * Math.sin(-a);
          out.push(`BT ${f} ${op.size} Tf ${rgb(op.color)} rg ${c} ${s} ${-s} ${c} ${pt(ox)} ${pt(H - oy)} Tm (${esc(op.s)}) Tj ET`);
        } else {
          out.push(`BT ${f} ${op.size} Tf ${rgb(op.color)} rg ${pt(op.x + dx)} ${pt(H - op.y)} Td (${esc(op.s)}) Tj ET`);
        }
      }
    }
    const content = latin1(out.join('\n'));
    const objs = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pt(this.w)} ${pt(this.h)}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>`,
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
      null, // content stream
      `<< /Title (${esc(clean(title))}) /Creator (OpenAggregate print tools) >>`,
    ];
    const parts = [latin1('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n')];
    let offset = parts[0].length;
    const xref = [];
    objs.forEach((body, i) => {
      xref.push(offset);
      const chunk = body === null
        ? Buffer.concat([latin1(`${i + 1} 0 obj\n<< /Length ${content.length} >>\nstream\n`), content, latin1('\nendstream\nendobj\n')])
        : latin1(`${i + 1} 0 obj\n${body}\nendobj\n`);
      parts.push(chunk);
      offset += chunk.length;
    });
    const table = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${xref.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`;
    parts.push(latin1(`${table}trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info 7 0 R >>\nstartxref\n${offset}\n%%EOF\n`));
    return Buffer.concat(parts);
  }

  /** SVG in mm, for previews. */
  toSvg(title) {
    const n = (v) => +v.toFixed(3);
    const x = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const dash = (d) => (d ? ` stroke-dasharray="${d.map(n).join(' ')}"` : '');
    const body = this.ops.map((op) => {
      if (op.t === 'line') return `<line x1="${n(op.x1)}" y1="${n(op.y1)}" x2="${n(op.x2)}" y2="${n(op.y2)}" stroke="${op.color}" stroke-width="${n(op.w)}"${dash(op.dash)}/>`;
      if (op.t === 'rect') return `<rect x="${n(op.x)}" y="${n(op.y)}" width="${n(op.w)}" height="${n(op.h)}" fill="${op.fill ?? 'none'}" stroke="${op.stroke ?? 'none'}" stroke-width="${n(op.lw)}"${dash(op.dash)}/>`;
      if (op.t === 'poly') return `<${op.close ? 'polygon' : 'polyline'} points="${op.points.map(([a, b]) => `${n(a)},${n(b)}`).join(' ')}" fill="${op.fill ?? 'none'}" stroke="${op.stroke ?? 'none'}" stroke-width="${n(op.lw)}"/>`;
      const anchor = { left: 'start', center: 'middle', right: 'end' }[op.align];
      const rot = op.rotate ? ` transform="rotate(${op.rotate} ${n(op.x)} ${n(op.y)})"` : '';
      return `<text x="${n(op.x)}" y="${n(op.y)}" font-size="${n(op.size / PT_PER_MM)}" font-weight="${op.bold ? 700 : 400}" text-anchor="${anchor}" fill="${op.color}"${rot}>${x(op.s)}</text>`;
    }).join('\n');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${n(this.w)}mm" height="${n(this.h)}mm" viewBox="0 0 ${n(this.w)} ${n(this.h)}" font-family="Helvetica, Arial, sans-serif">\n<title>${x(clean(title))}</title>\n<rect width="100%" height="100%" fill="#fff"/>\n${body}\n</svg>\n`;
  }
}
