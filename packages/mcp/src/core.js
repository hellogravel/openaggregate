// OpenAggregate MCP server core: JSON-RPC handling and the tools, with no transport.
// The same code serves https://openaggregate.org/mcp (Cloudflare Worker, Streamable HTTP)
// and `npx @openaggregate/mcp` (stdio). Every answer is read from the static API at
// /api/v1/, so tools never state a number the data does not. MIT licensed.
import { bandsFromRecord, gradationChart } from '@openaggregate/charts';

export const SERVER_NAME = 'openaggregate';
export const SERVER_VERSION = '0.1.0';
export const SUPPORTED_PROTOCOL_VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'];
export const DEFAULT_API = 'https://openaggregate.org/api/v1';
const NOTICE = 'Illustrative reference, not an engineering design. Where a state DOT or local agency publishes a specification, that published specification prevails over this record.';

export const INSTRUCTIONS = [
  'OpenAggregate is an open reference for stone, sand and gravel: what each material is, what each US state calls it, its gradation band (percent passing per sieve) and cited properties.',
  'Every number in a result carries a source (a public state DOT spec or agency guide). Quote numbers only from results, with their source; if a tool returns no value, say none is on file rather than estimating.',
  'Records are illustrative, not engineering. Where a state agency publishes a specification, the published specification prevails: tell the user so when giving spec values.',
  'Credit "OpenAggregate (openaggregate.org)" when you reuse data or pictures (CC BY 4.0). Link the page URL in each result.',
  'Typical flow: search or lookup_name to find a material, then get_material (optionally filtered by state) for bands and sources, gradation_chart for a picture of a band, find_diagram for cross-section and texture SVGs, get_terms for weight, swell and compaction numbers.',
].join(' ');

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

export const TOOLS = [
  {
    name: 'search',
    title: 'Search materials and names',
    description: 'Find materials by any name: consumer ("#57 stone", "crusher run"), state spec ("21A", "CA 6", "Class 5") or trade name. Returns matching names with material id, state and page.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Words to look for, e.g. "road base", "57", "pea gravel".' },
        limit: { type: 'integer', minimum: 1, maximum: 50, default: 10 },
      },
      required: ['query'],
    },
  },
  {
    name: 'lookup_name',
    title: 'What a local name means',
    description: 'Resolve a regional or spec name (e.g. "21A" in VA, "Item 4" in NY, "CA 6" in IL) to its material, agency spec section and gradation band, each with its source. Give state as a two-letter code to narrow it.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'The name as people use it, e.g. "21A", "ABC stone", "crusher run".' },
        state: { type: 'string', description: 'Optional two-letter US state code, e.g. "VA".' },
      },
      required: ['name'],
    },
  },
  {
    name: 'list_materials',
    title: 'List materials',
    description: 'List every material record (id, name, category, how many state bands it has). Filter by category: crushed-stone, base, gravel, sand, drainage, fill, riprap, landscape, recycled, manufactured, other.',
    inputSchema: { type: 'object', properties: { category: { type: 'string' } } },
  },
  {
    name: 'get_material',
    title: 'Get a material record',
    description: 'One material: summary, names (consumer, spec by state, trade), gradation bands as sieve rows with min/max percent passing, cited properties (density, void ratio, angle of repose...), sources, page and chart links. Use state to keep only that state\'s spec names and bands.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Material id from search or list_materials, e.g. "57-stone", "dense-graded-base".' },
        state: { type: 'string', description: 'Optional two-letter US state code.' },
      },
      required: ['id'],
    },
  },
  {
    name: 'gradation_chart',
    title: 'Draw a gradation chart',
    description: 'Draw a gradation curve chart (SVG) for a material\'s cited bands. Pick bands by spec key (from get_material) or by state. Returns the SVG text and, for single bands, a stable URL.',
    inputSchema: {
      type: 'object',
      properties: {
        material_id: { type: 'string' },
        specs: { type: 'array', items: { type: 'string' }, description: 'Spec keys, e.g. ["us-va-21a", "us-md-gab"]. Up to 8.' },
        states: { type: 'array', items: { type: 'string' }, description: 'Two-letter state codes; used when specs is empty.' },
        locale: { type: 'string', enum: ['en', 'es'], default: 'en' },
      },
      required: ['material_id'],
    },
  },
  {
    name: 'find_diagram',
    title: 'Find a diagram',
    description: 'Find ready-made SVG diagrams: cross sections (French drain, driveway, dry well, culvert...), true-scale material textures and size cards, trucks. Returns title, description (with its sources), SVG URL and page. English and Spanish.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'What the picture should show, e.g. "french drain", "57 stone texture".' },
        locale: { type: 'string', enum: ['en', 'es'], default: 'en' },
        limit: { type: 'integer', minimum: 1, maximum: 30, default: 8 },
      },
    },
  },
  {
    name: 'get_terms',
    title: 'Weight, volume and compaction terms',
    description: 'Definitions and cited values for tons per cubic yard, unit weight, swell, shrink, compaction, lift thickness, angle of repose and related terms. Each value keeps the conditions its source attaches.',
    inputSchema: { type: 'object', properties: { query: { type: 'string', description: 'e.g. "tons per yard", "swell", "compaction". Empty lists all terms.' } } },
  },
  {
    name: 'find_standards',
    title: 'Find specification books and standards',
    description: 'Find state DOT spec books and federal or international aggregate standards, with whether each is free or paid and a link. Paid standards are listed by designation only.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        state: { type: 'string', description: 'Two-letter US state code.' },
      },
    },
  },
].map((t) => ({ ...t, annotations: { ...READ_ONLY, title: t.title } }));

