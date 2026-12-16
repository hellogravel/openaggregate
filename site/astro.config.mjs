import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { DIAGRAMS, isIndexable } from './src/data/diagrams.js';

// Pages kept out of the sitemap: they carry noindex until their gate is met.
const NOINDEX = new Set([
  ...DIAGRAMS.filter((d) => d.layers && !isIndexable(d)).map((d) => `/diagrams/${d.slug}/`),
  '/objects/',
  '/search/',
]);

export default defineConfig({
  site: 'https://openaggregate.org',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [sitemap({ filter: (page) => !NOINDEX.has(new URL(page).pathname) })],
  vite: { server: { fs: { allow: ['..'] } } },
});
