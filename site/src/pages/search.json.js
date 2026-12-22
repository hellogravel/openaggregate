// Search index for /search/: one entry per page and per spec name or standard.
import { RESOURCES } from '../data/resources.js';
import { PROJECTS } from '../data/projects.js';
import { materials, allSpecs, standards, primaryName } from '../lib/data.js';
import { NAME_PAGES, nameSlugForSpec } from '../data/name-pages.js';
import { DIAGRAMS } from '../data/diagrams.js';
import { picture } from '../lib/gallery.js';
import { sizeMaterials, sizeLabel, stateCodes, stateSlug } from '../lib/size-states.js';
import { objects } from '../lib/objects.js';
import { placeName } from '../lib/states.js';

// Use the words people bring from a truck ticket, test report or job sheet.
const aliases = {
  '/tools/': 'field tools calculators',
  '/tools/sieve-check/': 'sieve checker analysis gradation calculator compare limits supplier spreadsheet lab results grading test report percent passing',
  '/tools/coverage/': 'compaction coverage compacted area calculator gravel stone volume loose yards yardage cubic feet square feet sq ft tons to yards yd3 base course',
  '/projects/': 'worksheets job sheets field checklists Spanish English PDF fichas de obra',
  '/updates/': 'spec changes revisions news standards',
  '/projects/slab-capillary-break/': 'concrete gravel under slab vapor barrier moisture',
  '/projects/oklahoma-bioretention/': 'rain garden soil media',
  '/names/ca-6/': 'IDOT',
};

export function GET() {
  const items = [
    ['OpenAggregate', '/', 'home'],
    ['Types of aggregate', '/materials/', 'material directory gravel sand'],
    ['Stone size chart', '/sizes/', 'crushed gravel gradations sizes sieves'],
    ['Compare stone sizes', '/sizes/compare/', 'stone size check comparison tool gravel actual true size scale coin quarter golf ball brick'],
    ['Playground and sport surface depths', '/materials/surfaces/', 'mulch golf sand fields'],
    ['Names by state', '/names/', 'local gravel names'],
    ['Aggregate diagrams', '/diagrams/', 'layers cross sections'],
    ['Aggregate standards', '/standards/', 'state specifications'],
    ['Standards crosswalk', '/standards/crosswalk/', 'compare road base names'],
    ['Metric gradings', '/standards/metric/', 'UK Canada Toronto'],
    ['Printables', '/objects/', 'paper tools PDFs'],
    ['Data downloads', '/data/', 'weight per cubic yard coverage tons CSV JSON'],
    ['Weight, volume and compaction terms', '/data/terms/', 'density swell shrink'],
    ['USDA soil texture classes', '/data/soil-texture/', 'sand silt clay'],
    ['API and MCP', '/connect/', 'developer tools'],
    ['Reuse and credit', '/use/', 'license attribution'],
    ['About OpenAggregate', '/about/', 'maintainer'],
    ['Contribute', '/contribute/', 'corrections'],
  ].map(([t,u,x]) => ({ t, u, x, k: 'Guide' }));
  for (const [t, u, k, x] of RESOURCES) {
    const project = PROJECTS.find(p => u === `/projects/${p.slug}/`);
    const sheet = project ? `worksheets job sheets field checklist printable PDF material list bilingual Spanish English ficha de obra ${project.items.map(([en, es]) => en + ' ' + es).join(' ')}` : '';
    items.push({ t, u, k, x: `${x} ${aliases[u] || ''} ${sheet}` });
  }
  for (const o of objects) items.push({ t: o.name, k: 'Printable', u: `/objects/${o.id}/`, x: `${o.summary} ${o.nameEs} PDF Letter A4 English Spanish ${o.id === 'stone-sizing-card' ? 'gravel size gauge template' : ''}` });
  for (const code of stateCodes) items.push({ t: `${placeName(code)} stone sizes`, k: 'State', u: `/sizes/state/${stateSlug(code)}/`, x: `${code.slice(3)} DOT stone gradations` });
  for (const m of sizeMaterials) {
    const n = sizeLabel(m);
    items.push({ t: `#${n} stone gradations by state`, k: 'Comparison', u: `/sizes/${n}/`, x: 'sizes sieve limits' });
  }
  for (const m of materials) items.push({ t: primaryName(m), k: 'Material', u: `/materials/${m.id}/`, x: `${m.title} ${m.names.consumer.map((n) => n.name).join(' ')} ${m.summary} ${m.category === 'crushed-stone' ? 'gravel' : ''}` });
  const specs = allSpecs();
  for (const p of NAME_PAGES) {
    const places = specs.filter(s => p.specs.includes(s.key)).map(s => `${s.place} ${s.jurisdiction.slice(3)}`);
    const u = `/names/${p.slug}/`;
    items.push({ t: `${p.name} gravel`, k: 'Name', u, x: `${p.name.replace(/[^a-z0-9]/gi, '')} ${places.join(' ')} road base gradation stone ${aliases[u] || ''}` });
  }
  for (const s of specs) {
    const slug = nameSlugForSpec(s.key);
    items.push({ t: s.designation, k: `Name in ${s.place}`, u: slug ? `/names/${slug}/` : `/materials/${s.material.id}/#names`, x: `${primaryName(s.material)} ${s.place} ${s.jurisdiction} ${s.agency} ${s.spec_section || ''}` });
  }
  for (const d of DIAGRAMS) if (picture(d.pictures[0])) items.push({ t: d.title, k: 'Diagram', u: `/diagrams/${d.slug}/`, x: `${d.short} ${d.answer} diagram cross section ${d.slug === 'paver-base' ? 'permeable pavers reservoir' : ''}` });
  for (const s of standards) items.push({ t: s.designation ? `${s.designation}: ${s.title}` : s.title, k: `Standard, ${placeName(s.jurisdiction)}`, u: `/standards/#${s.id}`, x: `${s.publisher} ${placeName(s.jurisdiction)} ${s.covers ?? ''}` });
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json' } });
}