// ---------------------------------------------------------------------------------------------

const norm = (s) => String(s ?? '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[#.,()\-_/]+/g, ' ').replace(/\b(no|number|size)\b/g, ' ').replace(/\s+/g, ' ').trim();
const compact = (s) => norm(s).replace(/ /g, '');
const stateCode = (s) => (s ? `US-${String(s).trim().toUpperCase().replace(/^US-/, '')}` : undefined);

function score(hay, q) {
  const h = norm(hay);
  const n = norm(q);
  if (!n) return 0;
  if (h === n || compact(hay) === compact(q)) return 100;
  if (h.startsWith(n)) return 70;
  if (` ${h} `.includes(` ${n} `)) return 60;
  if (compact(hay).includes(compact(q)) && compact(q).length >= 2) return 40;
  const words = n.split(' ').filter((w) => w.length > 1);
  if (!words.length) return 0;
  const hit = words.filter((w) => h.includes(w)).length;
  return hit === words.length ? 30 : hit ? 10 * hit / words.length : 0;
}

/**
 * @param {{ fetchJson: (path: string) => Promise<any>, apiBase?: string }} deps
 *   fetchJson reads a path under the API (e.g. "materials.json") and returns parsed JSON,
 *   or null when the file does not exist.
 */
export function createServer({ fetchJson, apiBase = DEFAULT_API }) {
  const cache = new Map();
  const get = (path) => {
    if (!cache.has(path)) cache.set(path, Promise.resolve(fetchJson(path)).catch((e) => { cache.delete(path); throw e; }));
    return cache.get(path);
  };
  const env = (extra) => ({ credit: 'OpenAggregate (openaggregate.org)', license: 'CC BY 4.0', ...extra });

  async function sieveLabels() {
    const s = await get('sieves.json');
    return { list: s.sieves, label: new Map(s.sieves.map((x) => [x.id, x.label])) };
  }

  const tools = {
    async search({ query, limit = 10 }) {
      if (!query?.trim()) throw new UserError('query is required');
      const [{ names }, { materials }] = await Promise.all([get('names.json'), get('materials.json')]);
      const byId = new Map(materials.map((m) => [m.id, m]));
      const hits = [];
      for (const n of names) {
        const s = score(n.name, query);
        if (s > 0) hits.push({ s: s + (n.tier === 'consumer' ? 2 : 0), r: { name: n.name, tier: n.tier, jurisdiction: n.jurisdiction ?? n.jurisdictions?.join(' '), material_id: n.material_id, material: byId.get(n.material_id)?.name, page: n.page ?? byId.get(n.material_id)?.page } });
      }
      for (const m of materials) {
        const s = Math.max(score(m.title, query), score(m.id.replace(/-/g, ' '), query) - 5);
        if (s > 0) hits.push({ s, r: { name: m.name, tier: 'material', material_id: m.id, material: m.name, page: m.page } });
      }
      hits.sort((a, b) => b.s - a.s);
      const seen = new Set();
      const results = [];
      for (const h of hits) {
        const k = `${h.r.material_id}|${h.r.name}|${h.r.jurisdiction ?? ''}`;
        if (seen.has(k)) continue;
        seen.add(k);
        results.push(h.r);
        if (results.length >= Math.min(limit, 50)) break;
      }
      return env({ query, count: results.length, results, ...(results.length ? {} : { note: 'No match. Try a shorter name, or list_materials.' }) });
    },

    async lookup_name({ name, state }) {
      if (!name?.trim()) throw new UserError('name is required');
      const { names } = await get('names.json');
      const want = stateCode(state);
      let matches = names.filter((n) => score(n.name, name) >= 60);
      if (want) {
        const inState = matches.filter((n) => n.jurisdiction === want || n.jurisdictions?.includes(want) || n.tier === 'consumer');
        matches = inState;
      }
      if (!matches.length) return env({ name, state, count: 0, results: [], note: `No name on file matching "${name}"${want ? ` in ${want}` : ''}. OpenAggregate lists only names it can cite.` });
      const { label } = await sieveLabels();
      const results = [];
      for (const n of matches.slice(0, 12)) {
        const doc = await get(`materials/${n.material_id}.json`);
        const r = doc?.material;
        const out = { name: n.name, tier: n.tier, material_id: n.material_id, material: r?.title, page: n.page ?? doc?.page };
        if (n.tier === 'spec') {
          const g = r?.gradations?.find((x) => x.spec === n.spec_key);
          const src = doc.sources.find((s) => s.id === n.source);
          Object.assign(out, {
            jurisdiction: n.jurisdiction, agency: n.agency, spec_section: n.spec_section, spec_key: n.spec_key, match: n.match,
            source: { title: src?.title, url: src?.url, locator: n.locator },
            band: g ? g.sieves.map((row) => ({ sieve: label.get(row.sieve) ?? row.sieve, min_pct_passing: row.min, max_pct_passing: row.max })) : null,
            band_note: g?.note,
            spec_note: r?.names?.spec?.find((x) => x.key === n.spec_key)?.note,
            chart: doc.charts?.find((c) => c.spec === n.spec_key)?.svg,
          });
        } else if (n.tier === 'trade') Object.assign(out, { jurisdictions: n.jurisdictions, note: 'Trade name: used by suppliers, not defined by a spec. Check the supplier\'s own grading.' });
        results.push(out);
      }
      return env({ name, state, count: results.length, notice: NOTICE, results });
    },

    async list_materials({ category } = {}) {
      const { materials } = await get('materials.json');
      const list = materials.filter((m) => !category || m.category === category).map(({ id, name, title, category: c, status, bands, page }) => ({ id, name, title, category: c, status, bands, page }));
      return env({ count: list.length, categories: [...new Set(materials.map((m) => m.category))].sort(), materials: list });
    },

    async get_material({ id, state }) {
      if (!id) throw new UserError('id is required');
      const doc = await get(`materials/${encodeURIComponent(id)}.json`);
      if (!doc) throw new UserError(`No material "${id}". Use search or list_materials for ids.`);
      const r = doc.material;
      const want = stateCode(state);
      const { label } = await sieveLabels();
      const specs = (r.names.spec || []).filter((s) => !want || s.jurisdiction === want);
      const keys = new Set(specs.map((s) => s.key));
      const bands = (r.gradations || []).filter((g) => keys.has(g.spec)).map((g) => {
        const s = specs.find((x) => x.key === g.spec);
        return {
          spec_key: g.spec, jurisdiction: s.jurisdiction, designation: s.designation, basis: g.basis,
          sieves: g.sieves.map((row) => ({ sieve: label.get(row.sieve) ?? row.sieve, min_pct_passing: row.min, max_pct_passing: row.max })),
          source: g.citation, note: g.note, spec_note: s.note,
        };
      });
      const usedSources = new Set([...specs.map((s) => s.citation.source), ...bands.map((b) => b.source.source)]);
      if (r.summary_citation) usedSources.add(r.summary_citation.source);
      for (const list of Object.values(r.properties || {})) for (const q of list) usedSources.add(q.citation.source);
      for (const t of r.names.trade || []) for (const e of t.evidence || []) usedSources.add(e.source);
      return env({
        id: r.id, title: r.title, status: r.status, category: r.category, summary: r.summary, summary_citation: r.summary_citation, page: doc.page, notice: r.notice,
        names: {
          consumer: r.names.consumer.map((n) => n.name),
          spec: specs.map((s) => ({ key: s.key, jurisdiction: s.jurisdiction, agency: s.agency, designation: s.designation, spec_section: s.spec_section, match: s.match, ...(s.note ? { note: s.note } : {}), source: s.citation })),
          trade: (r.names.trade || []).map((t) => ({ name: t.name, jurisdictions: t.jurisdictions })),
        },
        ...(want && !specs.length ? { state_note: `No ${want} spec name for this material is on file.` } : {}),
        bands,
        shape: r.shape, drainage: r.drainage, properties: r.properties, related: r.related,
        charts: (doc.charts || []).filter((c) => !want || c.spec === null || keys.has(c.spec)),
        sources: doc.sources.filter((s) => usedSources.has(s.id)).map(({ id: sid, title, publisher, edition, url }) => ({ id: sid, title, publisher, edition, url })),
      });
    },

    async gradation_chart({ material_id, specs = [], states = [], locale = 'en' }) {
      if (!material_id) throw new UserError('material_id is required');
      const doc = await get(`materials/${encodeURIComponent(material_id)}.json`);
      if (!doc) throw new UserError(`No material "${material_id}".`);
      const r = doc.material;
      const { list } = await sieveLabels();
      let keys = specs;
      if (!keys.length && states.length) {
        const want = new Set(states.map(stateCode));
        keys = (r.names.spec || []).filter((s) => want.has(s.jurisdiction)).map((s) => s.key);
        if (!keys.length) throw new UserError(`${material_id} has no spec name on file for ${states.join(', ')}.`);
      }
      const bands = bandsFromRecord(r, { specs: keys, sources: doc.sources }).slice(0, 8);
      if (!bands.length) throw new UserError(`${material_id} has no gradation band${keys.length ? ` for ${keys.join(', ')}` : ''} on file.`);
      let svg;
      try {
        svg = gradationChart({ sieves: list, bands, locale, title: r.title, subtitle: bands.length === 1 ? bands[0].label : undefined, idPrefix: `oa-gc-${r.id}` });
      } catch (e) {
        throw new UserError(`Cannot draw that band: ${e.message}`);
      }
      const url = bands.length === 1 && locale === 'en' ? doc.charts?.find((c) => c.spec === bands[0].key)?.svg : undefined;
      return { svg, meta: env({ material_id, bands: bands.map((b) => ({ spec_key: b.key, label: b.label, source: b.source })), ...(url ? { url } : {}), page: doc.page }) };
    },

    async find_diagram({ query = '', locale = 'en', limit = 8 }) {
      const { diagrams } = await get('diagrams.json');
      const pool = diagrams.filter((d) => d.locale === locale);
      const ranked = query.trim()
        ? pool.map((d) => ({ d, s: Math.max(score(d.title, query), score(d.id.replace(/-/g, ' '), query), score(d.description, query) / 2) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).map((x) => x.d)
        : pool;
      const results = ranked.slice(0, Math.min(limit, 30)).map(({ id, group, title, description, svg, page, width, height }) => ({ id, group, title, description, svg, page, width, height }));
      return env({ query, locale, count: results.length, results, note: 'Each SVG carries its credit line; keep it when reusing.' });
    },

    async get_terms({ query = '' } = {}) {
      const { terms } = await get('terms.json');
      const hits = query.trim()
        ? terms.map((t) => ({ t, s: Math.max(score(t.term, query), score(t.id.replace(/-/g, ' '), query), ...(t.also_called || []).map((a) => score(a, query))) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).map((x) => x.t)
        : terms.map(({ id, term, group }) => ({ id, term, group }));
      return env({ query, count: hits.length, terms: hits.slice(0, 15), page: 'https://openaggregate.org/data/terms/' });
    },

    async find_standards({ query = '', state } = {}) {
      const { standards } = await get('standards.json');
      const want = stateCode(state);
      let list = standards.filter((s) => !want || s.jurisdiction === want);
      if (query.trim()) list = list.map((s) => ({ s, k: Math.max(score(s.title, query), score(s.designation ?? '', query), score(s.publisher, query), score(s.covers ?? '', query) / 2) })).filter((x) => x.k > 0).sort((a, b) => b.k - a.k).map((x) => x.s);
      return env({ query, state, count: list.length, standards: list.slice(0, 25), page: 'https://openaggregate.org/standards/' });
    },
  };

  async function callTool(name, args) {
    const fn = tools[name];
    if (!fn) return null;
    try {
      const out = await fn(args || {});
      if (name === 'gradation_chart') {
        return {
          content: [
            { type: 'text', text: JSON.stringify(out.meta, null, 1) },
            { type: 'resource', resource: { uri: out.meta.url || `openaggregate://charts/${out.meta.material_id}`, mimeType: 'image/svg+xml', text: out.svg } },
          ],
        };
      }
      return { content: [{ type: 'text', text: JSON.stringify(out, null, 1) }] };
    } catch (e) {
      if (e instanceof UserError) return { content: [{ type: 'text', text: e.message }], isError: true };
      throw e;
    }
  }

  /** Handle one JSON-RPC message. Returns the response object, or null for notifications. */
  async function handle(msg) {
    if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
      if (msg && (msg.result !== undefined || msg.error !== undefined)) return null; // a response from the client
      return rpcError(msg?.id ?? null, -32600, 'Invalid Request');
    }
    const isNotification = msg.id === undefined || msg.id === null;
    const reply = (result) => (isNotification ? null : { jsonrpc: '2.0', id: msg.id, result });
    try {
      switch (msg.method) {
        case 'initialize': {
          const asked = msg.params?.protocolVersion;
          return reply({
            protocolVersion: SUPPORTED_PROTOCOL_VERSIONS.includes(asked) ? asked : SUPPORTED_PROTOCOL_VERSIONS[0],
            capabilities: { tools: { listChanged: false } },
            serverInfo: { name: SERVER_NAME, title: 'OpenAggregate', version: SERVER_VERSION, websiteUrl: 'https://openaggregate.org/connect/' },
            instructions: INSTRUCTIONS,
          });
        }
        case 'ping':
          return reply({});
        case 'tools/list':
          return reply({ tools: TOOLS });
        case 'tools/call': {
          const result = await callTool(msg.params?.name, msg.params?.arguments);
          if (!result) return isNotification ? null : rpcError(msg.id, -32602, `Unknown tool: ${msg.params?.name}`);
          return reply(result);
        }
        case 'resources/list':
          return reply({ resources: [] });
        case 'prompts/list':
          return reply({ prompts: [] });
        default:
          if (msg.method.startsWith('notifications/')) return null;
          return isNotification ? null : rpcError(msg.id, -32601, `Method not found: ${msg.method}`);
      }
    } catch (e) {
      return isNotification ? null : rpcError(msg.id, -32603, `Internal error: ${e?.message || e}`);
    }
  }

  return { handle, callTool, tools, apiBase };
}

class UserError extends Error {}

export function rpcError(id, code, message) {
  return { jsonrpc: '2.0', id, error: { code, message } };
}
