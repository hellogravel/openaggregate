# site

The openaggregate.org website: a static [Astro](https://astro.build) site built from the repository's data. Code is MIT.

```sh
npm ci            # at the repo root (the exporter needs ajv)
cd site && npm ci
npm run dev       # http://localhost:4321
npm run build     # static files in site/dist/
```

`npm run build` first runs `tools/export.mjs` into `site/public/downloads/`, so the downloads on /data/ are the same files every page is built from. The exporter refuses to run on invalid data.

## Where things come from

| Page | Reads |
| --- | --- |
| /materials/, /materials/{id}/ | `data/materials/*.json`, `data/sources.json`, `data/sieves.json` |
| /names/, /names/{slug}/ | spec names in the material records; which names get a page: `src/data/name-pages.js` |
| /diagrams/, /diagrams/{slug}/ | pictures in `gallery/` (built by `packages/diagrams`); page list and layers: `src/data/diagrams.js` |
| /standards/, /standards/crosswalk/ | `data/standards.json`, `data/crosswalk.json` |
| /data/ | the export in `public/downloads/` |

## Gates kept in code

- A name page exists only for a designation that a material record cites to an agency spec.
- A diagram page is built only when its picture exists in `gallery/`. Layer depths show only with a citation; until every layer has one, the page is `noindex` and stays out of the sitemap.
- The standards catalog lists paid documents with a store link and no prices. It is never a source of numbers.
- Every number on a page is read from a record that carries its citation; pages show the source beside it.

## Theme

Neutral and unbranded: teal `#1F9A8A` (text teal `#17786B` for contrast), ink `#1E2A2E`, Space Grotesk headings, Inter body (self-hosted through Fontsource, no third-party font requests). Credit line in the footer: "OpenAggregate by Hello Gravel (openaggregate.org)".

## Deploy

openaggregate.org is served by Cloudflare Workers static assets (Hello Gravel's Cloudflare account), configured in `/wrangler.jsonc`. Workers Builds watches `main`: every push runs `npm run build:site` at the repo root, then `npx wrangler deploy`, which uploads `site/dist/`. Pull requests get preview URLs. `www.openaggregate.org`, `openaggregates.org` and `www.openaggregates.org` redirect (301) to `https://openaggregate.org` through zone redirect rules, not through this config.
