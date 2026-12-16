/** Renders gallery/index.html: a static, dependency-free download page for the built files. */

import type { ManifestItem } from './build-gallery';

interface CreditInfo {
  readonly credit: string;
  readonly license: string;
  readonly licenseUrl: string;
}

const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const kb = (n: number): string => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

const GROUP_LABELS = {
  diagram: { en: 'Diagrams', es: 'Diagramas' },
  material: { en: 'Materials, drawn from their records', es: 'Materiales, dibujados a partir de sus registros' },
  name: { en: 'Spec names', es: 'Nombres de especificación' },
  texture: { en: 'Material textures', es: 'Texturas de materiales' },
  reference: { en: 'Scale and props', es: 'Escala y accesorios' },
} as const;

export function renderGalleryPage(items: readonly ManifestItem[], c: CreditInfo): string {
  const plain = c.credit;
  const withLicense = `${c.credit}, ${c.license}, ${c.licenseUrl}`;
  const html = `<a href="https://openaggregate.org">OpenAggregate</a> (openaggregate.org), <a href="${c.licenseUrl}">${c.license}</a>`;

  const sections = (['diagram', 'material', 'name', 'texture', 'reference'] as const).map((group) => {
    const cards = items
      .filter((i) => i.group === group)
      .map((i) => `
      <article class="card" data-locale="${i.locale}" id="${esc(i.id)}-${i.locale}">
        <a class="thumb" href="${esc(i.png)}"><img src="${esc(i.svg)}" alt="${esc(i.title)}" loading="lazy" width="${i.width}" height="${i.height}"></a>
        <h3>${esc(i.title)}</h3>
        <div class="dl">
          <a href="${esc(i.svg)}" download>SVG <span>${kb(i.svgBytes)}</span></a>
          <a href="${esc(i.png)}" download>PNG <span>${kb(i.pngBytes)}</span></a>
        </div>
      </article>`)
      .join('');
    return `
    <section data-group="${group}">
      <h2><span lang="en">${GROUP_LABELS[group].en}</span><span lang="es">${GROUP_LABELS[group].es}</span></h2>
      <div class="grid">${cards}
      </div>
    </section>`;
  });

  return `<!doctype html>
<html lang="en" data-locale="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Diagram gallery · OpenAggregate</title>
<meta name="description" content="Free diagrams and true-scale material textures for stone, sand and gravel. SVG and PNG, English and Spanish. CC BY 4.0.">
<style>
  :root { --ink:#1B1B1A; --soft:#5C5C59; --rule:#CFCFCB; --paper:#F5F5F3; --accent:#1F9A8A; --accent-ink:#167567; }
  * { box-sizing: border-box; }
  body { margin:0; font: 16px/1.5 Inter, "Helvetica Neue", Arial, system-ui, sans-serif; color:var(--ink); background:#fff; }
  header, main, footer { max-width: 1180px; margin: 0 auto; padding: 0 20px; }
  header { padding-top: 32px; }
  h1 { font-size: 30px; line-height:1.2; margin: 0 0 8px; }
  .lede { color: var(--soft); max-width: 70ch; margin: 0 0 20px; }
  .credit { border:1px solid var(--rule); background:var(--paper); border-radius:10px; padding:16px; margin: 0 0 24px; }
  .credit p { margin:0 0 10px; }
  .credit code { display:block; font: 14px/1.4 Menlo, Consolas, monospace; background:#fff; border:1px solid var(--rule); border-radius:6px; padding:8px 10px; margin: 0 0 8px; overflow-x:auto; white-space: pre-wrap; word-break: break-word; }
  .row { display:flex; gap:8px; flex-wrap:wrap; align-items:center; }
  button { font: inherit; font-size: 14px; border:1px solid var(--ink); background:#fff; color:var(--ink); border-radius:6px; padding:6px 12px; cursor:pointer; }
  button[aria-pressed="true"] { background: var(--ink); color:#fff; }
  button.copied { border-color: var(--accent-ink); color: var(--accent-ink); }
  .toolbar { display:flex; gap:16px; flex-wrap:wrap; align-items:center; margin: 0 0 8px; }
  h2 { font-size: 22px; margin: 32px 0 12px; }
  .grid { display:grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; }
  .card { border:1px solid var(--rule); border-radius:10px; overflow:hidden; display:flex; flex-direction:column; }
  .thumb { display:block; background: var(--paper); padding: 8px; }
  .thumb img { width:100%; height:auto; display:block; }
  .card h3 { font-size: 15px; line-height:1.35; margin: 10px 12px 6px; }
  .dl { display:flex; gap:8px; padding: 0 12px 12px; margin-top:auto; }
  .dl a { flex:1; text-align:center; text-decoration:none; color:var(--ink); border:1px solid var(--ink); border-radius:6px; padding:6px 0; font-weight:600; font-size:14px; }
  .dl a span { font-weight:400; color: var(--soft); }
  .dl a:hover, .dl a:focus { background: var(--ink); color:#fff; }
  .dl a:hover span, .dl a:focus span { color:#ddd; }
  [data-locale="en"] .card[data-locale="es"], [data-locale="es"] .card[data-locale="en"] { display:none; }
  [data-locale="en"] [lang="es"], [data-locale="es"] [lang="en"] { display:none; }
  footer { color: var(--soft); font-size: 14px; padding-top: 32px; padding-bottom: 48px; }
  a { color: var(--accent-ink); }
</style>
</head>
<body>
<header>
  <h1><span lang="en">Diagram gallery</span><span lang="es">Galería de diagramas</span></h1>
  <p class="lede"><span lang="en">Free pictures of stone, sand and gravel for websites, quotes, signs, classes and guidance. Every file is free to use, change and sell with, as long as you give credit. Pictures are illustrative, not engineering: the state or project spec prevails.</span><span lang="es">Imágenes gratuitas de piedra, arena y grava para sitios web, cotizaciones, letreros, clases y guías. Puede usarlas, modificarlas y venderlas siempre que dé crédito. Son ilustrativas, no de ingeniería: prevalece la especificación del estado o del proyecto.</span></p>
  <div class="credit">
    <p><strong><span lang="en">Copy the credit line</span><span lang="es">Copie la línea de crédito</span></strong> · <a href="${c.licenseUrl}">${c.license}</a></p>
    <code id="c-plain">${esc(plain)}</code>
    <code id="c-license">${esc(withLicense)}</code>
    <code id="c-html">${esc(html)}</code>
    <div class="row">
      <button type="button" data-copy="c-plain"><span lang="en">Copy credit</span><span lang="es">Copiar crédito</span></button>
      <button type="button" data-copy="c-license"><span lang="en">Copy with license</span><span lang="es">Copiar con licencia</span></button>
      <button type="button" data-copy="c-html"><span lang="en">Copy HTML</span><span lang="es">Copiar HTML</span></button>
    </div>
  </div>
  <div class="toolbar" role="group" aria-label="Language">
    <div class="row">
      <button type="button" data-set-locale="en" aria-pressed="true">English</button>
      <button type="button" data-set-locale="es" aria-pressed="false">Español</button>
    </div>
  </div>
</header>
<main>${sections.join('')}
</main>
<footer>
  <p><span lang="en">Every SVG carries the credit line in the picture and in its metadata. If you change a picture, say so, for example "adapted from ${esc(plain)}". Credit does not mean endorsement by anyone named.</span><span lang="es">Cada SVG lleva la línea de crédito en la imagen y en sus metadatos. Si modifica una imagen, indíquelo, por ejemplo "adaptado de ${esc(plain)}". El crédito no implica respaldo de nadie mencionado.</span></p>
  <p><span lang="en">Sources for every number are listed in</span><span lang="es">Las fuentes de cada número están en</span> <a href="SOURCES.md">SOURCES.md</a>. <span lang="en">Generator code (MIT):</span><span lang="es">Código del generador (MIT):</span> <a href="https://github.com/hellogravel/openaggregate/tree/main/packages/diagrams">packages/diagrams</a>.</p>
</footer>
<script>
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = document.getElementById(b.getAttribute('data-copy')).textContent;
      navigator.clipboard.writeText(t).then(function () {
        b.classList.add('copied');
        setTimeout(function () { b.classList.remove('copied'); }, 1500);
      });
    });
  });
  function setLocale(l) {
    document.documentElement.setAttribute('data-locale', l);
    document.documentElement.setAttribute('lang', l);
    document.querySelectorAll('[data-set-locale]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-set-locale') === l));
    });
  }
  document.querySelectorAll('[data-set-locale]').forEach(function (b) {
    b.addEventListener('click', function () { setLocale(b.getAttribute('data-set-locale')); });
  });
  if ((navigator.language || '').slice(0, 2) === 'es') setLocale('es');
</script>
</body>
</html>
`;
}
