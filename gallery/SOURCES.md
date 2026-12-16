# Sources for the gallery

Every number drawn in a gallery picture is listed here with where it comes from. The rule is the project's: no source, no number. The state or project spec always prevails over a picture.

Status key:

- **Checked**: matched against the official document in the Hello Gravel research notes (read from the official PDF on the date given). Recheck against the publisher before launch.
- **Named, not rechecked**: the source is named in the picture, carried over from the original kit, and still needs a read against the document.
- **Open**: no public source yet. The number should be sourced or removed before launch.

## Stone sizes (textures, stone ladder, stone cards)

| Material | Numbers | Source | Status |
| --- | --- | --- | --- |
| No. 57 | 1 1/2 in 100; 1 in 95-100; 1/2 in 25-60; No. 4 0-10; No. 8 0-5 (percent passing) | Kentucky Transportation Cabinet, Standard Specifications 2026, Section 805, "Gradation - Size No. 57", p. 805-10. Also VDOT Road and Bridge Specifications, Table II-3. | Checked (2026-12-04) |
| No. 4 | 2 in 100; 1 1/2 in 90-100; 1 in 20-55; 3/4 in 0-15; 3/8 in 0-5 | Connecticut DOT Form 819 (with January 2026 supplements), Table M.01.02-2 | Checked (full PDF read) |
| No. 67 | 1 in 100; 3/4 in 90-100; 3/8 in 20-55; No. 4 0-10; No. 8 0-5 | CTDOT Form 819, Table M.01.02-2 | Checked (full PDF read) |
| No. 8 | 1/2 in 100; 3/8 in 85-100; No. 4 10-30; No. 8 0-10; No. 16 0-5 | CTDOT Form 819, Table M.01.02-2 | Checked (full PDF read) |
| Dense-graded base | 1 in 100; 3/4 in 70-100; 3/8 in 50-80; No. 4 30-65; No. 30 10-40; No. 200 4-13 | KYTC Section 805, Dense Graded Aggregate (DGA), p. 805-14 | Checked (2026-12-04) |
| Pea gravel, river rock, crushed concrete, decomposed granite | Size ranges on the cards and swatches | None yet. These are trade products without a state size table. | **Open** |
| Washed sand, topsoil, mulch, subgrade, geotextile, concrete | No numbers drawn | n/a | n/a |

How the textures use these bands: each stone's sieve size is drawn from a curve through the middle of each band (`gradationCurve` and `sampleSieveSizeIn` in `packages/diagrams/src/primitives/materials.ts`). Material finer than about 3 px, or finer than 0.06 in for materials with fines, is shown as the fines matrix rather than as stones. A test renders every material and checks that the drawn stones, weighted back to mass, fall inside the published band at every sieve above that cutoff.

## Scale references

| Number | Source | Status |
| --- | --- | --- |
| U.S. quarter 0.955 in, dime 0.705 in diameter | United States Mint coin specifications | Named, not rechecked |
| 1 in scale bar, 68 and 76 px per inch | Drawing scale, no source needed | n/a |

## Diagrams

| Diagram | Numbers | Source named in the picture | Status |
| --- | --- | --- | --- |
| Driveway build | 2 to 4 in top-off; 4.5 in (firm), 5.5 in, 6.5 in (soft) new build; crown at least 1/2 in per ft | South Dakota LTAP, *Gravel Roads Maintenance and Design Manual*, Appendix A, Table 6 (0 to 5 heavy trucks a day: 4.5, 5.5, 6.5 in by subgrade) | Table 6 depths checked in research notes. The manual is for low-volume roads, not driveways, so the caption should say it is borrowed. The 2 to 4 in top-off depth and the 1/2 in per ft crown are **open**. |
| Driveway stone comparison | #57, dense-graded base and pea gravel sizes | As above | Pea gravel **open** |
| Stone size ladder | Nos. 4, 57, 67, 8 | KYTC 805; CTDOT Table M.01.02-2 | Checked |
| French drain | 4 in perforated pipe, holes down; 1% minimum slope (1/8 in per ft); clean stone about 1/2 to 1 in; about 3 in of stone under the pipe | LSU AgCenter Pub. 3879; University of Georgia; USDA Forest Service | Named, not rechecked |
| Paver base | At least 4 in base (patio), 6 in (driveway); 4 to 6 in lifts; 1 in bedding sand | CMHA (Concrete Masonry and Hardscapes Association) PAV-TEC-002-22 | Named, not rechecked |
| Retaining wall | At least 6 in compacted base in 2 to 3 in lifts; 24 in trench; 12 in drainage stone behind the wall; bury 6 in plus 1 in per ft; engineer over 4 ft | NCMA *Segmental Retaining Walls Best Practices Guide*; Allan Block | Named, not rechecked. Consider citing NCMA alone so no manufacturer is named. |
| Truck access | No numbers | General site-safety cues | n/a |
| Volume and load | 27 cu ft per cu yd; 2,500 lb per cu yd; 5 tons is about 4 cu yd; 108 sq ft at 3 in deep | Ohio DOT C&MS 2023 (online 07/17/2026), Table 410.06-1: gravel Nos. 4 and 57 at 2,500 lb/yd³, limestone at 2,400 lb/yd³. The rest is arithmetic. | Checked (2026-12-04) |

## What changed from the Hello Gravel kit

- Captions no longer cite Hello Gravel pages, its calculator or its delivery policy. The "typical homeowner order" (3 to 6 tons) and the "2 materials = 2 trucks" policy were Hello Gravel's own numbers and are gone.
- The volume picture used about 1.4 tons per cubic yard with no public source. It now uses the Ohio DOT conversion weight, 2,500 lb per cubic yard, so 5 tons shows about 4 cubic yards instead of 3.6.
- The pickup panel no longer says one cubic yard is one heaped pickup load. About 2,500 lb is over the payload of many half-ton pickups, so the picture now says to check the payload label.
- Stone sizes were cited to "KY/OH DOT AASHTO M 43". Ohio's 2023 book does not print its size table, so Ohio is no longer cited for sizes, and AASHTO is not named in titles.
