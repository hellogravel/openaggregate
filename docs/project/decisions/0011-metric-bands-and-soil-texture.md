---
description: Adds metric sieves and metric bands without converting them, and a USDA soil texture reference file beside the material records.
---

# 0011: Metric bands, related layers and soil texture

- Status: Proposed
- Date: 2026-12-16

## What we decided

Gradations gain `system: metric`. Metric test sieves get their own ids (`mm-31-5`, `mm-0-075`) in `data/sieves.json`, after the US sieves, coarsest first, each with `opening_mm` cited to an agency table that prints it. A band uses one sieve system only. Metric bands are never converted to US sieves, and no US band is presented as their equal.

A metric spec name sits on the record for the closest concept (UK Type 1 on dense-graded base, Toronto Granular O on open-graded base) with a `match` label, as US names do. The label never means the products are the same.

Related layers that are not aggregate (geotextile, geogrid, geocell, joint and polymeric sand) are ordinary material records in the existing `geosynthetic` and `sand` categories (topsoil arrives with decision 0010), with the same rule: no source, no number.

`data/soil-texture.json` holds the USDA particle-size separates and the twelve soil texture classes, quoted from the USDA Soil Survey Manual (public domain), with its own schema.

## Why

The brief asks for metric sizes and for the layers that go with aggregate. Converting a metric band to the nearest US sieves would print numbers no agency published. Keeping one sieve list with a system flag lets the same tables, CSVs and checks handle both.

## What else we considered

- Converting metric sieves to US sieves: invents numbers.
- Separate records per country (uk-type-1): breaks one record per concept and hides the crosswalk.
- Soil texture as terms in `data/terms.json`: the classes are definitions with bounds, not published values with conditions.

## What changes

`schema/material.schema.json` (system enum), `schema/soil-texture.schema.json`, `data/sieves.json`, `data/soil-texture.json`, `tools/lib.mjs` (metric order and one-system-per-band checks, soil texture checks), `tools/export.mjs` (soil texture CSVs), the material page (metric bands shown apart), `/standards/metric/` and `/data/soil-texture/`.
