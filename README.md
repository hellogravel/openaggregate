# OpenAggregate

**The open reference for stone, sand and gravel.**

OpenAggregate says what each material is, what it is called in each place, and how it gets used. It is published three ways: as data, as pictures, and as printable objects. Every number links to a public source you can open and check.

- Website: [openaggregate.org](https://openaggregate.org)
- Credit line: **OpenAggregate (openaggregate.org)**. See [CREDIT.md](CREDIT.md).
- Maintainer: Hello Gravel. See [GOVERNANCE.md](GOVERNANCE.md) for who decides what.

> **Illustrative, not engineering.** Records and diagrams explain materials; they do not replace a design. Where a state DOT or local agency publishes a specification, that published specification prevails.

## Start here

| I want to | Go to |
| --- | --- |
| Download the data or pictures | [Use the data](#use-the-data) and [`gallery/`](gallery/) |
| Report a wrong number or a broken source link | [Report a data error](https://github.com/hellogravel/openaggregate/issues/new?template=data-error.yml) |
| Tell you what a material is called in my state or market | [Add a name](https://github.com/hellogravel/openaggregate/issues/new?template=name.yml) |
| Ask for a diagram or a printable object | [Request a diagram](https://github.com/hellogravel/openaggregate/issues/new?template=diagram.yml) or [propose a print object](https://github.com/hellogravel/openaggregate/issues/new?template=print-object.yml) |
| Edit a record myself | [CONTRIBUTING.md](CONTRIBUTING.md), then [Add or change a record](docs/contributing/add-or-change-a-record.md) |
| Check other people's data | [Review checklist](docs/contributing/review-checklist.md) |
| Ask a question | [SUPPORT.md](SUPPORT.md) |

You do not need to know Git to help. An issue form with a link to the source is a complete contribution, and a maintainer will turn it into a record.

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
| `docs/` | How the data is modeled, how to contribute, and how the project is run. Start at [docs/README.md](docs/README.md) | CC BY 4.0 |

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

Every CSV row carries an `attribution` column with the credit line and license. Each CI run on `main` also uploads the exports as a build artifact. To cite the dataset in a paper or report, use [CITATION.cff](CITATION.cff) (GitHub shows it as "Cite this repository").

## Record model in brief

One JSON file per material in `data/materials/<id>.json`. The `id` is stable and never reused. Each record has:

- **Names in three tiers**: `consumer` (plain name), `spec` (by jurisdiction and agency, exactly as the spec writes it) and `trade` (names sellers use, with how well each maps).
- **Gradations**: percent passing per sieve as a range, one band per spec name, with whether it is a design range, acceptance limit or typical example.
- **Shape and drainage** classes, each cited.
- **Properties**: density, angle of repose, loose versus compacted depth and others, each a sourced value or range with its scope.

Full field guide: [docs/schema.md](docs/schema.md).

## Status

Phase 1 pilot. Dense-graded base is mapped across all 50 states: 65 spec names and gradation bands, each cited to the state DOT specification. Active records include source citations. The [publication proposal](docs/project/decisions/0014-public-materials.md) keeps formal source rereads separate. A working draft of the [reference specification](docs/reference-specification.md) is open for comment; it is not released and not citable. What comes next is in the [roadmap](docs/project/roadmap.md).
