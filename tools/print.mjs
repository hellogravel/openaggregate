#!/usr/bin/env node
// Build the printable paper objects: one PDF per object, language and paper size, plus an
// SVG preview of each, into print/dist/ (or the folder given). Refuses invalid data.
// MIT licensed (code); the files it writes are CC BY 4.0.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadData, validateAll } from './lib.mjs';
import { buildAll } from './print/objects.mjs';

const outDir = process.argv[2] || join(ROOT, 'print/dist');
const { errors } = validateAll();
if (errors.length) {
  console.error(`Refusing to build print files: ${errors.length} validation error(s). Run npm run validate.`);
  process.exit(1);
}
mkdirSync(outDir, { recursive: true });
const pages = buildAll(loadData());
for (const p of pages) {
  writeFileSync(join(outDir, `${p.file}.pdf`), p.page.toPdf(p.title));
  writeFileSync(join(outDir, `${p.file}.svg`), p.page.toSvg(p.title));
}
console.log(`Wrote ${pages.length} PDFs and SVG previews to ${outDir}`);
