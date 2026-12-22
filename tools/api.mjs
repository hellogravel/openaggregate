#!/usr/bin/env node
// Build the read-only JSON API served at https://openaggregate.org/api/v1/.
// Static files only: every response is a file written here at build time from data/,
// gallery/ and packages/charts. Refuses to build from invalid data. MIT licensed.
//
//   node tools/api.mjs [outDir]   (default: dist/api/v1; the site build writes site/public/api/v1)
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, CREDIT, DATA_LICENSE, loadData, validateAll } from './lib.mjs';
import { bandsFromRecord, gradationChart, gradationChartForRecord } from '../packages/charts/src/index.js';
import { NAME_PAGES } from '../site/src/data/name-pages.js';
import { DIAGRAMS } from '../site/src/data/diagrams.js';

export const SITE = 'https://openaggregate.org';
export const API_BASE = `${SITE}/api/v1`;
export const API_VERSION = '1';
const LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/';
const COMBINED_CHART_MAX = 4;

export function buildApi(outDir = join(ROOT, 'dist/api/v1'), { root = ROOT } = {}) {
  const { errors } = validateAll({ root });
  if (errors.length) throw new Error(`Refusing to build the API: ${errors.length} validation error(s). Run npm run validate.`);
  const { sources, sieves, standards, crosswalk, terms, sizeSystems, soilTexture, materials } = loadData(root);
  const records = materials.map((m) => m.record).sort((a, b) => a.id.localeCompare(b.id));
  const NOTICE = records[0]?.notice ?? '';
  const srcById = new Map(sources.sources.map((s) => [s.id, s]));

  const envelope = (extra) => ({ credit: CREDIT, license: DATA_LICENSE, license_url: LICENSE_URL, notice: NOTICE, api_version: API_VERSION, ...extra });
  const files = [];
  const write = (rel, body) => {
    const p = join(outDir, rel);
    mkdirSync(join(p, '..'), { recursive: true });
    writeFileSync(p, typeof body === 'string' ? body : JSON.stringify(body, null, 1) + '\n');
    files.push(rel);
  };

  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const primary = (r) => (r.names.consumer.find((n) => n.primary) || r.names.consumer[0])?.name ?? r.title;
  const nameSlug = (key) => NAME_PAGES.find((p) => p.specs.includes(key))?.slug;

  // Charts: one per band, plus one combined chart when a record has a few bands.
  const chartsFor = new Map();
  for (const r of records) {
    // A band needs two sieves with a cited opening to draw a curve; others get no chart.
    const drawable = (b) => b.rows.filter((row) => sieves.sieves.some((s) => s.id === row.sieve && (s.opening_in ?? s.opening_mm) !== undefined)).length >= 2;
    const bands = bandsFromRecord(r, { sources: srcById }).filter(drawable);
    const list = [];
    for (const b of bands) {
      write(`charts/${r.id}/${b.key}.svg`, gradationChart({ sieves: sieves.sieves, bands: [b], title: `${cap(primary(r))}: ${b.label}`, subtitle: r.title, idPrefix: `oa-gc-${b.key}` }));
      list.push({ spec: b.key, label: b.label, svg: `${API_BASE}/charts/${r.id}/${b.key}.svg` });
    }
    if (bands.length > 1 && bands.length <= COMBINED_CHART_MAX) {
      write(`charts/${r.id}.svg`, gradationChartForRecord(r, sieves.sieves, { sources: srcById, specs: bands.map((b) => b.key), title: cap(primary(r)), subtitle: r.title }));
      list.unshift({ spec: null, label: 'All bands', svg: `${API_BASE}/charts/${r.id}.svg` });
    }
    chartsFor.set(r.id, list);
  }

  // Materials
  const citedSources = (node, out = new Set()) => {
    if (Array.isArray(node)) node.forEach((n) => citedSources(n, out));
    else if (node && typeof node === 'object') {
      if (typeof node.source === 'string' && srcById.has(node.source)) out.add(node.source);
      Object.values(node).forEach((v) => citedSources(v, out));
    }
    return out;
  };
  const summary = (r) => ({
    id: r.id,
    title: r.title,
    name: primary(r),
    category: r.category,
    status: r.status,
    summary: r.summary,
    spec_names: (r.names.spec || []).map((s) => `${s.jurisdiction.replace(/^US-/, '')} ${s.designation}`),
    bands: (r.gradations || []).length,
    properties: Object.keys(r.properties || {}),
    page: `${SITE}/materials/${r.id}/`,
    api: `${API_BASE}/materials/${r.id}.json`,
  });
  write('materials.json', envelope({ count: records.length, materials: records.map(summary) }));
  for (const r of records) {
    write(`materials/${r.id}.json`, envelope({
      page: `${SITE}/materials/${r.id}/`,
      charts: chartsFor.get(r.id),
      material: r,
      sources: [...citedSources(r)].sort().map((id) => srcById.get(id)),
    }));
  }

  // Names: every consumer, spec and trade name, flat, for lookup.
  const names = [];
  for (const r of records) {
    for (const n of r.names.consumer) names.push({ name: n.name, tier: 'consumer', lang: n.lang, material_id: r.id });
    for (const s of r.names.spec || []) {
      const g = (r.gradations || []).find((x) => x.spec === s.key);
      const slug = nameSlug(s.key);
      names.push({
        name: s.designation, tier: 'spec', lang: 'en', material_id: r.id, jurisdiction: s.jurisdiction, agency: s.agency, spec_key: s.key,
        spec_section: s.spec_section, match: s.match, has_band: Boolean(g), source: s.citation.source, locator: s.citation.locator,
        ...(slug ? { page: `${SITE}/names/${slug}/` } : {}),
      });
    }
    for (const t of r.names.trade || []) names.push({ name: t.name, tier: 'trade', lang: 'en', material_id: r.id, jurisdictions: t.jurisdictions, route: t.route });
  }
  write('names.json', envelope({ count: names.length, note: 'Spec names come from state agency spec books; trade names from supplier usage. One name can mean different materials in different states: check jurisdiction.', names }));

  // Reference tables, as published in data/.
  write('sieves.json', envelope({ note: sieves.note, sieves: sieves.sieves }));
  write('sources.json', envelope({ count: sources.sources.length, sources: sources.sources }));
  write('standards.json', envelope({ count: standards.standards.length, standards: standards.standards }));
  write('crosswalk.json', envelope({ count: crosswalk.rows.length, rows: crosswalk.rows }));
  write('size-systems.json', envelope({ note: sizeSystems.note, states: sizeSystems.states }));
  write('soil-texture.json', envelope({ note: soilTexture.note, classes: soilTexture.classes, separates: soilTexture.separates }));
  write('terms.json', envelope({ note: terms.note, count: terms.terms.length, terms: terms.terms }));

  // Diagrams: stable copies of the gallery SVGs.
  const manifestPath = join(root, 'gallery/manifest.json');
  const diagrams = [];
  if (existsSync(manifestPath)) {
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
    for (const item of manifest.items) {
      const src = join(root, 'gallery', item.svg);
      if (!existsSync(src)) continue;
      const file = item.svg.split('/').pop();
      mkdirSync(join(outDir, 'diagrams'), { recursive: true });
      copyFileSync(src, join(outDir, 'diagrams', file));
      files.push(`diagrams/${file}`);
      const page = DIAGRAMS.find((d) => d.pictures?.includes(item.id));
      diagrams.push({
        id: item.id, group: item.group, locale: item.locale, title: item.title, description: item.description,
        width: item.width, height: item.height, svg: `${API_BASE}/diagrams/${file}`,
        ...(page ? { page: `${SITE}/diagrams/${page.slug}/` } : {}),
      });
    }
  }
  write('diagrams.json', envelope({ count: diagrams.length, note: 'SVG files from the OpenAggregate gallery, English and Spanish. Keep the credit line that is in each file.', diagrams }));

  // JSON Schemas the records follow.
  for (const f of ['material', 'sources', 'standards', 'crosswalk', 'terms', 'size-systems', 'soil-texture']) write(`schema/${f}.schema.json`, readFileSync(join(root, `schema/${f}.schema.json`), 'utf8'));

  write('openapi.json', openapi());
  write('index.json', envelope({
    name: 'OpenAggregate API',
    description: 'Read-only JSON for stone, sand and gravel: materials, names by state, gradation bands, sieves, sources, standards, terms and diagrams. Every number cites a public source. Static files; no key, no rate limit beyond Cloudflare defaults.',
    docs: `${SITE}/connect/`,
    openapi: `${API_BASE}/openapi.json`,
    mcp: `${SITE}/mcp`,
    endpoints: {
      materials: `${API_BASE}/materials.json`,
      material: `${API_BASE}/materials/{id}.json`,
      names: `${API_BASE}/names.json`,
      sieves: `${API_BASE}/sieves.json`,
      sources: `${API_BASE}/sources.json`,
      standards: `${API_BASE}/standards.json`,
      crosswalk: `${API_BASE}/crosswalk.json`,
      size_systems: `${API_BASE}/size-systems.json`,
      soil_texture: `${API_BASE}/soil-texture.json`,
      terms: `${API_BASE}/terms.json`,
      diagrams: `${API_BASE}/diagrams.json`,
      chart: `${API_BASE}/charts/{material_id}/{spec_key}.svg`,
      schema: `${API_BASE}/schema/material.schema.json`,
    },
    counts: { materials: records.length, names: names.length, sources: sources.sources.length, standards: standards.standards.length, terms: terms.terms.length, diagrams: diagrams.length },
  }));
  return { outDir, files };
}

