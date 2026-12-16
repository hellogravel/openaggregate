# Sources for the gallery

Every number drawn in a gallery picture is listed here with where it comes from. The rule is the project's: no source, no number. The state or project spec always prevails over a picture.

Status key:

- **Checked**: read against the publisher's own document on 2026-12-16 (KYTC, EPA-hosted manual, LSU, UGA, CMHA and NCMA read through Firecrawl; CTDOT from the full PDF in the Hello Gravel research notes).
- **Checked, one guide**: the picture follows a single public guide, read on 2026-12-16 and named in its caption. Other states and counties publish other numbers; the picture shows that guide's, not a national rule.
- **Borrowed band**: a trade product with no state size table. The texture is drawn with the named state band and no size is claimed for it in any label.

## Stone sizes (textures, stone ladder, stone cards)

| Material | Numbers | Source | Status |
| --- | --- | --- | --- |
| No. 57 | 1 1/2 in 100; 1 in 95-100; 1/2 in 25-60; No. 4 0-10; No. 8 0-5 (percent passing) | Kentucky Transportation Cabinet, Standard Specifications 2026, Division 800, Sizes of Coarse Aggregates table, p. 805-16 (same band as the "Gradation - Size No. 57" acceptance table in Section 805) | Checked |
| No. 4 | 2 in 100; 1 1/2 in 90-100; 1 in 20-55; 3/4 in 0-15; 3/8 in 0-5 | Connecticut DOT Form 819 (with January 2026 supplements), Table M.01.02-2. Same band in KYTC p. 805-16. | Checked |
| No. 67 | 1 in 100; 3/4 in 90-100; 3/8 in 20-55; No. 4 0-10; No. 8 0-5 | CTDOT Form 819, Table M.01.02-2. Same band in KYTC p. 805-16. | Checked |
| No. 8 | 1/2 in 100; 3/8 in 85-100; No. 4 10-30; No. 8 0-10; No. 16 0-5 | CTDOT Form 819, Table M.01.02-2. Same band in KYTC p. 805-16. | Checked |
| Dense-graded base | 1 in 100; 3/4 in 70-100; 3/8 in 50-80; No. 4 30-65; No. 30 10-40; No. 200 4-13 | KYTC 2026, Sizes of Coarse Aggregates table, row Dense Graded Aggregate, p. 805-16. This matches the locator in data/materials/dense-graded-base.json. | Checked |
| Pea gravel | No size labels | Drawn with the No. 8 band above, rounded | Borrowed band |
| River rock | No size labels | Drawn with the No. 4 band above, rounded | Borrowed band |
| Crushed concrete | No size labels | Drawn with the dense-graded base band above | Borrowed band |
| Decomposed granite | No size labels | Drawn with KYTC Size No. 10 (3/8 in 100; No. 4 85-100; No. 100 10-30), p. 805-16 | Borrowed band |
| Washed sand, topsoil, mulch, subgrade, geotextile, concrete | No numbers drawn | n/a | n/a |

Stone ladder and card ranges such as "#8 · 3/16 in to 3/8 in" restate where most of each band falls.

How the textures use these bands: each stone's sieve size is drawn from a curve through the middle of each band (`gradationCurve` and `sampleSieveSizeIn` in `packages/diagrams/src/primitives/materials.ts`). Material finer than about 3 px, or finer than 0.06 in for materials with fines, is shown as the fines matrix rather than as stones. Stones are drawn with count proportional to mass / d², so each size's share of the drawn plan area matches its share of the mass (a cut surface shows each size by volume). A test renders every material, borrowed bands included, weights each stone by the area it is actually drawn with, and checks that the result falls within 1 point of the band at every sieve above that cutoff.

## Pictures drawn from material records (`material-*`, `name-*`, `size-chart`)

These pictures carry no numbers of their own. Each one is drawn from a band in `data/materials/<id>.json`, and the picture names that band and its locator under the patch.

| What | Numbers | Source | Status |
| --- | --- | --- | --- |
| Percent passing at each sieve | The band named in the picture | The record's own citation (agency, table, row), printed in the picture's caption | As the record states (`read_from`, `checked`) |
| Opening of numbered sieves | No. 4 4.75 mm; No. 8 2.36 mm; No. 10 2.0 mm; No. 16 1.18 mm; No. 30 600 µm; No. 40 425 µm; No. 50 300 µm; No. 60 250 µm; No. 100 150 µm; No. 200 75 µm | FHWA, Standard Specifications for Construction of Roads and Bridges on Federal Highway Projects (FP-14), sieve size columns of Tables 702-4, 703-2, 703-3 and 703-8, which print each sieve in both units. Recorded in `data/sieves.json`. | Checked 2026-12-16 |
| Opening of inch sieves | The sieve's own name (a 3/4 in sieve has a 3/4 in opening) | n/a | n/a |
| Records with no band, or a band with one sieve row | No numbers, no scale bar, no coin | Labeled "Illustrative texture. Not to scale." | n/a |

