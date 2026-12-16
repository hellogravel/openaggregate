# Contributing

Thank you for helping. OpenAggregate is only useful if its numbers can be trusted, so the bar for data is a source someone else can open and check. Everything else is welcome in whatever form is easiest for you.

By taking part you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to help, easiest first

| What | How | Git needed? |
| --- | --- | --- |
| Report a wrong number, a dead link or a confusing label | [Data error form](https://github.com/hellogravel/openaggregate/issues/new?template=data-error.yml) | No |
| Tell us a name used in your state or market | [Name form](https://github.com/hellogravel/openaggregate/issues/new?template=name.yml) | No |
| Point us to a public spec we have not used | [Source form](https://github.com/hellogravel/openaggregate/issues/new?template=source.yml) | No |
| Ask for a material we do not cover | [Material form](https://github.com/hellogravel/openaggregate/issues/new?template=material.yml) | No |
| Ask for a diagram or a printable object | [Diagram form](https://github.com/hellogravel/openaggregate/issues/new?template=diagram.yml), [print object form](https://github.com/hellogravel/openaggregate/issues/new?template=print-object.yml) | No |
| Check someone else's data against its source | [Review checklist](docs/contributing/review-checklist.md) | A GitHub account |
| Translate labels and pages (Spanish first) | [Translate](docs/contributing/translate.md) | Helpful |
| Edit or add a record | [Add or change a record](docs/contributing/add-or-change-a-record.md) | Yes |
| Build a diagram or a print object | [Propose a diagram](docs/contributing/propose-a-diagram.md), [propose a print object](docs/contributing/propose-a-print-object.md) | Yes |
| Improve the tools, site or packages | [Code](#code) below | Yes |

Issues labeled [`good first issue`](https://github.com/hellogravel/openaggregate/labels/good%20first%20issue) are small and well described. Issues labeled [`needs source`](https://github.com/hellogravel/openaggregate/labels/needs%20source) are waiting for someone to find a public document.

Ask questions in [Discussions](https://github.com/hellogravel/openaggregate/discussions). See [SUPPORT.md](SUPPORT.md).

## Adding or changing data, in short

The full steps, with examples, are in [Add or change a record](docs/contributing/add-or-change-a-record.md). The short version:

1. Add the source to `data/sources.json` if it is not there. Use the official agency URL. A mirror can go in `mirror_url`, but the official document prevails. See [Sources and citations](docs/contributing/sources-and-citations.md).
2. Edit or add `data/materials/<id>.json`. The file name must equal the `id`.
3. Put every number inside an object with a `citation`: the source id, a `locator` (section, table, page) and the date you `checked` it.
4. Copy values exactly as the source states them. If the source gives a one-sided limit, give only `min` or `max` (or `low` or `high`). Keep the source's scope in `scope`; do not extend a number beyond it.
5. Run `npm run validate && npm test`.
6. Open a pull request and fill in the template. New records stay `draft` until a second person has checked every value against its source; then set `status` to `reviewed`.

## What we do not accept

- Numbers without a source, or sources nobody can open.
- Text or tables copied from ASTM or AASHTO publications, or those publications cited as sources. Cite the state spec that adopts them.
- Brand names, prices, supplier economics or customer details. This includes Hello Gravel's own.
- A trade name mapped as an `alias` on the strength of one seller. One seller's sheet shows one seller's usage. Use `ambiguous` or `keep-distinct` until the evidence covers the market.
- Artwork in a company's colors or with a company's vehicles or logo in the default theme.
- Engineering advice. Diagrams explain; they do not size a wall, a culvert or a pavement for a site.

## How a pull request gets merged

1. CI runs `npm run validate`, `npm test` and `npm run export`. It must pass.
2. A maintainer or data reviewer who is not the author reviews it. For data, that means opening each cited source and checking each changed value, using the [review checklist](docs/contributing/review-checklist.md).
3. Data, artwork and docs PRs need one approving review. Changes to the schema, the project rules or the licenses need a maintainer and a note in [`docs/project/decisions/`](docs/project/decisions/).
4. We squash-merge with a title that says what changed, for example `data: add NC ABC to dense-graded base`.

We aim to give a first response to an issue or pull request within a week. If you have heard nothing in two weeks, comment on it and we will look.

## Code

Code is MIT. Keep tools dependency-light and Node 20+ ESM. Add a test for each new rule. Run `npm test` before you push.

## Licensing of contributions

By contributing you agree that your contribution is licensed under the same terms as the folder it goes into: MIT for code, CC BY 4.0 for data, artwork, print files and docs. You keep your copyright. Do not contribute material you do not have the right to license this way, such as photos or tables from a paid standard or a supplier's catalog.

Contributors are credited in the git history and, for data, by the `checked` citation and the pull request that added it.
