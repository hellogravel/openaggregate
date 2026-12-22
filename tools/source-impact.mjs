// Local inventory for triaging a publisher change. This makes no network requests.
// node tools/source-impact.mjs [source-id ...] > source-impact.csv
import { loadData } from './lib.mjs';
const { sources, materials, terms, sizeSystems, soilTexture, sieves, standards, crosswalk } = loadData();
const ids = new Map(sources.sources.map(s => [s.id, s]));
const selected = process.argv.slice(2);
for (const id of selected) if (!ids.has(id)) throw new Error('Unknown source: ' + id);

const rows = [];
function visit(value, file, path = '') {
  if (!value || typeof value !== 'object') return;
  if (ids.has(value.source) && (!selected.length || selected.includes(value.source))) {
    const source = ids.get(value.source);
    rows.push([source.id, file, path, value.locator, value.read_from, source.edition, source.url]);
  }
  for (const [key, item] of Object.entries(value)) visit(item, file, path + '/' + key);
}
for (const { record } of materials) visit(record, 'materials/' + record.id + '.json');
for (const [file, data] of Object.entries({ 'terms.json': terms, 'size-systems.json': sizeSystems, 'soil-texture.json': soilTexture, 'sieves.json': sieves })) visit(data, file);
for (const s of standards.standards) visit({ source: s.id }, 'standards.json', s.id);
for (const row of crosswalk.rows) visit({ source: row.standard, locator: row.locator }, 'crosswalk.json', row.designation);
const cell = v => '"' + String(v ?? '').replaceAll('"', '""') + '"';
console.log('source_id,data_file,field_or_key,locator,method,edition,source_url');
for (const row of rows) console.log(row.map(cell).join(','));
