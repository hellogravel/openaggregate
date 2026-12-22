#!/usr/bin/env node
// Build dist/: one JSON bundle and flat CSV tables. Refuses to export invalid data.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, ATTRIBUTION, CREDIT, DATA_LICENSE, loadData, validateAll } from './lib.mjs';

const outDir = process.argv[2] || join(ROOT, 'dist');
const { errors } = validateAll();
if (errors.length) {
  console.error(`Refusing to export: ${errors.length} validation error(s). Run npm run validate.`);
  process.exit(1);
}
const { sources, sieves, standards, crosswalk, terms, soilTexture, sizeSystems, materials } = loadData();
const records = materials.map((m) => m.record);
const sieveLabel = new Map(sieves.sieves.map((s) => [s.id, s.label]));
const NOTICE = records[0]?.notice ?? '';

const csvCell = (v) => {
  if (v === undefined || v === null) return '';
  const s = String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
function writeCsv(name, header, rows) {
  const cols = [...header, 'attribution'];
  const lines = [cols.join(','), ...rows.map((r) => [...header.map((h) => csvCell(r[h])), csvCell(ATTRIBUTION)].join(','))];
  writeFileSync(join(outDir, name), lines.join('\n') + '\n');
}

mkdirSync(outDir, { recursive: true });

writeFileSync(
  join(outDir, 'openaggregate.json'),
  JSON.stringify(
    {
      credit: CREDIT,
      publisher: 'Hello Gravel (maintainer)',
      license: DATA_LICENSE,
      license_url: 'https://creativecommons.org/licenses/by/4.0/',
      notice: NOTICE,
      generated: new Date().toISOString().slice(0, 10),
      materials: records,
      sources: sources.sources,
      sieves: sieves.sieves,
      standards: standards.standards,
      crosswalk: crosswalk.rows,
      terms: terms.terms,
      size_systems: sizeSystems.states,
      soil_texture: { separates: soilTexture.separates, classes: soilTexture.classes },
    },
    null,
    2,
  ) + '\n',
);

writeCsv(
  'materials.csv',
  ['id', 'status', 'category', 'title', 'consumer_name', 'summary', 'shape', 'drainage'],
  records.map((r) => ({
    ...r,
    consumer_name: (r.names.consumer.find((n) => n.primary) || r.names.consumer[0]).name,
    shape: r.shape?.class,
    drainage: r.drainage?.class,
  })),
);

const srcUrl = new Map(sources.sources.map((s) => [s.id, s.url]));
const names = [];
for (const r of records) {
  for (const n of r.names.consumer) names.push({ material_id: r.id, tier: 'consumer', name: n.name, lang: n.lang });
  for (const n of r.names.spec || [])
    names.push({
      material_id: r.id, tier: 'spec', name: n.designation, lang: 'en', jurisdiction: n.jurisdiction, agency: n.agency,
      spec_key: n.key, role: n.role, match: n.match, source_id: n.citation.source, source_url: srcUrl.get(n.citation.source), locator: n.citation.locator, checked: n.citation.checked, read_from: n.citation.read_from,
    });
  for (const n of r.names.trade || [])
    for (const ev of n.evidence)
      names.push({
        material_id: r.id, tier: 'trade', name: n.name, lang: 'en', jurisdiction: n.jurisdictions.join(' '), route: n.route,
        source_id: ev.source, source_url: srcUrl.get(ev.source), locator: ev.locator, checked: ev.checked, read_from: ev.read_from,
      });
}
writeCsv('names.csv', ['material_id', 'tier', 'name', 'lang', 'jurisdiction', 'agency', 'spec_key', 'role', 'match', 'route', 'source_id', 'source_url', 'locator', 'checked', 'read_from'], names);

const grad = [];
for (const r of records)
  for (const g of r.gradations || []) {
    const spec = r.names.spec.find((s) => s.key === g.spec);
    for (const row of g.sieves)
      grad.push({
        material_id: r.id, spec_key: g.spec, jurisdiction: spec.jurisdiction, designation: spec.designation, basis: g.basis, system: g.system, derivation: g.derivation || 'as-printed',
        sieve: row.sieve, sieve_label: sieveLabel.get(row.sieve), min_pct_passing: row.min, max_pct_passing: row.max, spec_note: spec.note,
        source_id: g.citation.source, source_url: srcUrl.get(g.citation.source), locator: g.citation.locator, checked: g.citation.checked, read_from: g.citation.read_from,
      });
  }
writeCsv('gradations.csv', ['material_id', 'spec_key', 'jurisdiction', 'designation', 'basis', 'system', 'derivation', 'sieve', 'sieve_label', 'min_pct_passing', 'max_pct_passing', 'source_id', 'source_url', 'locator', 'checked', 'read_from', 'spec_note'], grad);

const props = [];
for (const r of records)
  for (const [key, list] of Object.entries(r.properties || {}))
    for (const q of list)
      props.push({ material_id: r.id, property: key, low: q.low, high: q.high, exclusive_high: q.exclusive_high, unit: q.unit, kind: q.kind || 'measured', scope: q.scope, source_id: q.citation.source, source_url: srcUrl.get(q.citation.source), locator: q.citation.locator, checked: q.citation.checked });
writeCsv('properties.csv', ['material_id', 'property', 'low', 'high', 'unit', 'kind', 'scope', 'source_id', 'source_url', 'locator', 'checked', 'exclusive_high'], props);

writeCsv('sources.csv', ['id', 'title', 'publisher', 'jurisdiction', 'type', 'edition', 'url', 'accessed'], sources.sources);

writeCsv('standards.csv', ['id', 'scope', 'jurisdiction', 'publisher', 'designation', 'title', 'edition', 'covers', 'access', 'url', 'link_checked', 'note'], standards.standards);
writeCsv('crosswalk.csv', ['concept', 'system', 'scope', 'designation', 'standard', 'locator', 'relationship', 'note'], crosswalk.rows);

const termRows = [];
for (const t of terms.terms)
  for (const q of t.values || [])
    termRows.push({
      term_id: t.id, term: t.term, group: t.group, label: q.label, condition: q.condition, low: q.low, high: q.high, unit: q.unit, kind: q.kind, scope: q.scope,
      material_ids: (q.materials || []).join(' '), source_id: q.citation.source, source_url: srcUrl.get(q.citation.source), locator: q.citation.locator, checked: q.citation.checked, read_from: q.citation.read_from,
    });
writeCsv('terms.csv', ['term_id', 'term', 'group', 'label', 'condition', 'low', 'high', 'unit', 'kind', 'scope', 'material_ids', 'source_id', 'source_url', 'locator', 'checked', 'read_from'], termRows);

writeCsv('soil-texture-separates.csv', ['id', 'name', 'fraction', 'min_mm', 'max_mm', 'range_as_printed', 'source_id', 'source_url', 'locator', 'checked'],
  soilTexture.separates.map((x) => ({ ...x, source_id: x.citation.source, source_url: srcUrl.get(x.citation.source), locator: x.citation.locator, checked: x.citation.checked })));
writeCsv('soil-texture-classes.csv', ['id', 'name', 'definition', 'source_id', 'source_url', 'locator', 'checked'],
  soilTexture.classes.map((x) => ({ ...x, source_id: x.citation.source, source_url: srcUrl.get(x.citation.source), locator: x.citation.locator, checked: x.citation.checked })));

console.log(`Exported ${records.length} material(s), ${names.length} name row(s), ${grad.length} gradation row(s), ${props.length} property row(s), ${termRows.length} term value row(s) to ${outDir}`);
