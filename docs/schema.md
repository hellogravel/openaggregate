---
description: Field-by-field guide to an OpenAggregate material record and the rules the validator applies.
---

# Record schema guide (v0.1)

The machine schema is `schema/material.schema.json` (JSON Schema 2020-12). `tools/validate.mjs` applies it plus project rules that a schema alone cannot express. This guide explains the choices.

## No source, no number

Every JSON number in a record must sit inside an object that has a `citation`, or under one. A gradation band has one citation that covers all its sieve rows. A property value has its own.

```json
"citation": {
  "source": "src-vdot-road-bridge-2020",
  "locator": "Sec. 208.03(a), Table II-9, row 21A",
  "checked": "2026-12-16"
}
```

`source` must exist in `data/sources.json`. `checked` is the date someone last read the value in the source, and cannot be in the future.

Optional `read_from` says how the value was read: `official-document`, `older-edition` (official but superseded), `agency-web-page` (an agency page or wiki rather than the book), `unofficial-copy` (a mirror or third-party copy) or `search-excerpt` (only a search snippet). Prefer a primary publication and identify the edition that supports the value.

## Identity

- `id`: lowercase words joined by hyphens, for example `dense-graded-base` or `crushed-stone-no-57`. Stable forever. To retire a record, set `status: "deprecated"` and `replaced_by`.
- `status` identifies publication. `active` records have a registered citation. Earlier workflow values remain readable and the official reread rule still applies. See [0014](project/decisions/0014-public-materials.md).
- `summary_citation` optionally supports descriptive prose. Every numeric fact still requires its own enclosing citation.
- `category`: one of crushed-stone, gravel, sand, base, recycled, riprap, drainage, fill, landscape, manufactured, soil, mulch, sport-surface, geosynthetic, other.

## Names: the crosswalk

A record is a material concept. States sell versions of it under their own names, so names come in three tiers.

| Tier | Field | Example | Needs a citation |
| --- | --- | --- | --- |
| Consumer | `names.consumer[]` | road base | No (plain-language label) |
| Spec | `names.spec[]` | Size No. 21A (US-VA, VDOT) | Yes |
| Trade | `names.trade[]` | names yards use | Yes, as `evidence[]` |

Spec names carry a `key` (for example `us-va-21a`) that gradation bands point at, and a `match` that records only how the agency designates it: `designated` (the spec names a product for the record's concept, such as a size number or a named sand), `designated-modified` (the agency's own variant, with a different band; decision [0008](project/decisions/0008-match-labels-and-categories-beyond-base.md)), `designated-base`, `designated-other-layer` (subbase, or one base-and-subbase table), `restricted-use` (the spec limits it) or `partial-overlap`. No value means products are equivalent, interchangeable or compliant; the governing specification controls (decision [0006](project/decisions/0006-match-labels-record-designation.md)). A record may also list `related_standards` (ASTM, AASHTO and others, by reference only, each with a `stated_by` agency citation; decision [0005](project/decisions/0005-related-standards-by-reference.md)) and a `review` log (decision [0004](project/decisions/0004-reviewed-means-official-reread.md)). The full rules are in the draft [reference specification](reference-specification.md).

