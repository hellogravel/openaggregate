// Run after the Astro build. Compare the actual published files, including fragment targets.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { ROOT, parseCsv } from './lib.mjs';

const root = join(ROOT, 'site/dist');
const read = name => readFileSync(join(root, name), 'utf8');
const json = name => JSON.parse(read(name));
const paths = (text, pattern) => new Set(Array.from(text.matchAll(pattern), m => new URL(m[1]).pathname));
const sitemap = paths(read('sitemap-0.xml'), /<loc>([^<]+)<\/loc>/g);
const llms = paths(read('llms.txt'), /\]\((https:\/\/openaggregate\.org\/[^)]*)\)/g);
const search = new Set(json('search.json').map(item => item.u.split('#')[0]));
const titles = new Set();
const pages = new Map();
const labels = /\b(draft|reviewed|confirmed|not yet cited|to confirm)\b/i;
for (const file of readdirSync(root, { recursive: true }).filter(f => f.endsWith('.html'))) {
  const html = read(file);
  const path = '/' + file.replace(/index\.html$/, '');
  pages.set(path, html);
  assert.doesNotMatch(html.replace(/<script[^>]*>[\s\S]*?<\/script>/g, ''), labels, path);
  if (path === '/404.html' || /name="robots" content="noindex"/.test(html)) {
    assert(!sitemap.has(path), path);
    continue;
  }
  assert(sitemap.has(path), 'Missing from sitemap: ' + path);
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  assert(title && !titles.has(title), 'Missing or duplicate title: ' + path);
  titles.add(title);
  assert.equal(html.match(/<h1[ >]/g)?.length, 1, path);
}
for (const path of sitemap) {
  assert(pages.has(path) && llms.has(path) && search.has(path), 'Discovery mismatch: ' + path);
}
for (const [path, html] of pages) {
  for (const [,href] of html.matchAll(/href="([/#][^"]*)"/g)) {
    const url = new URL(href, 'https://openaggregate.org' + path);
    assert(existsSync(join(root, url.pathname)), path + ' → ' + href);
    if (url.hash && pages.has(url.pathname)) {
      assert(pages.get(url.pathname).includes('id="' + decodeURIComponent(url.hash.slice(1)) + '"'), path + ' → ' + href);
    }
  }
}
for (const path of ['llms.txt', 'search.json', 'updates/feed.xml', 'downloads/openaggregate.json', 'downloads/materials.csv', 'api/v1/materials.json']) {
  assert.doesNotMatch(read(path), labels, path);
}
const data = json('downloads/openaggregate.json');
assert.deepEqual(data.size_systems, json('api/v1/size-systems.json').states);
assert.deepEqual(data.soil_texture.classes, json('api/v1/soil-texture.json').classes);
for (const material of data.materials) {
  const path = '/materials/' + material.id + '/';
  const page = pages.get(path);
  assert(page && page.includes('/api/v1/materials/' + material.id + '.json'), path);
  assert.equal(page.includes('/downloads/gradations.csv'), Boolean(material.gradations?.length), path);
  const links = page.replaceAll('&amp;', '&');
  for (const g of material.gradations || []) {
    const link = '/tools/sieve-check/?m=' + material.id + '&b=' + g.spec;
    assert(links.includes(link), 'Missing sieve link on ' + path + ' for ' + g.spec);
  }
}
for (const [path, html] of pages) {
  if (!path.startsWith('/projects/')) continue;
  for (const [,src] of html.matchAll(/data-image-(?:en|es)="([^"]+)"/g)) {
    assert(existsSync(join(root, src)), path + ' → ' + src);
  }
}
const tx = parseCsv(read('downloads/gradations.csv')).find(r => r.spec_key === 'us-tx-247-grade-1-2' && r.sieve === 'no-200');
assert.match(tx.spec_note, /stockpile.*waiver/i);
console.log(`${pages.size} HTML pages, ${sitemap.size} discoverable routes, ${data.materials.length} material records. Checks passed.`);
