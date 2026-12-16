// Build-time access to the repository's data. Every page reads from here, so the site
// shows the same sourced numbers as the downloads. MIT licensed.
import sourcesFile from '../../../data/sources.json';
import sievesFile from '../../../data/sieves.json';
import standardsFile from '../../../data/standards.json';
import crosswalkFile from '../../../data/crosswalk.json';
import { placeName } from './states.js';

const materialFiles = import.meta.glob('../../../data/materials/*.json', { eager: true, import: 'default' });

export const CREDIT = 'OpenAggregate by Hello Gravel (openaggregate.org)';
export const LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/';
export const REPO = 'https://github.com/hellogravel/openaggregate';

export const materials = Object.values(materialFiles).sort((a, b) => a.title.localeCompare(b.title));
export const sources = sourcesFile.sources;
export const sieves = sievesFile.sieves;
export const standards = standardsFile.standards;
export const crosswalk = crosswalkFile.rows;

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
  if (row.min === undefined) return `≤ ${row.max}`;
  if (row.max === undefined) return `≥ ${row.min}`;
  return row.min === row.max ? `${row.min}` : `${row.min}–${row.max}`;
}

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
export const BASIS = {
  'design-range': 'design range (the job-mix formula must fall inside it)',
  acceptance: 'acceptance limits (a delivered sample must meet them)',
  typical: 'a typical example, not a requirement',
};
