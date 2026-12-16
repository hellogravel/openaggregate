---
description: Adds the match labels designated and designated-modified and four categories so records beyond road base fit the schema.
---

# 0008: Match labels and categories for materials beyond base

- Status: Accepted (maintainer, 2026-12-16)
- Date: 2026-12-16

## What we decided

The `match` value on a spec name gains two labels:

- `designated`: the cited specification names a product for the record's concept, for example a size number (Size No. 57) or a named sand (Mortar Sand).
- `designated-modified`: the agency's own variant of a standard size or product, whose band differs, for example Kentucky No. 9-M or Virginia No. 8P.

The base labels from decision [0006](0006-match-labels-record-designation.md) stay as they are and still apply only to base records. As before, no label means products are equivalent, interchangeable or compliant. The governing specification controls.

`category` gains `drainage`, `fill`, `landscape` and `manufactured`. The sieve list gains `in-6` (6 in), which Hawaii prints for subbase and embankment material.

## Why

The project now publishes records for every common aggregate type: the standard coarse sizes, screenings, sands, base variants, riprap, drainage and fill material, recycled and manufactured aggregate, and landscape stone. The 0006 labels all describe base courses and do not fit a size number or a sand. Without new categories, drainage stone, backfill, slag and landscape stone would all fall into `other`.

## What else we considered

- Reuse `designated-base` for everything: it would state something false about sizes and sands.
- A separate match vocabulary per category: more labels than the data needs.

## What changes

`schema/material.schema.json` (match enum and description, category enum), `data/sieves.json`, `docs/schema.md`, and 52 new records in `data/materials/`.
