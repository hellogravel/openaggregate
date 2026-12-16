// Build-time access to the repository's data. Every page reads from here, so the site
// shows the same sourced numbers as the downloads. MIT licensed.
import sourcesFile from '../../../data/sources.json';
import sievesFile from '../../../data/sieves.json';
import standardsFile from '../../../data/standards.json';
import crosswalkFile from '../../../data/crosswalk.json';
import termsFile from '../../../data/terms.json';
import soilTextureFile from '../../../data/soil-texture.json';
import { placeName } from './states.js';

const materialFiles = import.meta.glob('../../../data/materials/*.json', { eager: true, import: 'default' });

export const CREDIT = 'OpenAggregate (openaggregate.org)';
export const LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/';
export const REPO = 'https://github.com/hellogravel/openaggregate';

export const materials = Object.values(materialFiles).sort((a, b) => a.title.localeCompare(b.title));
export const sources = sourcesFile.sources;
export const sieves = sievesFile.sieves;
export const standards = standardsFile.standards;
export const crosswalk = crosswalkFile.rows;
export const terms = termsFile.terms;
export const soilTexture = soilTextureFile;

/** A US state code (US-VA). Federal US specs and other countries are not states. */
export const isState = (code) => /^US-/.test(code || '');
/** True when a gradation is printed on metric sieves. */
export const isMetric = (g) => g?.system === 'metric';

const sourceById = new Map(sources.map((s) => [s.id, s]));
const sieveById = new Map(sieves.map((s, i) => [s.id, { ...s, order: i }]));
const standardById = new Map(standards.map((s) => [s.id, s]));

export const source = (id) => sourceById.get(id);
export const sieveLabel = (id) => sieveById.get(id)?.label ?? id;
export const sieveOrder = (id) => sieveById.get(id)?.order ?? 999;
export const standard = (id) => standardById.get(id);
export const material = (id) => materials.find((m) => m.id === id);

export function primaryName(m) {
  return (m.names.consumer.find((n) => n.primary) || m.names.consumer[0])?.name ?? m.title;
}

/** One spec name with its gradation and source, flattened for templates. */
export function specEntry(m, key) {
  const spec = m.names.spec.find((s) => s.key === key);
  if (!spec) throw new Error(`No spec ${key} in ${m.id}`);
  const gradation = (m.gradations || []).find((g) => g.spec === key);
  return { ...spec, material: m, gradation, place: placeName(spec.jurisdiction), source: source(spec.citation.source) };
}

/** Every spec name across all materials, with its material. */
export const allSpecs = () => materials.flatMap((m) => (m.names.spec || []).map((s) => specEntry(m, s.key)));

/** Percent passing as text: "100", "94–100". */
export function band(row) {
  if (!row) return '';
  if (row.min === 100 && row.max === undefined) return '100';
  if (row.min === undefined) return `≤ ${row.max}`;
  if (row.max === undefined) return `≥ ${row.min}`;
  return row.min === row.max ? `${row.min}` : `${row.min}–${row.max}`;
}

/** Band key: two bands with the same printed limits get the same key (a missing min reads 0, a missing max 100). */
export const bandKey = (g) => g.sieves.map((r) => `${r.sieve}:${r.min ?? 0}-${r.max ?? 100}`).join(' ');

/**
 * A record's agency bands grouped by identical printed limits, largest group first.
 * Identical numbers are a fact about the printed tables, not a claim that the specs are interchangeable.
 * @param {string[]} pref jurisdictions to list first inside a group, and to break ties between groups
 * @param {(s: any) => boolean} [keep] which spec entries to include
 */
export function bandGroups(m, pref = [], keep = () => true) {
  const graded = (m.names.spec || []).map((s) => specEntry(m, s.key)).filter((s) => s.gradation && keep(s));
  const groups = new Map();
  for (const s of graded) {
    const k = `${s.gradation.basis} ${bandKey(s.gradation)}`; // a design range never shares a column with acceptance limits
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(s);
  }
  const rank = (s) => (pref.includes(s.jurisdiction) ? pref.indexOf(s.jurisdiction) : pref.length);
  const states = (g) => new Set(g.map((s) => s.jurisdiction)).size;
  return [...groups.values()]
    .map((g) => g.sort((a, b) => rank(a) - rank(b) || a.place.localeCompare(b.place)))
    .sort((a, b) => states(b) - states(a) || rank(a[0]) - rank(b[0]));
}

/** Distinct places in a list of spec entries, in order. */
export const placesOf = (specs) => [...new Set(specs.map((s) => s.place))];

