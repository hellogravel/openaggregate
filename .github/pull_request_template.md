## What this changes

<!-- One or two sentences. Link the issue it closes, for example "Closes #12". -->

## Type

- [ ] Data (record, name, property or source)
- [ ] Diagram or gallery
- [ ] Print object
- [ ] Docs
- [ ] Code, site or CI
- [ ] Schema, rules, licenses or governance (needs a note in `docs/project/decisions/`)

## For data changes

| Record | What changed | Source id | Locator |
| --- | --- | --- | --- |
|  |  |  |  |

- [ ] Every new or changed number has a `citation` with a source, a locator and the date I checked it.
- [ ] Sources are public and free to open, and none is an ASTM or AASHTO publication.
- [ ] Values are copied exactly as the source states them, with the source's scope.
- [ ] No prices, supplier names, product links or customer details.
- [ ] I added a `changelog` line to each record I changed.
- [ ] Records stay `draft` unless every value has been re-read in the official document and logged in `review` (decision 0004).

## For pictures and print objects

- [ ] Dimensions come from records or cited sources, listed in the sources file.
- [ ] Neutral theme: no company colors, vehicles or logos.
- [ ] English and Spanish both build and fit.

## Checks

- [ ] `npm run validate && npm test` pass locally, or I am relying on CI.

By opening this pull request I agree my contribution is licensed as described in [CONTRIBUTING.md](../CONTRIBUTING.md#licensing-of-contributions).
