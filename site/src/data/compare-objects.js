// Everyday objects for the stone size check (/sizes/compare/). Every size is cited to the
// body that sets it, like every other number on the site. A rule that gives a range or a
// minimum is drawn at its smallest allowed size; the page says so.
//
// size.kind:
//   diameter       min (and max) diameter
//   circumference  min (and max) circumference; drawn diameter = circumference / pi
//   box            width x height as seen face-on
export const COMPARE_OBJECTS = [
  {
    id: 'dime', name: 'Dime', group: 'Coins', shape: 'coin', mark: '10¢',
    size: { kind: 'diameter', min: 0.705, unit: 'in' },
    citation: { source: 'src-usmint-coin-specifications', locator: 'Dime, Diameter 0.705 in (17.91 mm)', checked: '2026-12-16' },
  },
  {
    id: 'penny', name: 'Penny', group: 'Coins', shape: 'coin', mark: '1¢',
    size: { kind: 'diameter', min: 0.75, unit: 'in' },
    citation: { source: 'src-usmint-coin-specifications', locator: 'Penny, Diameter 0.750 in (19.05 mm)', checked: '2026-12-16' },
  },
  {
    id: 'nickel', name: 'Nickel', group: 'Coins', shape: 'coin', mark: '5¢',
    size: { kind: 'diameter', min: 0.835, unit: 'in' },
    citation: { source: 'src-usmint-coin-specifications', locator: 'Nickel, Diameter 0.835 in (21.21 mm)', checked: '2026-12-16' },
  },
  {
    id: 'quarter', name: 'Quarter', group: 'Coins', shape: 'coin', mark: '25¢',
    size: { kind: 'diameter', min: 0.955, unit: 'in' },
    citation: { source: 'src-usmint-coin-specifications', locator: 'Quarter, Diameter 0.955 in (24.26 mm)', checked: '2026-12-16' },
  },
  {
    id: 'dollar-coin', name: 'Dollar coin', group: 'Coins', shape: 'coin', mark: '$1',
    size: { kind: 'diameter', min: 1.043, unit: 'in' },
    citation: { source: 'src-usmint-coin-specifications', locator: 'Dollar, Diameter 1.043 in (26.49 mm)', checked: '2026-12-16' },
  },
  {
    id: 'half-dollar', name: 'Half dollar', group: 'Coins', shape: 'coin', mark: '50¢',
    size: { kind: 'diameter', min: 1.205, unit: 'in' },
    citation: { source: 'src-usmint-coin-specifications', locator: 'Half Dollar, Diameter 1.205 in (30.61 mm)', checked: '2026-12-16' },
  },
  {
    id: 'golf-ball', name: 'Golf ball', group: 'Balls', shape: 'golf',
    size: { kind: 'diameter', min: 1.68, unit: 'in' },
    citation: { source: 'src-usga-equipment-rules', locator: 'Part 4, Conformance of Balls, 3. Size: not less than 1.680 in (42.67 mm)', checked: '2026-12-16' },
  },
  {
    id: 'tennis-ball', name: 'Tennis ball', group: 'Balls', shape: 'tennis',
    size: { kind: 'diameter', min: 2.57, max: 2.7, unit: 'in' },
    citation: { source: 'src-itf-ball-approval-2025', locator: 'Appendix 1, The Ball, Size, Types 1 and 2: 6.54 to 6.86 cm (2.57 to 2.70 in)', checked: '2026-12-16' },
  },
  {
    id: 'baseball', name: 'Baseball', group: 'Balls', shape: 'baseball',
    size: { kind: 'circumference', min: 9, max: 9.25, unit: 'in' },
    citation: { source: 'src-mlb-official-baseball-rules-2025', locator: 'Rule 3.01 The Ball: not less than 9 nor more than 9 1/4 in in circumference', checked: '2026-12-16' },
  },
  {
    id: 'soccer-ball', name: 'Soccer ball (size 5)', group: 'Balls', shape: 'soccer',
    size: { kind: 'circumference', min: 68, max: 70, unit: 'cm' },
    citation: { source: 'src-ifab-laws-law-2', locator: 'Law 2.1: circumference between 68 cm (27 in) and 70 cm (28 in)', checked: '2026-12-16' },
  },
  {
    id: 'dollar-bill', name: 'Dollar bill', group: 'Flat objects', shape: 'bill',
    size: { kind: 'box', width: 6.14, height: 2.61, unit: 'in' },
    citation: { source: 'src-uscurrency-1-note', locator: 'History: notes measure 6.14 x 2.61 in', checked: '2026-12-16' },
  },
  {
    id: 'brick', name: 'Modular brick (face)', group: 'Flat objects', shape: 'brick',
    size: { kind: 'box', width: 7.625, height: 2.25, unit: 'in' },
    citation: { source: 'src-bia-technote-10', locator: 'Brick Dimensions: a modular brick is specified as 3 5/8 x 2 1/4 x 7 5/8 in (92 x 57 x 194 mm); face shown is 7 5/8 long x 2 1/4 high', checked: '2026-12-16' },
  },
];

const PER = { in: 1, cm: 1 / 2.54, mm: 1 / 25.4 };

/** Drawn size in inches: { w, h, round }. Ranges and minimums are drawn at the smallest allowed size. */
export function drawnSize(o) {
  const k = PER[o.size.unit];
  if (o.size.kind === 'diameter') { const d = o.size.min * k; return { w: d, h: d, round: true }; }
  if (o.size.kind === 'circumference') { const d = (o.size.min * k) / Math.PI; return { w: d, h: d, round: true }; }
  return { w: o.size.width * k, h: o.size.height * k, round: false };
}

/** Plain size text for labels, e.g. "0.955 in", "at least 1.68 in", "2.57 to 2.70 in". */
export function sizeText(o) {
  const s = o.size;
  const u = s.unit;
  const n = (v) => `${+v.toFixed(3)}`;
  const f = (v) => `${n(v)} ${u}`;
  if (s.kind === 'box') return `${n(s.width)} x ${n(s.height)} ${u}`;
  const what = s.kind === 'circumference' ? ' around' : '';
  if (s.max !== undefined) return `${n(s.min)} to ${n(s.max)} ${u}${what}`;
  if (o.id === 'golf-ball') return `at least ${f(s.min)}`;
  return `${f(s.min)}${what}`;
}

export const DEFAULT_OBJECTS = ['quarter', 'golf-ball'];