/** Union of sieves used by several gradations, coarsest first. */
export function sieveUnion(gradations) {
  const ids = new Set(gradations.filter(Boolean).flatMap((g) => g.sieves.map((r) => r.sieve)));
  return [...ids].sort((a, b) => sieveOrder(a) - sieveOrder(b));
}

/** The coarsest sieve a band passes 100 percent: the top size as the spec prints it. */
export function topSieve(g) {
  const full = g.sieves.filter((r) => r.min === 100);
  return full.length ? full[full.length - 1].sieve : g.sieves[0]?.sieve;
}

export const READ_FROM = {
  'official-document': 'Read from the official document',
  'older-edition': 'Read from an older official edition',
  'agency-web-page': 'Read from an agency web page',
  'unofficial-copy': 'Read from an unofficial copy; recheck against the official book',
  'search-excerpt': 'Read from a search excerpt only; recheck against the official book',
};
export const ROLE = {
  base: 'its main dense-graded road base',
  'base-alternate': 'another road base grading in the same spec',
  'subbase-used-as-base': 'a subbase grading that fills the road base role',
  'base-or-subbase': 'one grading table used for base or subbase',
  'non-structural': 'a grading barred from structural layers',
};
export const MATCH = {
  designated: 'the spec names this product',
  'designated-modified': "the agency's own variant; its band differs",
  'designated-base': 'designated for a base course',
  'designated-other-layer': 'designated for another layer',
  'restricted-use': 'allowed only in some uses',
  'partial-overlap': 'overlaps in some uses only',
};

/** Category order and labels for the materials index. */
export const CATEGORIES = [
  ['crushed-stone', 'Crushed stone sizes', 'Clean stone sold by size number. Each size is a band of percent passing on each sieve.'],
  ['base', 'Base and surfacing', 'Graded stone with fines that packs tight under and on top of driveways, roads and slabs.'],
  ['sand', 'Sand', 'Fine aggregate for concrete, mortar, bedding, drainage and fill.'],
  ['gravel', 'Gravel', 'Natural gravel, crushed or rounded.'],
  ['drainage', 'Drainage stone', 'Clean stone placed so water can move through it.'],
  ['fill', 'Fill and backfill', 'Granular material to build up grade and backfill structures and trenches.'],
  ['riprap', 'Riprap and erosion stone', 'Large stone for slopes, channels and gabions.'],
  ['recycled', 'Recycled aggregate', 'Crushed concrete, asphalt and glass, where the governing spec allows them.'],
  ['manufactured', 'Manufactured aggregate', 'Slag and kiln-expanded lightweight aggregate.'],
  ['geosynthetic', 'Fabric, grid and cells', 'Geotextile fabric, geogrid and geocell placed with stone to separate, filter, stabilize or confine it. Agencies specify them by strength and opening size.'],
  ['landscape', 'Landscape stone', 'Decorative stone sold mostly by appearance. Few public specs exist, so most of these have names and descriptions only.'],
  ['sport-surface', 'Sport and play surfaces', 'Sand, gravel and other fill built into golf greens and bunkers, ballfields, riding arenas and courts. Most numbers come from the sport\'s governing body or an extension service, since few agencies publish specs.'],
  ['mulch', 'Mulch', 'Wood, bark, needle and rubber mulch for beds, slopes and playgrounds.'],
  ['soil', 'Soil and compost', 'Topsoil and compost as state DOTs specify them for roadside planting.'],
  ['other', 'Other', 'Fillers and other materials.'],
];

/** Sort key for size records like 57-stone: follows the standard size order. */
export const SIZE_ORDER = ['1', '2', '24', '3', '357', '4', '467', '5', '56', '57', '6', '67', '68', '7', '78', '8', '89', '9'];
export const sizeNumber = (m) => (m.category === 'crushed-stone' && /^\d+-stone$/.test(m.id) ? m.id.split('-')[0] : null);

export const BASIS = {
  'design-range': 'design range (the job-mix formula must fall inside it)',
  acceptance: 'acceptance limits (a delivered sample must meet them)',
  typical: 'a typical example, not a requirement',
};

/** Term groups on /data/terms/, in reading order. */
export const TERM_GROUPS = [
  ['units', 'Units'],
  ['states', 'Bank, loose and compacted'],
  ['weight', 'Weight'],
  ['volume-change', 'Swell, shrink and compaction ratios'],
  ['compaction', 'Compaction'],
  ['particle', 'Piles and voids'],
];
export const term = (id) => terms.find((t) => t.id === id);

