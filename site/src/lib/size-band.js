// Read a gradation band as three stone sizes for the size check. MIT licensed.
//
// How we read a band (a reading rule of this site, not a spec number):
//   largest  the finest sieve that 100 percent passes: every piece fits through it
//   top      the finest sieve that 90 percent or more passes: the top of the main range
//   bottom   the coarsest sieve that 15 percent or less passes: most pieces stay on it
// Sizes are sieve openings from data/sieves.json (FHWA NHI-06-088, Table 2-3).
export const TOP_MIN_PASSING = 90;
export const BOTTOM_MAX_PASSING = 15;

/**
 * @param {{sieves: {sieve: string, min?: number, max?: number}[]}} gradation
 * @param {Map<string, {id: string, label: string, opening_in?: number}>} sieveById
 */
export function readBand(gradation, sieveById) {
  const rows = gradation.sieves
    .map((r) => ({ ...r, s: sieveById.get(r.sieve) }))
    .filter((r) => r.s && r.s.opening_in !== undefined)
    .sort((a, b) => b.s.opening_in - a.s.opening_in);
  if (!rows.length) return null;
  const pick = (r) => (r ? { sieve: r.sieve, label: r.s.label, in: r.s.opening_in, mm: r.s.opening_mm } : null);

  // Without a sieve that 100 percent passes, the band sets no largest size: skip it
  // rather than claim one.
  const full = rows.filter((r) => r.min === 100);
  if (!full.length) return null;
  const largest = full[full.length - 1];
  const mostPass = rows.filter((r) => r.min !== undefined && r.min >= TOP_MIN_PASSING);
  const top = mostPass.length ? mostPass[mostPass.length - 1] : largest;
  const bottom = rows.find((r) => r.max !== undefined && r.max <= BOTTOM_MAX_PASSING && r.s.opening_in < top.s.opening_in) ?? null;

  return { largest: pick(largest), top: pick(top), bottom: pick(bottom) };
}

/** "1 in", "3/8 in", "No. 4 (0.187 in)". */
export function sieveSizeText(p) {
  if (!p) return '';
  return p.label.startsWith('No.') ? `${p.label} (${p.in} in)` : p.label;
}
