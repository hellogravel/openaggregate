// The static API and the MCP server built on it. MIT licensed.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildApi } from '../tools/api.mjs';
import { createServer, TOOLS } from '../packages/mcp/src/core.js';
import { createHttpHandler } from '../packages/mcp/src/http.js';

let dir;
const fetchJson = async (p) => {
  const f = join(dir, p);
  return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null;
};
const read = (p) => JSON.parse(readFileSync(join(dir, p), 'utf8'));

before(() => {
  dir = join(mkdtempSync(join(tmpdir(), 'oa-api-')), 'v1');
  buildApi(dir);
});

test('API index lists endpoints and carries the credit', () => {
  const idx = read('index.json');
  assert.equal(idx.credit, 'OpenAggregate (openaggregate.org)');
  assert.match(idx.notice, /prevails/);
  for (const url of Object.values(idx.endpoints)) assert.match(url, /^https:\/\/openaggregate\.org\/api\/v1\//);
  assert.ok(idx.counts.materials > 10);
});

test('every material in the list has its own file and resolves its cited sources', () => {
  const { materials } = read('materials.json');
  for (const m of materials) {
    const doc = read(`materials/${m.id}.json`);
    assert.equal(doc.material.id, m.id);
    assert.equal(doc.credit, 'OpenAggregate (openaggregate.org)');
    for (const s of doc.sources) assert.ok(s && s.id && s.url, `${m.id}: source resolved`);
  }
});

test('playground fallback depths keep the installed, maintained and critical values together', () => {
  const rows = { 'rubber-mulch': [8, 6, 10], 'wood-chips': [12, 9, 10], 'shredded-wood-mulch': [12, 9, 7], 'pea-gravel': [12, 9, 5], 'play-sand': [12, 9, 4] };
  for (const [id, expected] of Object.entries(rows)) {
    const p = read(`materials/${id}.json`).material.properties;
    const values = [p.playground_initial_fill_depth[0], p.playground_min_depth[0], p.playground_fall_height[0]];
    assert.deepEqual(values.map(q => q.low ?? q.high), expected);
    assert.deepEqual(values.map(q => q.unit), ['in', 'in', 'ft']);
    for (const q of values) {
      assert.equal(q.citation.source, 'src-cpsc-325-2025');
      assert.match(q.scope, /tested critical heights are unavailable/);
    }
  }
});

test('chart links point at files that exist', () => {
  const doc = read('materials/57-stone.json');
  assert.ok(doc.charts.length >= 2);
  for (const c of doc.charts) assert.ok(existsSync(join(dir, c.svg.replace('https://openaggregate.org/api/v1/', ''))), c.svg);
});

test('openapi document parses and names every endpoint', () => {
  const o = read('openapi.json');
  assert.equal(o.openapi, '3.1.0');
  assert.ok(o.paths['/materials/{id}.json']);
});

test('MCP: initialize, list tools, unknown method', async () => {
  const s = createServer({ fetchJson });
  const init = await s.handle({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 't', version: '0' } } });
  assert.equal(init.result.protocolVersion, '2025-03-26');
  assert.match(init.result.instructions, /prevails/);
  assert.equal(await s.handle({ jsonrpc: '2.0', method: 'notifications/initialized' }), null);
  const list = await s.handle({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  assert.equal(list.result.tools.length, TOOLS.length);
  for (const t of list.result.tools) assert.equal(t.annotations.readOnlyHint, true);
  const bad = await s.handle({ jsonrpc: '2.0', id: 3, method: 'nope' });
  assert.equal(bad.error.code, -32601);
});

const call = async (name, args) => {
  const s = createServer({ fetchJson });
  const r = await s.handle({ jsonrpc: '2.0', id: 9, method: 'tools/call', params: { name, arguments: args } });
  assert.ok(r.result, JSON.stringify(r.error));
  return r.result;
};
const body = (r) => JSON.parse(r.content[0].text);

test('MCP lookup_name: 21A in VA gives the VDOT band with its source', async () => {
  const r = body(await call('lookup_name', { name: '21A', state: 'va' }));
  const hit = r.results.find((x) => x.spec_key === 'us-va-21a');
  assert.ok(hit, JSON.stringify(r));
  assert.equal(hit.material_id, 'dense-graded-base');
  assert.match(hit.source.locator, /208/);
  assert.ok(hit.band.length > 3);
  assert.ok(hit.band.every((b) => b.sieve && !b.sieve.startsWith('in-')), 'sieve labels, not ids');
});

test('MCP search finds #57 stone by number', async () => {
  const r = body(await call('search', { query: '57' }));
  assert.equal(r.results[0].material_id, '57-stone');
});

test('MCP get_material filtered by state keeps only that state', async () => {
  const r = body(await call('get_material', { id: 'dense-graded-base', state: 'MD' }));
  assert.ok(r.bands.length >= 1);
  assert.ok(r.bands.every((b) => b.jurisdiction === 'US-MD'));
  assert.ok(r.sources.length >= 1);
  const missing = await call('get_material', { id: 'no-such-thing' });
  assert.equal(missing.isError, true);
});

test('MCP gradation_chart returns SVG for chosen states', async () => {
  const r = await call('gradation_chart', { material_id: 'dense-graded-base', states: ['VA', 'MD'] });
  const svg = r.content[1].resource.text;
  assert.match(svg, /^<svg /);
  assert.equal(r.content[1].resource.mimeType, 'image/svg+xml');
  assert.ok(body(r).bands.length >= 2);
});

test('MCP find_diagram, get_terms, find_standards, list_materials', async () => {
  const d = body(await call('find_diagram', { query: 'french drain' }));
  assert.equal(d.results[0].id, 'french-drain');
  const t = body(await call('get_terms', { query: 'swell' }));
  assert.ok(t.terms.length >= 1);
  const s = body(await call('find_standards', { state: 'VA' }));
  assert.ok(s.standards.every((x) => x.jurisdiction === 'US-VA'));
  const l = body(await call('list_materials', { category: 'sand' }));
  assert.ok(l.materials.every((m) => m.category === 'sand'));
});

test('MCP over HTTP: POST answers, notifications get 202, GET gets 405', async () => {
  const h = createHttpHandler({ fetchJson });
  const post = (b) => h(new Request('https://openaggregate.org/mcp', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' }, body: JSON.stringify(b) }));
  const r1 = await post({ jsonrpc: '2.0', id: 1, method: 'ping' });
  assert.equal(r1.status, 200);
  assert.deepEqual((await r1.json()).result, {});
  const r2 = await post({ jsonrpc: '2.0', method: 'notifications/initialized' });
  assert.equal(r2.status, 202);
  const r3 = await h(new Request('https://openaggregate.org/mcp'));
  assert.equal(r3.status, 405);
  const r4 = await h(new Request('https://openaggregate.org/mcp', { method: 'POST', body: '{nope' }));
  assert.equal(r4.status, 400);
});

test('MCP gradation_chart refuses states with no spec instead of drawing every band', async () => {
  const r = await call('gradation_chart', { material_id: 'riprap', states: ['AK'] });
  assert.equal(r.isError, true);
});

test('MCP get_material keeps spec notes (requirements stated outside a band)', async () => {
  const { materials } = read('materials.json');
  for (const m of materials) {
    const rec = read(`materials/${m.id}.json`).material;
    const withNote = (rec.names.spec || []).find((x) => x.note);
    if (!withNote) continue;
    const r = body(await call('get_material', { id: m.id, state: withNote.jurisdiction.slice(3) }));
    assert.equal(r.names.spec.find((x) => x.key === withNote.key).note, withNote.note);
    return;
  }
});
