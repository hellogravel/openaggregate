# @openaggregate/diagrams

Generators for neutral, true-scale SVG diagrams of stone, sand and gravel: material textures built from published gradation bands, build cross-sections (driveway, French drain, paver base, retaining wall, dry well, septic trench, driveway culvert, construction entrance, livestock pad, stone-lined ditch), truck access, volume and load, and scale references (U.S. quarter, dime, 1 in bar). Labels in English and Spanish. MIT licensed. Pictures you make with it are yours; the pictures in `gallery/` are CC BY 4.0.

Part of [OpenAggregate](https://openaggregate.org), the open reference for stone, sand and gravel.

```ts
import { resolveDiagram, renderMaterialPatch } from '@openaggregate/diagrams';

const figure = resolveDiagram('french-drain', 'es'); // { title, caption, panels: [{ svg, ... }] }
const texture = renderMaterialPatch('57', { idPrefix: 'x', rect: { x: 0, y: 0, width: 360, height: 240 }, pxPerInch: 68 });
```

## Theme

Colors are CSS custom properties with literal fallbacks, so an inlined SVG can be recolored from the page:

```css
svg { --oa-accent: #1F9A8A; --oa-ink: #1B1B1A; --oa-paper: #F5F5F3; --oa-vehicle: #D3D7DB; }
```

The accent is for annotations only (dimension brackets, arrows, scale bars). Trucks and equipment use a neutral steel color. Standalone files in `gallery/` have the variables resolved to plain colors so they open in Illustrator, Inkscape, PowerPoint and Google Slides.

## Gallery

```sh
npm run gallery            # from the repo root
```

Writes every diagram and texture to `gallery/files/` as an optimized SVG and a 2x PNG, in English and Spanish, plus `manifest.json` and `index.html`. The credit line "OpenAggregate (openaggregate.org)" is drawn into each picture and written into its RDF metadata with the CC BY 4.0 license. PNGs are not committed; CI builds them and fails if the committed SVGs drift from the generator.

## Sections drawn from one guide

Six cross-sections each follow a single public guide, named in the caption: `dry-well` (New Hampshire DES), `septic-trench` (Iowa Administrative Code 567—69.9), `driveway-culvert` (Stark County Engineer, Ohio), `construction-entrance` (Ohio EPA), `livestock-pad` (Penn State Extension) and `stone-lined-ditch` (Vermont Better Roads Manual). They live in `src/diagrams/guide-sections.ts`, with labels in `src/i18n-guides.ts` and the numbers in `src/specs.ts`. To add one: record the guide and its numbers in `specs.ts`, add labels in both languages, write the drawing, and add a row to `gallery/SOURCES.md`.

## Sources and tests

The build also reads `data/materials/*.json` and draws one picture per material record from its cited band (`src/records.ts`), a size chart of every size number, and one picture per name page. A record with no band gets an illustrative texture with no scale and no size.

Every number has a source in [`gallery/SOURCES.md`](../../gallery/SOURCES.md). `npm test` checks, among other things, that each stone texture, weighted back to mass, falls inside its published percent-passing band at every sieve, and that no picture carries Hello Gravel branding.

Illustrative, not engineering. The state or project spec prevails.
