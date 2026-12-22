// Only use single-value densities from the same published row, including moisture and grading.
export function coveragePairs(weights) {
  const usable = (q) => q.unit === 'lb/yd3' && Number.isFinite(q.low) && q.low > 0 && q.low === q.high
    && q.citation?.source && q.citation.locator && q.label;
  const pairs = [];
  for (const loose of weights.filter((q) => q.condition === 'loose' && usable(q))) {
    const name = loose.label.split(':')[0];
    const row = weights.filter((q) => q.citation?.source === loose.citation.source
      && q.citation.locator === loose.citation.locator);
    const compacted = row.filter((q) => q.condition === 'compacted');
    if (row.filter((q) => q.condition === 'loose').length !== 1 || compacted.length !== 1) continue;
    const [finished] = compacted;
    if (!usable(finished) || finished.label.split(':')[0] !== name || finished.scope !== loose.scope) continue;
    pairs.push({ name, loose: loose.low, compacted: finished.low, citation: loose.citation });
  }
  return pairs;
}

// Calculator input limits, not material specifications.
export const amountLimits = { min: 0.001, max: 1_000_000 };
export const depthLimits = { min: 0.01, max: 1_000 };

export function coverage(pair, amount, unit, inches) {
  const within = (v, { min, max }) => Number.isFinite(v) && v >= min && v <= max;
  if (!within(amount, amountLimits) || !within(inches, depthLimits)) return null;
  if (unit !== 'tons' && unit !== 'yards') return null;
  if (![pair?.loose, pair?.compacted].every((v) => Number.isFinite(v) && v > 0)) return null;
  const pounds = amount * (unit === 'tons' ? 2000 : pair.loose);
  const looseYards = pounds / pair.loose;
  const finishedYards = pounds / pair.compacted;
  const squareFeet = finishedYards * 27 * 12 / inches;
  if (![pounds, looseYards, finishedYards, squareFeet].every((v) => Number.isFinite(v) && v > 0)) return null;
  return { pounds, looseYards, finishedYards, squareFeet };
}

// Keep small positive results visible even at the limits of the form.
export function displayQuantity(value, decimals = 2) {
  return value.toLocaleString('en-US', value < 1 ? { maximumSignificantDigits: 2 } : { maximumFractionDigits: decimals });
}
