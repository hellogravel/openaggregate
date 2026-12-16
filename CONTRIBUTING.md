# Contributing

Thank you for helping. OpenAggregate is only useful if its numbers can be trusted, so the bar for data is a source someone else can open and check.

## Adding or changing data

1. Add the source to `data/sources.json` if it is not there. Use the official agency URL. A mirror can go in `mirror_url`, but the official document prevails.
2. Edit or add `data/materials/<id>.json`. The file name must equal the `id`.
3. Put every number inside an object with a `citation`: the source id, a `locator` (section, table, page) and the date you `checked` it.
4. Copy values exactly as the source states them. If the source gives a one-sided limit, give only `min` or `max` (or `low` or `high`). Keep the source's scope in `scope`; do not extend a number beyond it.
5. Run `npm run validate && npm test`.
6. Open a pull request. New records stay `draft` until a second person has checked every value against its source; then set `status` to `reviewed`.

## What we do not accept

- Numbers without a source, or sources nobody can open.
- Text or tables copied from ASTM or AASHTO publications, or those publications cited as sources. Cite the state spec that adopts them.
- Brand names, prices, supplier economics or customer details.
- A trade name mapped as an `alias` on the strength of one seller. One seller's sheet shows one seller's usage. Use `ambiguous` or `keep-distinct` until the evidence covers the market.

## Code

Code is MIT. Keep tools dependency-light and Node 20+ ESM. Add a test for each new rule.
