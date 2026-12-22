import { PROJECTS } from './projects.js';
import { UPDATES, updatePath } from './updates.js';

export const TOOLS = [
  ['Compare a supplier sieve analysis', '/tools/sieve-check/', 'Paste a supplier sieve sheet or enter percent passing to check a gradation against the agency table.'],
  ['Compacted coverage calculator', '/tools/coverage/', 'Turn loose cubic yards or short tons into square feet at a finished depth using paired densities.'],
  ['Compare stone sizes', '/sizes/compare/', 'Calibrate your screen to see stone sizes next to familiar objects.'],
  ['Project sheets', '/projects/', 'Print a diagram, a material list and field checks in English or Spanish.'],
  ['Printable reference tools', '/objects/', 'Download rulers and reference sheets in Letter and A4.'],
];

// Shared discovery metadata for site search and llms.txt.
export const RESOURCES = [
  ['Aggregate tools', '/tools/', 'Guide', 'Calculators, comparisons and field references'],
  ...TOOLS.slice(0, 2).map(([t, u, x]) => [t, u, 'Tool', x + (u.includes('sieve') ? ' gravel test report checker' : ' gravel road base sand tons calculator')]),
  ['Project sheets', '/projects/', 'Guide', 'Printable bilingual material lists and diagrams · Proyectos'],
  ...PROJECTS.map(p => [p.title, `/projects/${p.slug}/`, 'Project', `${p.summary} ${p.es.title} · ${p.es.summary}`]),
  ['Specification updates', '/updates/', 'Guide', 'Edition history, effective dates and corrections'],
  ...UPDATES.map(u => [u.title, updatePath(u), 'Update', `${u.agency} · ${u.edition} · ${u.summary}`]),
];