function openapi() {
  const env = { credit: { type: 'string' }, license: { type: 'string' }, license_url: { type: 'string' }, notice: { type: 'string' }, api_version: { type: 'string' } };
  const json = (description, props = {}) => ({ description, content: { 'application/json': { schema: { type: 'object', properties: { ...env, ...props } } } } });
  const get = (summary, operationId, response, parameters) => ({ get: { summary, operationId, ...(parameters ? { parameters } : {}), responses: { 200: response, ...(parameters ? { 404: { description: 'Not found' } } : {}) } } });
  return {
    openapi: '3.1.0',
    info: {
      title: 'OpenAggregate API',
      version: API_VERSION,
      description: 'Read-only, static JSON for stone, sand and gravel. Data CC BY 4.0: credit "OpenAggregate (openaggregate.org)". Illustrative, not engineering; the published state specification prevails.',
      license: { name: 'CC BY 4.0 (data)', url: LICENSE_URL },
    },
    servers: [{ url: API_BASE }],
    paths: {
      '/index.json': get('API index: endpoints and counts', 'getIndex', json('Index')),
      '/materials.json': get('List every material record (summary)', 'listMaterials', json('Materials', { materials: { type: 'array', items: { type: 'object' } } })),
      '/materials/{id}.json': get('One material record with the sources it cites and its chart links', 'getMaterial', json('Material', { material: { $ref: `${API_BASE}/schema/material.schema.json` }, sources: { type: 'array' }, charts: { type: 'array' } }), [{ name: 'id', in: 'path', required: true, schema: { type: 'string' }, example: '57-stone' }]),
      '/names.json': get('Every consumer, spec (by state) and trade name, with its material', 'listNames', json('Names', { names: { type: 'array', items: { type: 'object' } } })),
      '/sieves.json': get('US sieve sizes with cited openings', 'listSieves', json('Sieves')),
      '/sources.json': get('Public documents the data cites', 'listSources', json('Sources')),
      '/standards.json': get('Standards catalog (state DOT spec books, federal and international standards)', 'listStandards', json('Standards')),
      '/crosswalk.json': get('What each standards system calls the same material', 'getCrosswalk', json('Crosswalk')),
      '/size-systems.json': get('State numbering and grading systems', 'listSizeSystems', json('Size systems')),
      '/soil-texture.json': get('USDA texture classes and particle sizes', 'getSoilTexture', json('Soil texture')),
      '/terms.json': get('Weight, volume and compaction terms with cited values', 'listTerms', json('Terms')),
      '/diagrams.json': get('Diagram and texture SVGs (English and Spanish)', 'listDiagrams', json('Diagrams')),
      '/charts/{material_id}/{spec_key}.svg': {
        get: {
          summary: 'Gradation curve chart for one spec band',
          operationId: 'getChart',
          parameters: [
            { name: 'material_id', in: 'path', required: true, schema: { type: 'string' }, example: '57-stone' },
            { name: 'spec_key', in: 'path', required: true, schema: { type: 'string' }, example: 'us-va-size-57' },
          ],
          responses: { 200: { description: 'SVG', content: { 'image/svg+xml': {} } }, 404: { description: 'Not found' } },
        },
      },
    },
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    const { outDir, files } = buildApi(process.argv[2]);
    console.log(`API: wrote ${files.length} file(s) to ${outDir}`);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
