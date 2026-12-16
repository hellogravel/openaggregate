---
description: Adds data/terms.json, a cited glossary of weight, swell, shrink and compaction terms, and new property keys for material records.
---

# 0009: A terms file for weight, volume change and compaction

- Status: Accepted (maintainer, 2026-12-16)
- Date: 2026-12-16

## What we decided

A new file, `data/terms.json`, defines the words used to weigh, convert and compact aggregate (unit weight, bank, loose and compacted condition, swell, shrink, loose-to-compacted ratio, percent compaction, optimum moisture, lift thickness, angle of repose, voids, units). Definitions are our own words. Each term can carry values; every value follows the project rule: no source, no number, and the conditions the source attaches travel with it.

Unit weights must name a `condition`: bank, loose, compacted, or estimating when the source does not say. Values we compute from cited numbers are `kind: derived` and say how in their `scope`.

Material records gain property keys for the same quantities (see [docs/schema.md](../../schema.md)). The site shows the terms on `/data/terms/`, a weight and coverage table on `/data/#weight`, and each record's values on its material page. OpenAggregate publishes no calculator; calculators elsewhere can cite these values.

## Why

Readers ask what a yard weighs and how much loose stone makes a compacted layer. Published answers differ by a third or more depending on condition, grading and moisture, and most websites give one number with no source. Keeping each agency's value with its conditions answers the question honestly.

## What else we considered

- One "typical" density per material: it would hide the spread and invent precision.
- Storing coverage per ton: it is arithmetic on density, so the site computes it and shows the formula.
- Putting terms inside material records: the definitions and most values (percent compaction, lift thickness, units) are not about one material.

## What changes

`schema/terms.schema.json`, `data/terms.json`, `tools/lib.mjs` (validation), `tools/export.mjs` (`terms.csv`, `terms` in the bundle), new sources in `data/sources.json`, site pages `/data/terms/` and `/data/#weight`.
