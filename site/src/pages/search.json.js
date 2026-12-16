// Search index for /search/: one entry per page and per spec name or standard.
import { materials, allSpecs, standards, primaryName } from '../lib/data.js';
import { NAME_PAGES, nameSlugForSpec } from '../data/name-pages.js';
import { DIAGRAMS } from '../data/diagrams.js';
import { picture } from '../lib/gallery.js';
import { placeName } from '../lib/states.js';

export function GET() {
  const items = [];
  for (const m of materials) items.push({ t: primaryName(m), k: 'Material', u: `/materials/${m.id}/`, x: `${m.title} ${m.names.consumer.map((n) => n.name).join(' ')} ${m.summary}` });
  for (const p of NAME_PAGES) items.push({ t: `${p.name} gravel`, k: 'Name', u: `/names/${p.slug}/`, x: p.name });
  for (const s of allSpecs()) {
    const slug = nameSlugForSpec(s.key);
    items.push({ t: s.designation, k: `Name in ${s.place}`, u: slug ? `/names/${slug}/` : `/materials/${s.material.id}/#names`, x: `${s.place} ${s.agency}` });
  }
  for (const d of DIAGRAMS) if (picture(d.pictures[0])) items.push({ t: d.title, k: 'Diagram', u: `/diagrams/${d.slug}/`, x: `${d.short} ${d.answer} diagram cross section` });
  for (const s of standards) items.push({ t: s.designation ? `${s.designation}: ${s.title}` : s.title, k: `Standard, ${placeName(s.jurisdiction)}`, u: `/standards/#${s.id}`, x: `${s.publisher} ${placeName(s.jurisdiction)} ${s.covers ?? ''}` });
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json' } });
}
