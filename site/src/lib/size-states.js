// Size bands by state: which band each state prints for each size number, and where it differs
// from the band most states print. Build-time only. MIT licensed.
import sizeSystemsFile from '../../../data/size-systems.json';
import { materials, specEntry, bandGroups, sieveUnion, sizeNumber, SIZE_ORDER, isState, isMetric } from './data.js';
import { STATES, placeName } from './states.js';

/** Kentucky, then Virginia, lead ties: the same order the size chart uses. */
export const PREF = ['US-KY', 'US-VA', 'US-FL', 'US-SC'];

export const sizeSystems = sizeSystemsFile.states;
const systemByState = new Map(sizeSystems.map((s) => [s.jurisdiction, s]));
export const sizeSystem = (code) => systemByState.get(code);
export const SYSTEM_LABEL = {
  'own-numbering': 'Own numbering',
  'own-gradings': 'Own gradings',
  'adopts-without-naming': 'Adopts the national sizes without naming any',
};

/** Every state code (US-XX), District of Columbia included, sorted by name. */
export const stateCodes = Object.keys(STATES)
  .map((k) => `US-${k}`)
  .sort((a, b) => placeName(a).localeCompare(placeName(b)));
export const stateSlug = (code) => code.slice(3).toLowerCase();

/** The size records in chart order, then stone screenings (#10). */
export const sizeMaterials = [
  ...SIZE_ORDER.map((n) => materials.find((m) => sizeNumber(m) === n)).filter(Boolean),
  ...materials.filter((m) => m.id === 'stone-screenings'),
];
export const sizeLabel = (m) => (m.id === 'stone-screenings' ? '10' : sizeNumber(m));

/** A state's own band in inch sieves, as acceptance limits: the kind the size chart compares. */
const comparable = (s) => isState(s.jurisdiction) && s.gradation && !isMetric(s.gradation) && s.gradation.basis === 'acceptance';

/** Groups of states that print identical numbers for one size, most states first. */
export function sizeGroups(m) {
  return bandGroups(m, PREF, comparable);
}

/** The band most states print word for word (designated names only), or undefined. */
export function commonBand(m) {
  const g = bandGroups(m, PREF, (s) => comparable(s) && s.match === 'designated')[0];
  return g?.[0]?.gradation;
}

/**
 * Sieves where a band's numbers are not the same as the reference band's.
 * A sieve that one band lists and the other does not counts as different only when the listed
 * limit is not the 0-100 a missing row implies.
 */
export function diffSieves(g, ref) {
  if (!g || !ref) return new Set();
  const out = new Set();
  for (const id of sieveUnion([g, ref])) {
    const a = g.sieves.find((r) => r.sieve === id);
    const b = ref.sieves.find((r) => r.sieve === id);
    const lo = (r) => r?.min ?? 0;
    const hi = (r) => r?.max ?? 100;
    if (a && b ? lo(a) !== lo(b) || hi(a) !== hi(b) : true) out.add(id);
  }
  return out;
}

/** Every spec name a state gives a size, with its band and how it compares. */
export function stateRows(code) {
  return sizeMaterials.flatMap((m) =>
    (m.names.spec || [])
      .filter((s) => s.jurisdiction === code)
      .map((s) => specEntry(m, s.key))
      .map((s) => {
        const ref = commonBand(m);
        const own = comparable(s) ? s.gradation : undefined;
        return { n: sizeLabel(m), m, s, own, ref, diff: own ? diffSieves(own, ref) : new Set() };
      }),
  );
}

/** States, by name, that print a size table but have no name for this size. */
export function statesWithoutSize(m) {
  const named = new Set((m.names.spec || []).map((s) => s.jurisdiction));
  return stateCodes.filter((c) => !named.has(c) && !sizeSystem(c) && sizeMaterials.some((x) => (x.names.spec || []).some((s) => s.jurisdiction === c)));
}

/** States with nothing on file for any size and no size-system entry. */
export const statesNotRead = () => stateCodes.filter((c) => !sizeSystem(c) && !sizeMaterials.some((m) => (m.names.spec || []).some((s) => s.jurisdiction === c)));
