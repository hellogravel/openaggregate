---
name: openaggregate
description: Look up stone, sand and gravel (crushed stone sizes like #57, road base, regional names like 21A or CA 6, sand types), their gradation bands by US state, cited weights and compaction numbers, and ready-made diagrams, from OpenAggregate's open data. Use when a user asks what an aggregate is, what a state calls it, its size or percent passing, tons per yard, or wants a diagram or gradation chart.
license: MIT (skill); data CC BY 4.0, credit "OpenAggregate (openaggregate.org)"
---

# OpenAggregate

OpenAggregate (https://openaggregate.org) is an open reference for stone, sand and gravel. Its data is published as static JSON at `https://openaggregate.org/api/v1/`. No key is needed. If the OpenAggregate MCP server is connected (tools named `search`, `lookup_name`, `get_material`...), use it instead; it reads the same files.

## Rules

- Quote a number only if it came from the data, and give its source (agency, document, locator). If the data has no value, say none is on file. Do not estimate or fill gaps from memory.
- Records are illustrative, not engineering. When giving spec values, say that the state's published specification prevails and link the source.
- Names differ by state. Always say which state a spec name belongs to. A trade name (what suppliers call it) is not a spec; tell the user to check the supplier's grading.
- Credit reused data or pictures: "OpenAggregate (openaggregate.org)", CC BY 4.0. Link the material page (`page` field).
- Never quote ASTM or AASHTO text. Those standards may be named by designation only.

## Endpoints

Fetch with any HTTP client (`curl`, `fetch`, a web-fetch tool). All JSON responses carry `credit`, `license` and `notice`.

| Need | GET |
|---|---|
| Find a material by any name | `/api/v1/names.json` (filter `names[]` by `name`; `tier` is consumer, spec or trade; `jurisdiction` like `US-VA`) |
| List materials | `/api/v1/materials.json` |
| One material: names, bands, properties, sources | `/api/v1/materials/{id}.json` |
| Sieve labels and openings | `/api/v1/sieves.json` |
| Tons per yard, swell, compaction, angle of repose | `/api/v1/terms.json` |
| Diagrams (SVG, en/es) | `/api/v1/diagrams.json` |
| Gradation chart for one band | `/api/v1/charts/{material_id}/{spec_key}.svg` |
| State spec books and standards | `/api/v1/standards.json` |

## How to answer common questions

**"What is 21A?" / "What do they call road base in Illinois?"**
1. Get `names.json`; match `name` loosely (case, spaces, "#", "No." do not matter) and the state if given.
2. Take the `material_id` and `spec_key`; get `materials/{material_id}.json`.
3. In `material.gradations`, find the entry whose `spec` equals the `spec_key`. Each row has `sieve` (an id; label it from `sieves.json`), `min` and `max` percent passing. A missing `min` means no lower limit; a missing `max` means no upper limit.
4. Answer with the agency, spec section (`names.spec[].spec_section`), the band, and the source (`citation.source` resolved in the response's `sources`, plus `citation.locator`). Link `page` and, if useful, the chart from `charts`.

**"How many tons in a yard of #57?"** Look in `materials/57-stone.json` `properties` first, then `terms.json` (`unit-weight` and related terms). Each value has `low`/`high`, `unit`, a `condition` (loose, compacted, bank, estimating) and a citation. Give the condition; do not mix loose and compacted values.

**"Show me a French drain diagram."** Get `diagrams.json`, pick the item whose `id` or `title` fits and the user's language (`locale` en or es), and give the `svg` link and the `page`. Keep the credit line that is drawn in the file.

**"Compare two states' base gradations."** Get the material record, pick the two `gradations` by spec key, and show them side by side by sieve. Link both single-band charts.

## Example

```sh
curl -s https://openaggregate.org/api/v1/names.json | jq '.names[] | select(.name=="21A")'
curl -s https://openaggregate.org/api/v1/materials/dense-graded-base.json | jq '.material.gradations[] | select(.spec=="us-va-21a")'
```
