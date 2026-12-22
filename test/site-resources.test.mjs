import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { PROJECTS } from '../site/src/data/projects.js';
import { UPDATES, updatePath } from '../site/src/data/updates.js';
import { RESOURCES } from '../site/src/data/resources.js';
import { GET } from '../site/src/pages/updates/feed.xml.js';

const data = id => JSON.parse(readFileSync(new URL('../data/' + id + '.json', import.meta.url)));
const sources = data('sources').sources.map(s => s.id);

test('update history keeps each agency, edition, source, date and affected grading together', () => {
  for (const u of UPDATES) {
    assert.equal(new Date(u.recorded).toISOString().slice(0, 10), u.recorded);
    for (const key of ['agency', 'edition', 'applies', 'before', 'after', 'action', 'kind']) assert(u[key], key);
    assert(u.materials.length && u.references.length);
    const records = u.materials.map(id => data('materials/' + id));
    for (const [, id] of u.references) assert(sources.includes(id) || new URL(id).protocol === 'https:');
    for (const key of u.bands) {
      const band = records.flatMap(m => m.gradations ?? []).find(g => g.spec === key);
      assert(band && u.references.some(([, id]) => id === band.citation.source), key);
    }
  }
});

test('RSS lists each update exactly once using its canonical address and recorded date', async () => {
  const site = new URL('https://openaggregate.org/');
  const feed = await GET({ site }).text();
  assert.deepEqual([...feed.matchAll(/<guid>([^<]+)<\/guid>/g)].map(m => m[1]),
    UPDATES.map(u => new URL(updatePath(u), site).href));
  const dates = [...feed.matchAll(/<pubDate>([^<]+)<\/pubDate>/g)].map(m => Date.parse(m[1]));
  assert.deepEqual(dates, UPDATES.map(u => Date.parse(u.recorded)).sort((a, b) => b - a));
});

test('the site directory has distinct destinations and projects have bilingual sheets and valid links', () => {
  assert.equal(new Set(RESOURCES.map(([, path]) => path)).size, RESOURCES.length);
  for (const p of PROJECTS) {
    assert(p.title && p.es.title && p.summary && p.es.summary && p.source.url.startsWith('https://'));
    assert(p.items.length && p.steps.length);
    for (const [en, es] of [...p.items, ...p.steps]) assert(en && es && en !== es);
    for (const id of p.materialIds) assert.equal(data('materials/' + id).id, id);
    if (!p.diagram) for (const suffix of ['', '.es']) {
      assert(existsSync(new URL('../site/public/projects/' + p.slug + suffix + '.svg', import.meta.url)));
    }
  }
});