`role` says what the spec uses the product for: `base` (the state's main dense-graded base), `base-alternate` (another base band in the same spec), `subbase-used-as-base` (the spec calls it subbase but it fills the base role), `base-or-subbase` (one table for both; the contract names the grading) or `non-structural` (the spec bars it from structural layers).

Trade names carry a `route`:

- `alias`: the same product in that market.
- `keep-distinct`: related but different; ask the seller which they mean.
- `ambiguous`: different sellers use the name for different products.

A seller's product sheet establishes that seller's usage only.

## Gradations

One band per spec name. Percent passing by mass, sieves listed coarsest first, using ids from `data/sieves.json` (`in-3-4`, `no-4`, `no-200`).

- Give `min` and `max`, or only one for a one-sided limit. Equal values record a single stated value.
- `basis`: `design-range` (the band a job-mix formula must fall inside), `acceptance` (limits a delivered sample must meet) or `typical` (a reported example).
- `system`: `US` (US Standard sieves) or `metric` (metric test sieves in mm or µm, as the agency prints them; see decision 0011). A band uses one system only and is never converted. `EN-12620` is kept for compatibility.
- `derivation`: `as-printed` (default), `from-percent-retained` (the spec prints percent retained; values are 100 minus retained) or `from-target-and-tolerance` (the spec prints a target plus or minus a tolerance; values are the resulting limits). Converted bands repeat the printed values in the spec name's `note`.

The validator checks sieve order, `min <= max`, and that a finer sieve does not pass more than the coarser sieve above it.

## Shape and drainage

`shape.class`: angular, subangular, subrounded, rounded or mixed, with a note on what it means for interlock and drainage. `drainage.class`: free-draining, moderate or poor. Both cited.

## Properties

For an upper bound alone, `exclusive_high: true` means strictly less than `high`. The properties CSV carries this flag. The gradations CSV carries `spec_note`, including exceptions that limit which samples a requirement applies to.

`properties` maps a snake_case name to a list of sourced values. Recommended names:

| Key | What it holds | Unit examples |
| --- | --- | --- |
| `bulk_density_loose` | Unit weight in a truck or stockpile | lb/yd3, t/yd3 |
| `bulk_density_compacted` | Unit weight rolled in place | lb/yd3, t/yd3 |
| `bulk_density_bank` | Unit weight in the ground before digging | lb/yd3 |
| `estimating_density` | A density for estimating whose source does not say loose or compacted | lb/ft3 |
| `loose_to_compacted_ratio` | Loose volume needed per compacted volume | ratio |
| `expansion_compacted_to_loose` | Growth from compacted to loose volume | percent |
| `swell_bank_to_loose` | Growth from bank to loose volume | percent |
| `shrink_bank_to_compacted` | Change from bank to compacted volume (negative is shrink) | percent |
| `angle_of_repose` | Steepest stable slope of a loose pile | degrees |
| `void_ratio` | Open space between pieces, as the source states it | ratio |
| `fractured_faces` | Share of pieces with fractured faces | percent |
| `layer_depth` | Depth the material is placed at for a stated use | in |
| `playground_min_depth` | Compressed loose-fill depth under playground equipment | in |
| `playground_fall_height` | Fall height that depth protects to | ft |
| `playground_initial_fill_depth` | Depth to place before it compresses | in |
| `playground_compression` | How much loose fill compresses over time | percent |
| `particle_size` | Size range of the particles | mm, in |
| `particle_size_fraction` | Share of the material in one size range; the range is in `scope` | percent |
| `percent_passing` | Percent passing one sieve, when a source gives single rows rather than a band; the sieve is in `scope` | percent |
| `loose_volume_percent_passing` | Percent passing by loose volume (mulch), not by weight | percent |
| `particle_length`, `particle_thickness` | Size of strands or pieces | in |
| `sand_content`, `silt_content`, `clay_content`, `silt_and_clay`, `silt_to_clay_ratio` | Soil texture shares | percent, ratio |
| `coefficient_of_uniformity` | D60/D10 | ratio |
| `total_porosity`, `air_filled_porosity`, `capillary_porosity` | Pore space of a rootzone mix | percent |
| `saturated_hydraulic_conductivity`, `infiltration_rate` | How fast water moves through | in/h |
| `organic_matter`, `organic_matter_by_volume`, `ph`, `carbon_to_nitrogen_ratio`, `soluble_salts`, `physical_contaminants`, `moisture_content` | Soil and compost quality | percent, pH, ratio, mmhos/cm |
| `aggregate_content`, `max_particle_size`, `max_rock_size` | Stone allowed in soil | percent, in |
| `surface_grade` | Slope of a finished surface for drainage | percent |
| `replacement_interval` | How long a mulch lasts before more is needed | years |

Each value has `low`, `high` or both, a `unit`, a `kind` (measured, specified, rule-of-thumb, derived), the source's `scope`, and a `citation`. Several values from different sources can coexist; the site shows each with its source rather than averaging them. Coverage at depth is derived from density on the site and is not stored. A `derived` value must say in its `scope` how it was computed.

## Terms

`data/terms.json` (schema `schema/terms.schema.json`) defines the words used to weigh, convert and compact aggregate: units, bank, loose and compacted condition, unit weight, swell, shrink, loose-to-compacted ratio, percent compaction, optimum moisture, lift thickness, angle of repose and voids. Each term has an `id` (its anchor on `/data/terms/`), a `group`, a `definition` in our own words, and optional `values`. A value has the same fields as a property plus a `label`, a `condition` (bank, loose, compacted or estimating; required on unit weights) and `materials`, the record ids it describes. Values that map to a record are repeated in that record's `properties`. Test methods are named by designation and never reproduced. The exporter writes every value to `terms.csv`.

## Notice

Every record carries the same `notice` text, word for word, and the exporter repeats it:

> Illustrative reference, not an engineering design. Where a state DOT or local agency publishes a specification, that published specification prevails over this record.

## Sources

`data/sources.json` lists each source once: title, publisher, jurisdiction, type, edition, official URL and the date accessed. ASTM and AASHTO publications are refused as sources.
