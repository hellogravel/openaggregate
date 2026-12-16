// The printable paper objects, built from the same data as the downloads. MIT licensed.
// The PDFs and SVG previews are written to /downloads/objects/ by tools/print.mjs at build.
import { OBJECTS, buildAll } from '../../../tools/print/objects.mjs';
import { materials, sources, sieves, terms } from './data.js';

const built = buildAll({
  sieves: { sieves },
  sources: { sources },
  terms: { terms },
  materials: materials.map((record) => ({ record })),
});

export const PAPER_LABEL = { letter: 'Letter (8.5 x 11 in)', a4: 'A4 (210 x 297 mm)' };
export const LANG_LABEL = { en: 'English', es: 'Español' };

export const objects = OBJECTS.map((o) => {
  const files = built.filter((b) => b.id === o.id);
  const en = files.find((b) => b.lang === 'en' && b.paper === 'letter');
  return {
    id: o.id,
    name: o.en.name,
    nameEs: o.es.name,
    summary: o.en.summary,
    use: o.use,
    limits: o.limits,
    preview: `/downloads/objects/${o.id}.en.letter.svg`,
    previewSize: { w: Math.round(en.page.w * 4), h: Math.round(en.page.h * 4) },
    downloads: files.map((b) => ({ lang: b.lang, paper: b.paper, href: `/downloads/objects/${b.file}.pdf` })),
    cites: en.cites,
  };
});