/** Material property keys: label and the term that defines them. */
export const PROPERTY = {
  bulk_density_loose: ['Unit weight, loose', 'unit-weight'],
  bulk_density_compacted: ['Unit weight, compacted', 'unit-weight'],
  bulk_density_bank: ['Unit weight, in the bank', 'unit-weight'],
  estimating_density: ['Unit weight for estimating', 'unit-weight'],
  loose_to_compacted_ratio: ['Loose-to-compacted ratio', 'loose-to-compacted-ratio'],
  expansion_compacted_to_loose: ['Expansion, compacted to loose', 'expansion-compacted-to-loose'],
  swell_bank_to_loose: ['Swell, bank to loose', 'swell'],
  shrink_bank_to_compacted: ['Shrink, bank to compacted', 'shrinkage'],
  angle_of_repose: ['Angle of repose', 'angle-of-repose'],
  void_ratio: ['Voids', 'void-ratio'],
  // Keys without a term page: label only.
  layer_depth: ['Layer depth'],
  playground_min_depth: ['Playground depth, compressed'],
  playground_fall_height: ['Playground fall height protected'],
  playground_initial_fill_depth: ['Playground initial fill'],
  playground_compression: ['Compression over time'],
  particle_size: ['Particle size'],
  particle_size_fraction: ['Share in a size range'],
  percent_passing: ['Percent passing one sieve'],
  loose_volume_percent_passing: ['Percent passing, by loose volume'],
  particle_length: ['Piece length'],
  particle_thickness: ['Piece width and thickness'],
  sand_content: ['Sand'],
  clay_content: ['Clay'],
  silt_content: ['Silt'],
  max_rock_size: ['Largest rock'],
  silt_and_clay: ['Silt and clay'],
  silt_to_clay_ratio: ['Silt-to-clay ratio'],
  coefficient_of_uniformity: ['Coefficient of uniformity'],
  total_porosity: ['Total porosity'],
  air_filled_porosity: ['Air-filled porosity'],
  capillary_porosity: ['Capillary porosity'],
  saturated_hydraulic_conductivity: ['Saturated hydraulic conductivity'],
  infiltration_rate: ['Infiltration rate'],
  bridging_factor: ['Bridging factor'],
  permeability_factor: ['Permeability factor'],
  uniformity_factor: ['Uniformity factor'],
  micro_deval_loss: ['Micro-Deval loss'],
  organic_matter: ['Organic matter'],
  organic_matter_by_volume: ['Organic matter, by loose volume'],
  ph: ['pH'],
  carbon_to_nitrogen_ratio: ['Carbon-to-nitrogen ratio'],
  soluble_salts: ['Soluble salts'],
  physical_contaminants: ['Physical contaminants'],
  moisture_content: ['Moisture content'],
  aggregate_content: ['Stone content'],
  max_particle_size: ['Largest piece'],
  surface_grade: ['Surface grade'],
  replacement_interval: ['Lasts about'],
  steel_and_fabric_removed: ['Steel and fabric removed'],
};
const LABEL = { ph: 'pH', uv_strength_retained: 'UV strength retained', apparent_opening_size: 'Apparent opening size (AOS)', max_particle_size: 'Largest particle' };
export const propertyLabel = (key) => PROPERTY[key]?.[0] ?? LABEL[key] ?? key.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());

/** Units as printed, with superscripts: lb/yd3 -> lb/yd³. */
export const unitText = (u) => u.replace(/(ft|yd|m)3\b/g, '$1³').replace(/(ft|yd|in|m)2\b/g, '$1²');

const num = (x) => (Math.abs(x) >= 1000 ? x.toLocaleString('en-US') : String(x));
/** A cited value as text: "3,700", "1.75 to 2.1", "at least 95", "at most 6". */
export function valueText(q) {
  if (q.low !== undefined && q.high !== undefined) return q.low === q.high ? num(q.low) : `${num(q.low)} to ${num(q.high)}`;
  if (q.low !== undefined) return `at least ${num(q.low)}`;
  return `at most ${num(q.high)}`;
}
export const KIND = {
  measured: 'measured',
  specified: 'specified',
  'rule-of-thumb': 'estimating value',
  derived: 'derived by us',
};
export const CONDITION = {
  loose: 'Loose (truck or stockpile)',
  compacted: 'Compacted in place',
  bank: 'In the bank (in situ)',
  estimating: 'For estimating (condition not stated)',
};

/** Pounds per cubic yard for a unit-weight value, or null when the unit is per area. */
export function lbPerCubicYard(q) {
  const mid = q.low !== undefined && q.high !== undefined ? (q.low + q.high) / 2 : q.low ?? q.high;
  if (q.unit === 'lb/yd3') return mid;
  if (q.unit === 't/yd3') return mid * 2000;
  if (q.unit === 'lb/ft3') return mid * 27;
  return null;
}
/** Square feet one short ton covers at a depth in inches, from lb/yd³. */
export const sqFtPerTon = (lbYd3, inches) => (2000 / lbYd3) * 27 * (12 / inches);
