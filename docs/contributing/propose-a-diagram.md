---
description: How a diagram goes from a request to a generated, sourced, neutral picture in the gallery.
---

# Propose a diagram

Pictures in OpenAggregate are generated from code, so every size, depth and label comes from a record or a cited source, and every picture can be rebuilt in English and Spanish.

## 1. Request it

File the [diagram form](https://github.com/hellogravel/openaggregate/issues/new?template=diagram.yml). Say:

- What the picture should explain and who it is for, for example "a homeowner deciding whether to put fabric under driveway stone".
- The layers, parts or sizes it shows.
- A public source for each dimension or rule it depends on. If you do not have one, say so; the issue gets the `needs source` label.

A maintainer checks that it fits the [roadmap](../project/roadmap.md) and that it explains rather than designs. Diagrams of walls, culverts and other structures show a typical section and point to an engineer above a stated height or size.

## 2. Build it

Diagrams live in `packages/diagrams` (the `@openaggregate/diagrams` package). Each diagram is one module that takes options and returns an SVG string.

- Read dimensions from the material records or from a cited spec in the diagram's source list. Do not hard-code a number without a citation.
- Use the neutral theme tokens (`--oa-*` CSS variables). No company colors, vehicles or logos.
- Put every visible word in the translation table so the Spanish build works.
- Add the diagram's sources to `gallery/SOURCES.md`.
- Add a test. Material textures must pass the gradation band check.
- Keep files light. Aim for under 80 KB per SVG.

Build the gallery and look at your diagram in both languages:

```sh
npm run gallery
```

## 3. Review

The reviewer checks each dimension against its source as in the [review checklist](review-checklist.md), checks the picture reads correctly at phone size, and checks the Spanish labels with a Spanish reader where possible.

## The credit line

Every exported SVG carries "OpenAggregate by Hello Gravel (openaggregate.org)" and the CC BY 4.0 license in its metadata. Do not remove it from the generator.
