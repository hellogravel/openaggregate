# gallery

Download gallery: every diagram and material texture as SVG and PNG, in English and Spanish. Licensed CC BY 4.0 (see `LICENSE-DATA`). Credit: **OpenAggregate by Hello Gravel (openaggregate.org)**.

- `index.html`: the gallery page, with download buttons and a copy-paste credit line
- `files/`: the pictures (`<id>.<locale>.svg`; PNGs are built by `npm run gallery` and in CI)
- `manifest.json`: every file with its title, size and dimensions
- `SOURCES.md`: the source and check status of every number in the pictures

Built by `packages/diagrams/scripts/build-gallery.ts`. Do not edit the files by hand.
