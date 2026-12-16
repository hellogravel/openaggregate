// Pictures from gallery/ (built by packages/diagrams). Missing files mean the gallery has
// not landed yet; pages that need a picture are then skipped.
const svgUrls = import.meta.glob('../../../gallery/files/*.svg', { eager: true, query: '?url', import: 'default' });
const pngUrls = import.meta.glob('../../../gallery/files/*.png', { eager: true, query: '?url', import: 'default' });
const manifests = import.meta.glob('../../../gallery/manifest.json', { eager: true, import: 'default' });
const manifest = Object.values(manifests)[0];

const byName = (urls) => Object.fromEntries(Object.entries(urls).map(([p, u]) => [p.split('/').pop(), u]));
const svgs = byName(svgUrls);
const pngs = byName(pngUrls);

/** { id, locale, title, description, svg, png, width, height } or undefined. */
export function picture(id, locale = 'en') {
  const svg = svgs[`${id}.${locale}.svg`];
  if (!svg) return undefined;
  const item = manifest?.items?.find((i) => i.id === id && i.locale === locale) ?? {};
  return { id, locale, title: item.title ?? id, description: item.description ?? '', width: item.width, height: item.height, svg, png: pngs[`${id}.${locale}.png`] };
}
export const hasGallery = Object.keys(svgs).length > 0;
