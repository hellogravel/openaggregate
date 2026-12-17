// Closest printed size number for a state's own coarse grading. MIT licensed.
//
// How we compare (a reading rule of this site, not a spec number):
//   - Each band is read as a lower and an upper percent-passing line across the sieves.
//     Between two printed sieves the limits are drawn straight on a log scale of the
//     opening. Above the top printed sieve everything passes (100). Below the finest
//     printed sieve the lower limit is 0 and the upper limit stays at the finest one.
//   - The two bands are compared on every sieve either one prints, from the top down to
//     No. 8 (finer sieves mostly limit dust and fines, not the size of the stone).
//   - The gap at a sieve is the mean of how far apart the two lower limits and the two
//     upper limits are, in percentage points. The bands' gap is the mean over the sieves.
// A small gap means the printed numbers are close. It never means the materials are the same.
export const FINEST_COMPARED = 'no-8';
export const DIFFERS_AT = 10;

/** Limits at an opening, read from printed rows sorted coarse to fine. */
function limitsAt(rows, o) {
  if (o >= rows[0].o) return o > rows[0].o ? [100, 100] : [rows[0].min, rows[0].max];
  const last = rows[rows.length - 1];
  if (o <= last.o) return o < last.o ? [0, last.max] : [last.min, last.max];
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1];
    const b = rows[i];
    if (o >= b.o) {
      const t = (Math.log(o) - Math.log(b.o)) / (Math.log(a.o) - Math.log(b.o));
      return [b.min + t * (a.min - b.min), b.max + t * (a.max - b.max)];
    }
  }
  return [0, last.max];
}

const ranged = (sieves, opening) =>
  sieves
    // A one-sided limit keeps its row: a missing minimum is 0 and a missing maximum is 100,
    // as in bandKey. A tolerance-only row (Caltrans X) has neither and is left out.
    .filter((r) => (r.min !== undefined || r.max !== undefined) && opening.has(r.sieve))
    .map((r) => ({ sieve: r.sieve, o: opening.get(r.sieve), min: r.min ?? 0, max: r.max ?? 100 }))
    .sort((a, b) => b.o - a.o);

/**
 * Gap between two bands, in percentage points.
 * @param {{sieve: string, min?: number, max?: number}[]} a
 * @param {{sieve: string, min?: number, max?: number}[]} b
 * @param {Map<string, number>} opening sieve id -> opening in inches
 * @returns {{gap: number, differs: string[]} | null}
 */
export function bandGap(a, b, opening) {
  const ra = ranged(a, opening);
  const rb = ranged(b, opening);
  if (!ra.length || !rb.length) return null;
  const floor = opening.get(FINEST_COMPARED);
  const ids = [...new Set([...ra, ...rb].map((r) => r.sieve))]
    .filter((id) => opening.get(id) >= floor)
    .sort((x, y) => opening.get(y) - opening.get(x));
  if (!ids.length) return null;
  let sum = 0;
  const differs = [];
  for (const id of ids) {
    const o = opening.get(id);
    const [la, ha] = limitsAt(ra, o);
    const [lb, hb] = limitsAt(rb, o);
    const g = (Math.abs(la - lb) + Math.abs(ha - hb)) / 2;
    sum += g;
    if (g >= DIFFERS_AT) differs.push(id);
  }
  return { gap: sum / ids.length, differs };
}

/**
 * Size numbers ranked by how close their bands are to a grading, closest first.
 * @param {{sieve: string, min?: number, max?: number}[]} grading
 * @param {{n: string, sieves: object[]}[]} sizes
 * @param {Map<string, number>} opening
 */
export function closestSizes(grading, sizes, opening) {
  return sizes
    .map((s) => ({ n: s.n, ...bandGap(grading, s.sieves, opening) }))
    .filter((r) => Number.isFinite(r.gap))
    .sort((x, y) => x.gap - y.gap);
}
