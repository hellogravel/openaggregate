// llms.txt (https://llmstxt.org): a plain-text map of the site for language models.
// Lists only indexable pages, plus the open data files and the credit rule.
import { RESOURCES } from '../data/resources.js';
import { materials, primaryName, CREDIT } from '../lib/data.js';
import { NAME_PAGES } from '../data/name-pages.js';
import { DIAGRAMS, isIndexable } from '../data/diagrams.js';
import { picture } from '../lib/gallery.js';
import { sizeMaterials, sizeLabel, stateCodes, stateSlug } from '../lib/size-states.js';
import { placeName } from '../lib/states.js';
import { objects } from '../lib/objects.js';

const SITE = 'https://openaggregate.org';

export function GET() {
  const line = (title, path, note) => `- [${title}](${SITE}${path})${note ? `: ${note}` : ''}`;
  const out = [
    '# OpenAggregate',
    '',
    '> The open reference for stone, sand and gravel: sizes, names and specs for every US state, with free diagrams and open data. Every number cites a public source, mostly state DOT spec books. Illustrative, not engineering: where a state agency publishes a spec, the published spec prevails.',
    '',
    `Data and pictures are CC BY 4.0, code is MIT. Credit line: "${CREDIT}". Paid standards (ASTM, AASHTO, EN) are cited by designation only and never quoted.`,
    '',
    '## Reference',
    line('OpenAggregate', '/', 'home'),
    line('Compare stone sizes at true scale', '/sizes/compare/'),
    line('Playground and sport surface depths', '/materials/surfaces/'),
    line('Printables', '/objects/'),
    line('Materials', '/materials/', 'every aggregate type, what it is, size band by state and its names'),
    line('Size chart', '/sizes/', 'crushed stone sizes #1 to #10 with percent passing by sieve'),
    line('Names by state', '/names/', 'what each state calls road base and other aggregates, with spec section'),
    line('Standards', '/standards/', 'every state DOT spec book plus federal and international standards, free or paid'),
    line('Standards crosswalk', '/standards/crosswalk/', 'what each system calls the same material'),
    line('Diagrams', '/diagrams/', 'cross sections, trucks and true-scale textures, SVG and PNG'),
    '',
    '## Tools, project sheets and specification updates',
    ...RESOURCES.map(([t, u, , x]) => line(t, u, x)),
    line('Specification updates RSS feed', '/updates/feed.xml'),
    '',
    '## Compare a stone size across states',
    ...sizeMaterials.map(m => line(`#${sizeLabel(m)} stone`, `/sizes/${sizeLabel(m)}/`)),
    '',
    '## Stone sizes by state',
    ...stateCodes.map(c => line(placeName(c), `/sizes/state/${stateSlug(c)}/`)),
    '',
    '## Materials',
    ...materials.map((m) => line(primaryName(m), `/materials/${m.id}/`, m.summary)),
    '',
    '## Names',
    ...NAME_PAGES.map((p) => line(`${p.name} gravel`, `/names/${p.slug}/`)),
    '',
    '## Diagrams',
    ...DIAGRAMS.filter((d) => picture(d.pictures[0]) && (!d.layers || isIndexable(d))).map((d) => line(d.title, `/diagrams/${d.slug}/`, d.answer)),
    '',
    '## Printables',
    ...objects.map((o) => line(o.name, `/objects/${o.id}/`, `${o.summary} One-page PDF, Letter and A4, English and Spanish.`)),
    '',
    '## Data',
    line('Data downloads', '/data/', 'how the files are built, plus the weight per cubic yard and coverage tables'),
    line('Weight, volume and compaction terms', '/data/terms/', 'tons per cubic yard loose and compacted, swell, shrink, percent compaction, lift thickness, angle of repose, each number with its source'),
    line('Soil texture classes', '/data/soil-texture/', 'the twelve USDA soil texture classes and the sand, silt, clay and gravel size limits, quoted with their source'),
    line('Metric gradings', '/standards/metric/', 'UK Specification for Highway Works Type 1, 2 and 3 and Toronto Granular A, B and O bands on metric sieves, not converted'),
    line('terms.csv', '/downloads/terms.csv', 'every weight, swell, shrink and compaction value with its conditions and source'),
    line('openaggregate.json', '/downloads/openaggregate.json', 'everything in one JSON bundle'),
    line('gradations.csv', '/downloads/gradations.csv', 'every band, one row per sieve, with its source'),
    line('names.csv', '/downloads/names.csv', 'every spec and consumer name with agency, section and source'),
    line('sources.csv', '/downloads/sources.csv', 'the public documents the numbers cite'),
    line('standards.csv', '/downloads/standards.csv', 'the standards catalog'),
    '',
    '## For agents and code',
    line('API, MCP server and packages', '/connect/', 'how to connect'),
    line('JSON API index', '/api/v1/index.json', 'read-only static JSON: materials, names by state, bands, terms, sources, diagrams'),
    line('OpenAPI description', '/api/v1/openapi.json'),
    '- MCP server (Streamable HTTP): https://openaggregate.org/mcp',
    '',
    '## Optional',
    line('Reuse and credit', '/use/'),
    line('About', '/about/'),
    line('Contribute', '/contribute/'),
    '- [Source repository](https://github.com/hellogravel/openaggregate)',
    '',
  ];
  return new Response(out.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
