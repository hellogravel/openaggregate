---
description: States' own coarse gradings are recorded as printed, and the site names the closest size number on paper with how far apart the bands are.
---

# 0013: Own gradings, and the closest printed size number

- Status: Proposed
- Date: 2026-12-16
- Updates: [0012](0012-states-without-size-numbers.md)

## What we decided

Each `own-numbering` or `own-gradings` entry in `data/size-systems.json` may carry `gradings`: the state's coarse gradings as printed (percent passing, US sieves), with one citation for the table they were read from. Two printing styles are converted and the entry's note says so: Illinois prints a midpoint and a tolerance (95±5 is stored as 90-100), and Kansas prints percent retained (stored as 100 minus retained). A limit set around a percent the producer proposes (Caltrans "X ± 25") is stored as `tolerance` and never compared.

The site names, for each grading, the size number whose most-printed band is closest on paper, and the next closest, with the average gap in percentage points. The rule is the site's own and is stated on every page that uses it: both bands are drawn as lower and upper lines across the sieves (straight between printed sieves on a log scale, 100 above the top sieve), compared on every sieve either lists from the top down to No. 8, and the gap is the mean distance between the two lines. A sieve 10 points or more apart is named.

This changes one line of 0012: a state's own grading is still never called a size number or an equivalent, but the site now points to the closest printed number, worded as "closest printed number" with the gap.

## Why

Andrew asked why the state pages did not show Michigan's own numbers, and for a map to the closest matching size numbers. Readers who meet 6AA or CA 7 want to know where it sits among the sizes they know.

## What else we considered

- Overlap of the two bands as a share: hard to read as one number, and it ignores how wide each band is.
- Comparing on shared sieves only: a grading that skips the 1/2 in sieve would look closer than it is.

## What changes

`schema/size-systems.schema.json` (gradings), `data/size-systems.json` (16 states), `tools/lib.mjs` (sieves exist, min not above max, no unsourced numbers), `site/src/lib/closest-size.js`, `/sizes/state/<xx>/`, `/sizes/<n>/`, `test/closest-size.test.mjs`.
