---
description: Step by step, add a material, a state spec name, a trade name or a sourced property value.
---

# Add or change a record

A record is one material concept, such as dense-graded base or No. 57 stone. It lives in `data/materials/<id>.json`. This page covers the four changes people make most. The field-by-field reference is the [record schema guide](../schema.md).

If you would rather not edit JSON, file the matching issue form instead. A maintainer will make the change and credit you.

## Before you start

1. Find the public source. Read [Sources and citations](sources-and-citations.md). If you cannot link to a document a stranger can open for free, stop here and file a [source issue](https://github.com/hellogravel/openaggregate/issues/new?template=source.yml) instead.
2. Search open [issues](https://github.com/hellogravel/openaggregate/issues) and [pull requests](https://github.com/hellogravel/openaggregate/pulls) so you do not duplicate someone else's work.
3. Set up once:

   ```sh
   git clone https://github.com/hellogravel/openaggregate.git
   cd openaggregate
   npm install
   ```

   You need Node 20 or newer. If you edit on github.com instead, CI runs the same checks on your pull request.

## Add a state spec name to an existing material

This is the most common change: "In Ohio this is called Item 304."

1. Add the state's spec to `data/sources.json` if it is not there (see [Sources and citations](sources-and-citations.md)).
2. In the material's `names.spec` list, add an entry with:
   - `key`: `us-<state>-<designation>`, lowercase with hyphens, for example `us-oh-304`. It never changes once merged.
   - `jurisdiction`: `US-` plus the two-letter state code.
   - `agency`, `designation` (exactly as the spec writes it), `spec_section`.
   - `match`: how the spec designates it. `designated-base` if the spec designates it for an aggregate base course, `designated-other-layer` for subbase or a combined base-and-subbase table, `restricted-use` if the spec limits it, `partial-overlap` if it overlaps only in some uses. Never use it to say two products are the same or interchangeable.
   - `citation`: `source`, `locator` (section, table and page), `checked` (today's date, `YYYY-MM-DD`).
3. If the spec prints a gradation table, add a band to `gradations` with `spec` set to your key. Copy each sieve's limits exactly. Use sieve ids from `data/sieves.json`, coarsest first. Set `basis` to `design-range`, `acceptance` or `typical` as the spec describes the table.
4. Add a line to `changelog` with the date and what you added.

## Add a trade name

Trade names are what yards and suppliers call a product, such as "crusher run".

1. Record the evidence: a public page or sheet that uses the name, with the market it covers. One seller's sheet shows that seller's usage only.
2. Add an entry to `names.trade` with the `name`, the `jurisdictions` where it is used (for example `US-NC`), a `route` (`alias`, `keep-distinct` or `ambiguous`) and its `evidence` list.
3. Use `alias` only when several independent sellers in a market use the name for the same product. Otherwise use `ambiguous` or `keep-distinct`.
4. Do not record prices, product links or which company sells it.

## Add a property value

Density, angle of repose, loose versus compacted depth and similar.

1. Add a value under `properties.<name>` with `low`, `high` or both, a `unit`, a `kind` (`measured`, `specified`, `rule-of-thumb` or `derived`), the source's `scope` in its own words, and a `citation`.
2. If another source already gives a different value, keep both. The site shows each with its source.
3. Do not convert units or average values in the record. The site does that and says so.

## Add a new material

1. File a [material issue](https://github.com/hellogravel/openaggregate/issues/new?template=material.yml) first, so a maintainer can agree the `id` and confirm it is not a name for an existing record.
2. Copy `test/fixtures/valid.json` to `data/materials/<id>.json` and set `id` to the same value as the file name.
3. Fill `title`, a one or two sentence `summary` in plain words, a `category` (listed in the [schema guide](../schema.md)), at least one consumer name and at least one cited spec name or property.
4. Keep `status` as `draft`. Keep the `notice` text exactly as it is.

## Check and send

```sh
npm run validate
npm test
npm run export   # optional: look at dist/names.csv to see your row
```

Fix every error. Then open a pull request and fill in the template. A reviewer who is not you will check each value against its source with the [review checklist](review-checklist.md). When every value in a record has been checked, the reviewer or a maintainer sets `status` to `reviewed`.

## Changing an existing value

Say why in the pull request: the old value was misread, the spec has a new edition, or the old source is gone. If the spec changed, add the new edition as a new source rather than editing the old one, so the history stays clear.