Which band a record is drawn with is a fixed rule (`pickBand` in `packages/diagrams/src/records.ts`): Virginia 21A for road base, as on its page; otherwise a band under the material's own designation, taking Kentucky, Virginia, Florida, South Carolina, then Hawaii; otherwise the first band in the record. The scale follows the band's top size: life size up to 2 in, half size up to 4 in, quarter size above that, and four times life size for sands, with the bar relabeled to match. A band that is mostly finer than the smallest grain that can be drawn (mineral filler) is shown as powder with no scale. A band's one-sided entries ("Min. 100", "Max. 5") are treated as open on the other side. The same area-weighted test runs on every record band, within 2 points.

Pea gravel, river rock, decomposed granite and crushed concrete have no band on file; their pages keep the borrowed-band textures above.

## Scale references

| Number | Source | Status |
| --- | --- | --- |
| U.S. quarter 0.955 in, dime 0.705 in diameter | United States Mint coin specifications | Named, not rechecked |
| 1 in scale bar, 68 and 76 px per inch | Drawing scale, no source needed | n/a |

## Diagrams

| Diagram | Numbers | Source | Status |
| --- | --- | --- | --- |
| Driveway build | New build at least 4.5 in (firm), 5.5 in (medium), 6.5 in (soft subgrade); crown at least 1/2 in per ft (about 4%). The top-off panel shows no depth. | *Gravel Roads: Maintenance and Design Manual* (South Dakota LTAP for FHWA), Appendix A Table 6 (0 to 5 heavy trucks a day) and the crown section. [EPA copy](https://www.epa.gov/sites/default/files/2015-10/documents/2003_07_24_nps_gravelroads_gravelroads.pdf). The caption says the manual is for low-volume roads. | Checked |
| Driveway stone comparison | #57 and dense-graded base bands; pea gravel drawn with the No. 8 band | As above | Checked / borrowed band |
| Stone size ladder | Nos. 4, 57, 67, 8 | KYTC p. 805-16; CTDOT Table M.01.02-2 | Checked |
| French drain | 4 in perforated pipe, holes down, 3 in above the trench bottom; washed stone about 1 in; trench 12 to 18 in wide; at least 1% slope (1/8 in per ft) | [LSU AgCenter Pub. 3879](https://www.lsuagcenter.com/articles/page1684941508413) (trench, pipe size, stone size); [UGA Green Stormwater Infrastructure demo site, Stop 2](https://urbanstorm.org/stop-2-french-drain/) (holes down, 3 in under pipe, 1% slope) | Checked |
| Paver base | At least 4 in base for patios and walks, 6 in for residential driveways on well-drained soil; 4 to 6 in lifts; 1 in bedding sand | [CMHA Tech Note PAV-TEC-002](https://www.cmha.org/resource/pav-tec-002/) | Checked |
| Retaining wall | Leveling pad at least 6 in thick and 12 in wider than the block; bury at least 6 in; at least 12 in of gravel fill behind the blocks; 4 in drain pipe | NCMA TR308 *Segmental Retaining Walls Best Practices Guide* (2017): Section 5.2, Figure 1.3-1, Figure 1, Figure 4 | Checked |
| Dry well | Typical well 3 ft × 3 ft × 3 ft; washed stone 1/2 to 1 1/2 in; non-woven fabric on the sides and folded over the stone; 6 in of planting soil on a buried well; soil must drain at least 1/2 in an hour | New Hampshire Department of Environmental Services, Soak Up the Rain NH, [Dry Well](https://www.soaknh.des.nh.gov/sites/g/files/ehbemt741/files/documents/dry-well.pdf): Sizing and Design steps 2, 5 and 6; Installation steps 5 to 11 | Checked, one guide |
| Septic absorption trench | Trench 24 to 36 in wide, no deeper than 36 in (18 to 24 in recommended); at least 6 in of washed gravel under the pipe and enough to cover it; gravel 3/4 to 2 1/2 in; pipe at least 4 in; a barrier over the gravel; at least 6 in of soil on top; at least 36 in to groundwater or rock | [Iowa Administrative Code 567—69.9](https://www.legis.iowa.gov/docs/iac/rule/567.69.9.pdf), subrules 69.9(1)"a", 69.9(3)"a" and 69.9(4)"a" to "e". The rule text has no drawing. The rule names test methods for crushed rock; the picture leaves them out. | Checked, one guide |
| Driveway culvert | Pipe at least 12 in across and 30 ft long; at least 6 in of bedding and 12 in of cover, both #57 crushed limestone or #304 limestone; 6 in of cover for concrete or metal pipe when the engineer allows | Stark County Engineer (Ohio), [Driveway / Culvert / Ditch Enclosure Permit](https://www.rpc.starkcountyohio.gov/Engineer/Resources/Fees%20and%20Forms/SCE_Drive-Culvert-Ditch%20Enclosure%20Permit.pdf), Standard Specifications item 5 and the Driveway Culvert Bedding Detail, revised January 8, 2026 | Checked, one guide |
| Construction entrance | ODOT No. 2 stone, 1 1/2 to 2 1/2 in; at least 6 in thick, 10 in for heavy use; geotextile over the whole subgrade; at least 70 ft long (30 ft on a residence lot under 1 acre); at least 12 ft wide | Ohio EPA, *Rainwater and Land Development*, [Chapter 5.2 Construction Entrance Stabilization](https://dam.assets.ohio.gov/image/upload/epa.ohio.gov/Portals/35/storm/technical_assistance/5.2_Constrution_Entr__Stab.pdf) (May 2025), practice specification: Materials 1 and 2, Installation 1 to 4. The stone size is quoted from the chapter, not from the ODOT table it points to. | Checked, one guide |
| Livestock heavy-use pad | Non-woven geotextile; 6 to 8 in of coarse crushed stone, 8 in where equipment drives; at least 2 in of fine crushed stone, crowned; pad 12 ft past the feeder. Second reading in the caption: 4 to 6 in of No. 4 stone under 2 to 3 in of fine cover | Penn State Extension, [Heavy Use Area Pads for Cattle](https://extension.psu.edu/heavy-use-area-pads-for-cattle), sections Layout, Geotextile Fabrics, Coarsely Crushed Stone Layer and Finely Crushed Stone Layer. University of Kentucky Cooperative Extension [AEN-79](https://www.kcare.k-state.edu/training_events/training_resources/Using%20Geotextiles%20For%20Feeding%20and%20Traffic%20Surfaces%20-%20aen79.pdf) (read from the copy hosted by Kansas State), *Using Geotextiles for Feeding and Traffic Surfaces* (1997), Figure 1. | Checked, one guide |
| Stone-lined ditch | Grass under 5% ditch slope, stone where needed from 5% to 8%, stone at 8% and steeper; 12 in minus stone fill (pieces 1 to 12 in, at least half 4 in or larger); stone below the shoulder; ditch bottom at least 2 ft below the shoulder | Vermont Agency of Transportation, [Vermont Better Roads Manual](https://vtrans.vermont.gov/sites/aot/files/Better%20Roads%20Manual%20Final%202024.pdf) (2024), the recommended practices list and the stone lined ditch section with Figure 13 | Checked, one guide |
| Truck access | No numbers | General site-safety cues | n/a |
| Volume and load | 27 cu ft per cu yd; 2,500 lb per cu yd; 5 tons is about 4 cu yd; 108 sq ft at 3 in deep | Ohio DOT C&MS 2023 (online 07/17/2026), Table 410.06-1: gravel Nos. 4 and 57 at 2,500 lb/yd³, limestone at 2,400 lb/yd³. The rest is arithmetic. | Checked (2026-12-04) |

## Pictures still looking for a public source

- Fence and deck post holes (gravel under the post): no extension or agency guide with a depth was found on 2026-12-16, so there is no picture yet.
- Shed and hot tub pads, rain gardens and slope armor are not drawn yet.

## What changed from the Hello Gravel kit

- Captions no longer cite Hello Gravel pages, its calculator or its delivery policy. The "typical homeowner order" (3 to 6 tons) and the "2 materials = 2 trucks" policy were Hello Gravel's own numbers and are gone.
- The volume picture used about 1.4 tons per cubic yard with no public source. It now uses the Ohio DOT conversion weight, 2,500 lb per cubic yard, so 5 tons shows about 4 cubic yards instead of 3.6.
- The pickup panel no longer says one cubic yard is one heaped pickup load. About 2,500 lb is over the payload of many half-ton pickups, so the picture now says to check the payload label.
- Stone sizes were cited to "KY/OH DOT AASHTO M 43". Ohio's 2023 book does not print its size table, so Ohio is no longer cited for sizes, and AASHTO is not named in titles.
- Removed numbers with no public source: the 2 to 4 in driveway top-off, the 2 in top-layer split, the mulch depth, the retaining wall's 2 to 3 in lifts, "bury 1 in per ft" and "engineer over 4 ft", and the size ranges for pea gravel, river rock, crushed concrete and decomposed granite.
- The retaining wall no longer cites a block manufacturer; it cites NCMA alone. No caption names an ASTM or AASHTO standard.
