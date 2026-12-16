# print

Printable objects (Layer 3). Paper objects come first; 3D-printed objects (field sieves, slope jigs, models) wait until printed openings have been checked for accuracy.

## Paper objects

| Object | Page | What it is |
| --- | --- | --- |
| Stone sizing card | [/objects/stone-sizing-card/](https://openaggregate.org/objects/stone-sizing-card/) | Square openings at sieve sizes, 2 in to No. 4, to cut out, with what they mean for each common size |
| True-size stone size chart | [/objects/stone-size-chart/](https://openaggregate.org/objects/stone-size-chart/) | #3 to #9 stone drawn as their band's sieve openings at true size |
| Trench depth and lift gauge | [/objects/depth-gauge/](https://openaggregate.org/objects/depth-gauge/) | Strips that join into 12 in and 30 cm gauges, with published loose-to-compacted ratios |
| Slope card for a level | [/objects/slope-card/](https://openaggregate.org/objects/slope-card/) | True-size block heights for 1/8 and 1/4 in per foot, 1% and 2% on 2, 4 and 6 ft levels |

Each is one page, in English and Spanish, on Letter and A4. The PDFs are not committed: `npm run print` (or the site build) writes them, with SVG previews, from the data in `data/`:

```sh
npm run print            # writes print/dist/<object>.<lang>.<paper>.pdf and .svg
```

The generator is `tools/print/` and has no dependencies: `draw.mjs` writes PDF and SVG from one list of shapes in millimetres, using the PDF standard fonts. `objects.mjs` draws each page. Every number on a page is a sieve opening from `data/sieves.json`, a band read from a material record, a cited value from `data/terms.json`, or arithmetic on those, and each page lists its sources. `test/print.test.mjs` checks that the drawn openings equal the cited ones, that page sizes are right, and that no page's content runs into its footer.

Every page has an 80 mm and a 3 in scale bar. Printers scale pages by a few percent, and "Fit to page" shrinks them more, so the page tells the reader to measure the bars before trusting a size.

Print files are licensed CC BY 4.0 (see `LICENSE-DATA`), credit "OpenAggregate (openaggregate.org)". Each future listing on Printables, MakerWorld or Thingiverse links back to the record it is built from.
