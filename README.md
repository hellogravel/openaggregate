# OpenAggregate

**The open reference for stone, sand and gravel.**

OpenAggregate says what each material is, what it is called in each place, and how it gets used. It is published three ways: as data, as pictures, and as printable objects.

- Website: [openaggregate.org](https://openaggregate.org)
- Credit line: **OpenAggregate by Hello Gravel (openaggregate.org)**. See [CREDIT.md](CREDIT.md).
- Maintainer: Hello Gravel. Hello Gravel appears in the credit line, on the About page and here. The default artwork is unbranded so any supplier can use it.

> **Illustrative, not engineering.** Records and diagrams explain materials; they do not replace a design. Where a state DOT or local agency publishes a specification, that published specification prevails.

## What is in this repository

| Folder | What | License |
| --- | --- | --- |
| `data/` | Material records, the source registry and sieve list | CC BY 4.0 |
| `schema/` | JSON Schemas for records and sources | MIT |
| `tools/` | Validator and CSV/JSON exporter | MIT |
| `packages/` | npm packages under `@openaggregate` (diagram generator and more) | MIT |
| `gallery/` | Built SVG and PNG downloads | CC BY 4.0 |
| `print/` | Printable objects | CC BY 4.0 |
| `site/` | The openaggregate.org website | MIT (code), CC BY 4.0 (content) |
| `docs/` | How the data is modeled and how to contribute | CC BY 4.0 |

Code is under the [MIT License](LICENSE). Data, artwork, print files and docs are under [CC BY 4.0](LICENSE-DATA).

## The rules

1. **Every number has a source.** No source, no number. The validator rejects any number that is not inside a cited object.
2. **Build from public agency documents.** Cite state DOT specs and other public sources. Do not copy tables or text from ASTM or AASHTO publications, and do not cite them as sources; cite the public spec that adopts them.
3. **The state's published spec prevails.** Every record carries that notice, and so does every export.
4. **Illustrative, not engineering.** Walls and structures over a stated height point to an engineer.
5. **Test the pictures.** Generated textures are checked against their gradation band automatically.
6. **Neutral look.** No company palette or trucks in the default theme.
7. **No endorsement implied.** No ASTM or AASHTO in product or display names.

## Use the data

```sh
npm install
npm run validate   # schema + project rules
npm test           # rule tests
npm run export     # writes dist/openaggregate.json and dist/*.csv
```

Exports in `dist/`:

- `openaggregate.json`: every record, source and sieve, with `credit`, `license` and `notice` at the top
- `materials.csv`: one row per material
- `names.csv`: the name crosswalk, one row per name (consumer, spec, trade) with its source and locator
- `gradations.csv`: one row per sieve per spec band, percent passing min and max
- `properties.csv`: one row per sourced property value
- `sources.csv`: the source registry

Every CSV row carries an `attribution` column with the credit line and license.

## Record model in brief

One JSON file per material in `data/materials/<id>.json`. The `id` is stable and never reused. Each record has:

- **Names in three tiers**: `consumer` (plain name), `spec` (by jurisdiction and agency, exactly as the spec writes it) and `trade` (names sellers use, with how well each maps).
- **Gradations**: percent passing per sieve as a range, one band per spec name, with whether it is a design range, acceptance limit or typical example.
- **Shape and drainage** classes, each cited.
- **Properties**: density, angle of repose, loose versus compacted depth and others, each a sourced value or range with its scope.

Full field guide: [docs/schema.md](docs/schema.md). Contribution steps: [CONTRIBUTING.md](CONTRIBUTING.md).

## Status

Phase 1 pilot. Dense-graded base is mapped across all 50 states: 64 spec names and gradation bands, each cited to the state DOT specification. All records are `draft` until a second person checks every cited value against the official document.
