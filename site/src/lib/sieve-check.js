// Compare percent passing by weight. Never infer a sieve system from a bare
// number or treat an approximately equivalent metric sieve as a US sieve.
export function percentPassing(raw) {
  const text = String(raw ?? '').trim();
  if (!text) return null;
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)\s*%?$/.test(text)) return NaN;
  const n = parseFloat(text);
  return n <= 100 ? n : NaN;
}

function normalize(label) {
  return label.trim().toLowerCase()
    .replace(/^(?:no\.?|#)\s*(\d+)$/, 'no.$1')
    .replace(/(?:["″]|inches|inch|in\.)$/, 'in')
    .replace(/(\d)-(\d+\/\d+)/, '$1 $2')
    .replace(/\s+(in|mm|um|μm|µm)$/, '$1')
    .replace(/\s+/g, ' ')
    .replace(/[μµ]m$/, 'um');
}

/** Accept the exact printed labels, decimal inches and metric mm/µm variants. */
export function parseSheet(text, sieves, basis = 'passing') {
  const retained = basis === 'cumulative-retained';
  if (!retained && basis !== 'passing') throw new Error('Unknown sheet basis');
  const keys = new Map();
  for (const s of sieves) {
    keys.set(normalize(s.label), s.id);
    if (s.id.startsWith('mm-')) {
      keys.set(s.opening_mm + 'mm', s.id);
      keys.set(s.opening_mm * 1000 + 'um', s.id);
    } else if (s.id.startsWith('in-')) {
      keys.set(s.opening_in + 'in', s.id);
    }
  }
  const values = new Map();
  const errors = [];
  let first = true;
  text.split(/\r\n?|\n/).forEach((line, i) => {
    if (!line.trim()) return;
    const header = first;
    first = false;
    // Split on an explicit delimiter first so a missing column or an extra
    // field never shifts one value into the wrong sieve.
    const fields = /[,;\t]/.test(line)
      ? line.split(/[,;\t]/).map((s) => s.trim())
      : line.trim().match(/^(.+?)\s+(\S+\s*%?)$/)?.slice(1);
    if (!fields || fields.length !== 2) {
      errors.push(`Line ${i + 1} needs two columns, sieve and percentage.`);
      return;
    }
    const [label, value] = fields;
    if (header && /^sieve( size)?$/i.test(label)) {
      const column = value.toLowerCase().replace(/percent|[%()]/g, '').trim().replace(/\s+/g, ' ');
      if (column !== (retained ? 'cumulative retained' : 'passing')) {
        errors.push('Check the column heading. Choose percent passing or cumulative percent retained. Individual sieve retention cannot be used.');
      }
      return;
    }
    const key = keys.get(normalize(label));
    const n = percentPassing(value);
    if (!key) errors.push(`Line ${i + 1} needs a sieve label with units or a No. designation.`);
    else if (values.has(key)) errors.push(`Line ${i + 1} repeats a sieve. Keep one reading per sieve.`);
    else if (!Number.isFinite(n)) errors.push(`Line ${i + 1} needs a percentage from 0 to 100.`);
    else if (retained) {
      // Integer decimal places keep converted boundary values exact.
      const places = (value.split('.')[1] || '').replace(/\D/g, '').length;
      if (places > 8) errors.push('Use at most eight decimal places for cumulative retention.');
      else values.set(key, String(Number((100 - n).toFixed(places))));
    } else values.set(key, value);
  });
  if (!values.size && !errors.length) errors.push('Paste at least one sieve and percent passing.');
  return { values, errors };
}

/** Input rows follow the agency's coarse-to-fine order. Keep extra sieves
 * separate so they can be used when the reader switches to another band. */
export function compareSheet(gradation, values) {
  const extras = new Map(values);
  let previous;
  const rows = gradation.sieves.map(({ sieve, min = 0, max = 100 }) => {
    extras.delete(sieve);
    const value = percentPassing(values.get(sieve));
    const conditional = gradation.spec === 'us-tx-247-grade-1-2' && sieve === 'no-200';
    const state = value === null ? 'missing' : !Number.isFinite(value) ? 'invalid'
      : value < min ? 'below' : value > max ? 'above' : 'within';
    const rises = Number.isFinite(value) && value > previous;
    if (Number.isFinite(value)) previous = value;
    return { sieve, value, state, rises, conditional };
  });
  return { rows, extras };
}
