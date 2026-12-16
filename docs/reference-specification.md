---
description: Working draft of the OpenAggregate Reference Specification. Not released and not citable.
---

# OpenAggregate Reference Specification

**Version 0.3, working draft, 2026-12-16.** Public working draft for comment. Not released. **Not citable:** do not cite this draft or the crosswalk data in any bid, report or agency document until version 1.0 and a pinned dataset release exist. New York and New Mexico rows are unverified, and most other state rows have not yet been re-read in the official documents.

**Changes from 0.2:** the foreword now says states use similar-function bases with different gradings and requirements, not "the same" base; publishing data, pictures and printable objects is stated as an aim, not a fact; the `match` labels are replaced with labels that record only how each agency designates a material (6.3), with a rule that no label implies equivalence, substitution or compliance; the crosswalk wide CSV is regenerated from the source rows and marked non-authoritative. Repository status statements were updated after PRs #1 to #3 merged, and Annex A now separates field presence from the proposed `match` values. ASTM and AASHTO may now be cited by reference as related standards, never as the source of a number (P2, 11.2). Citation rules now require a reviewed value in a fixed release (12.4, 19); bid wording no longer speaks of "equivalents"; related-standard examples are limited to links the agency document states; the credit line is now "OpenAggregate (openaggregate.org)", with Hello Gravel named as publisher in metadata (decision 0007).

**Changes from 0.1:** renamed from "Standard" to "Reference Specification"; dated releases and pinned references adopted; review rule changed so a record is `reviewed` once every value has been re-read in the official document; Hello Gravel catalog names allowed as trade-name evidence; no consensus-body track for now. Virginia, Delaware, California and Minnesota bands re-read in the official PDFs. All decisions by the maintainer on 2026-12-16 (Annex E).

> **Status of this document.** This is a first draft for review by the maintainer. It formalizes what the project has already built: the record schema, validator, 50-state base crosswalk, diagram gallery and contributor and governance docs, all merged to `main` of the public repository (PRs #1 to #3, merged 2026-12-16; repo status checked at commit d583110). Requirements are tagged with how far the repository meets them today. Open questions are marked **[Q#]** and collected in Annex E, with the decisions already made. Sources for statements about law, licensing and process are marked **[S#]** and listed in Annex D.
>
> OpenAggregate is **not** a voluntary consensus standard in the sense of OMB Circular A-119 [S1], and does not claim to be. It is an open reference specification that points to the public specifications that govern. The project is not pursuing consensus-body status at this time (section 20).

---

## Contents

1. Scope
2. References
3. Terms and definitions
4. Principles
5. Identifiers
6. Names: the three-tier crosswalk
7. Gradation
8. Shape and drainage
9. Properties
10. Related non-aggregate layers
11. Sources and citations
12. Record status and review
13. Notice and limits of use
14. Pictures
15. Distribution formats
16. Versions and releases
17. Conformance
18. Licensing and attribution
19. How to cite OpenAggregate
20. Governance and the path to consensus

Annex A (normative): Conformance checklist and enforcement status
Annex B (informative): Example record
Annex C (informative): Relationship to other standards
Annex D (informative): Sources for this document
Annex E (informative): Open questions and decisions
Annex F (informative): Known data gaps at this draft

---

## Foreword

OpenAggregate aims to be the open reference for stone, sand and gravel: what each material is, what it is called in each place, and how it gets used. It is planned to be published as data, as pictures and as printable objects. As of 2026-12-16 (commit d583110), the public repository on `main` holds the record schema, validator and exporter; one material record, `dense-graded-base`, with 64 state spec rows, all at status `draft`; a 50-file diagram gallery in English and Spanish; and contributor and governance docs. That content is publicly visible but not released: there are no tags, releases or DOIs, the website is not merged, and this specification is a working draft. Nothing here is yet a pinned dataset or citable. The pull request that adds this draft also adds the official re-reads, the revised match labels, the `related_standards` and `review` fields and decision notes 0004 to 0006; until it merges and those decisions are accepted, they are proposals. Hello Gravel maintains and publishes it. The credit line is **OpenAggregate (openaggregate.org)** (decided 2026-12-16, decision 0007).

Nearly every state specifies a dense-graded aggregate base for a similar function, but under its own name, with its own grading, quality limits and acceptance rules. The public specifications that define each name are scattered across fifty specification books, and products with similar names or roles are not necessarily interchangeable. This specification sets out how OpenAggregate records those names and their gradations so that anyone can check every number against the public document it came from, reuse it with credit, and cite a fixed version of it.

This specification defines a data model and a set of publishing rules. It does not define materials, test methods or acceptance criteria. Those belong to the agencies and standards bodies that write them.

## 1 Scope

1.1 This specification specifies:

- how a material record is identified, and how identifiers stay stable;
- how names are recorded in three tiers (spec, trade and consumer) and how each name maps to a material;
- how gradation, particle shape, drainage and physical properties are recorded, each with its source;
- which sources may be cited and how a citation locates a value;
- how records are reviewed, versioned, released, licensed and cited;
- what a dataset, export, picture, tool or reuse must do to say it conforms.

1.2 It applies to natural and manufactured aggregates (crushed stone, gravel, sand, base, recycled aggregate, riprap) and, in later versions, to related layers that are not aggregate (soil texture classes, geosynthetics, bedding and polymeric sand, mulch, topsoil). See section 10.

1.3 It does **not**:

- determine that products from different jurisdictions are equivalent or substitutable, or that any product complies with any specification;

- replace, restate or summarize any state, federal or standards-body specification;
- define test methods, sampling, acceptance or payment;
- give engineering design values or certify any product, producer or supplier;
- record prices, availability, supplier names or product links.

1.4 Where a state DOT or other public agency publishes a specification, that specification prevails over any OpenAggregate record, picture or export.

## 2 References

### 2.1 Normative references

These are free to read. They are needed to apply this specification.

| Ref | Document | Used for |
| --- | --- | --- |
| N1 | JSON Schema, draft 2020-12 | Record and source schemas (`schema/`) |
| N2 | BCP 14 (RFC 2119 and RFC 8174) | Meaning of MUST, SHOULD, MAY |
| N3 | ISO 3166-1 alpha-2 and ISO 3166-2 subdivision codes | Jurisdiction codes such as `US-VA` [Q14] |
| N4 | Creative Commons Attribution 4.0 International, legal code | Data, artwork, print and docs license |
| N5 | MIT License | Code license |
| N6 | Semantic Versioning 2.0.0 | Version numbers of this specification and its schema |
| N7 | Citation File Format 1.2.0 | `CITATION.cff` |

### 2.2 Informative references

The public specifications that records cite are listed in the source registry (`data/sources.json`) and summarized in Annex C. Paid standards-body publications are named in Annex C for orientation only. They are not normative references and are never cited as sources (rule P2).

## 3 Terms and definitions

**3.1 material record.** One JSON document describing one material concept, such as dense-graded base or No. 57 stone, at `data/materials/<id>.json`.

**3.2 material concept.** A family of products that serve a similar function and have a broadly similar gradation shape. A record is a concept, not a product. Each jurisdiction's version is a spec name within it, with its own grading and requirements. Membership in a concept does not mean two members are equivalent or interchangeable.

**3.3 spec name.** A designation exactly as a public specification prints it, such as "Size No. 21A" in the VDOT Road and Bridge Specifications.

**3.4 trade name.** A name that sellers use in a market, such as names that yards print on a price board. Recorded as usage, not as a product.

**3.5 consumer name.** The plain-language name a reader would search for, such as "road base". Needs no source.

**3.6 band.** The percent passing limits for one spec name, sieve by sieve.

**3.7 source.** A document in the source registry. **Citation.** A pointer from a value to a source, with a locator and a checked date.

**3.8 governing specification.** The specification and edition that a contract, permit or agency names for a project. Always prevails.

**3.9 dataset release.** A tagged, immutable snapshot of all records, sources and exports.

**3.10 conforming.** Meeting every MUST in the relevant conformance class in section 17.

The keywords MUST, MUST NOT, SHOULD, SHOULD NOT and MAY are used as defined in BCP 14 (N2), only when in capitals.

## 4 Principles

These are the project's rules. Every later section applies them.

| Id | Principle |
| --- | --- |
| P1 | **No source, no number.** Every number in a record sits inside a cited object. |
| P2 | **Values from free public documents; standards bodies cited by reference.** Every number is cited to a document anyone can open for free, led by state DOT specifications, so anyone can check it. ASTM, AASHTO and other standards-body publications MAY be cited as related standards, by designation, title and edition, for example where a state spec adopts or references them. Their tables and text are not copied, and they are not used as the source of a number. |
| P3 | **The published spec prevails.** Every record and export says so. |
| P4 | **Illustrative, not engineering.** Records and pictures explain. They do not design. |
| P5 | **Copy, do not interpret.** Values are transcribed as printed. Conversions are declared. Disagreements between sources are kept side by side, not averaged. |
| P6 | **Pictures are tested.** A generated picture of a material is checked automatically against the band it draws from. |
| P7 | **Neutral.** No company palette, vehicles, prices or supplier names in data or default artwork. |
| P8 | **Open and credited.** CC BY 4.0 for data and art, MIT for code, with the credit line embedded in every file. |
| P9 | **No endorsement implied.** No ASTM, AASHTO or agency name in product or display names. Credit is not endorsement. |

## 5 Identifiers

5.1 **Material id.** Lowercase ASCII words joined by single hyphens, at most 64 characters, matching `^[a-z0-9]+(-[a-z0-9]+)*$`. Examples: `dense-graded-base`, `crushed-stone-no-57`. The file name MUST be `<id>.json`. *[enforced]*

5.2 **Permanence.** Once a record has appeared in a dataset release, its id MUST NOT be renamed, reused or deleted. To retire it, set `status: "deprecated"` and `replaced_by`. *[schema + warning; release check proposed]*

5.3 **Spec key.** Each spec name carries a `key` unique within its record, formed as `<country>-<subdivision>-<designation>` in lowercase, for example `us-va-21a`. Bands point at it. Spec keys are also permanent once released. *[uniqueness enforced; format documented]*

5.4 **Source id.** `src-` plus agency and short title, for example `src-vdot-road-bridge-2020`. Never reused. A new edition gets a new source id. *[pattern enforced]*

5.5 **Sieve id.** From `data/sieves.json`: `in-<inches>` with fractions joined by hyphens (`in-3-8` is 3/8 in), `no-<number>` for numbered sieves, `mm-<size>` for metric. *[enforced]*

5.6 **Qualified reference [adopted 2026-12-16].** To point at one value in one release, a reference SHOULD take the form:

```
openaggregate:<material-id>[#<spec-key>][@<release>]
```

For example `openaggregate:dense-graded-base#us-va-21a@2027.1`. Without `@<release>` the reference means "latest", which is not suitable for contracts or citations (section 19).

5.7 **Web addresses.** Each record SHOULD resolve at `https://openaggregate.org/materials/<id>/`, and each release at a versioned address that does not change once published. URL patterns follow the site plan, which is pending approval [Q15].

## 6 Names: the three-tier crosswalk

6.1 Every record MUST have at least one consumer name. Spec and trade names are optional but are the point of the crosswalk. *[enforced]*

6.2 **Consumer names** carry `name`, `lang` (`en` or `es`) and optionally `primary`. They need no citation. They MUST NOT contain ASTM or AASHTO. *[enforced]*

6.3 **Spec names** MUST carry `key`, `jurisdiction`, `agency`, `designation`, `match` and `citation`. *[enforced]*

- `designation` MUST be the name exactly as the specification prints it ("Size No. 21A", not "21A gravel"; "CA 6", not "CA6").
- `match` records only how the agency designates the material, as the cited specification states it:
  - `designated-base`: the specification designates it for an aggregate base course;
  - `designated-other-layer`: the specification designates it for subbase, or for base and subbase in one table, and it is included because it fills a similar layer;
  - `restricted-use`: the specification limits it, for example barring it from structural layers;
  - `partial-overlap`: no single designation fits the concept; the row overlaps it in some uses only.
- **No `match` label means that two products are the same, equivalent, interchangeable or substitutable, or that any product complies with any specification.** Gradings, quality limits and acceptance rules differ between rows with the same label. Only the governing specification determines compliance, and it controls. Sites and exports MUST show this statement wherever spec names from different jurisdictions appear together. *[decided 2026-12-16; replaces `exact`, `close` and `partial`; schema change needed]*
- `role` (on `main`, merged #1) says what the spec uses it for: `base`, `base-alternate`, `subbase-used-as-base`, `base-or-subbase` or `non-structural`. A product that the agency bars from structural use, such as Maryland CR-6 per base-crosswalk research, MUST be marked `non-structural`.

6.4 **Trade names** MUST carry `name`, `jurisdictions`, `route` and at least one `evidence` citation. *[enforced]*

- `route` is `alias` (the cited evidence shows sellers in that market use the name for this record's material; it is not a claim that the product meets any spec), `keep-distinct` (related but different; ask the seller) or `ambiguous` (different sellers mean different things).
- A seller's product sheet establishes that seller's usage only. A trade name SHOULD NOT be routed `alias` market-wide on one seller's evidence.
- A trade name MUST NOT name a company, a trademark, ASTM or AASHTO.

6.5 **The same name in different places is different data.** "Class 5" in Minnesota, North Dakota and Colorado are three spec names with three bands, per the base-crosswalk research. The site and exports MUST NOT merge them.

6.6 **Names that are common but wrong.** A name that people use but that no specification prints (for example "2A modified" for PennDOT No. 2A, per the regional-names check) MAY be recorded as a trade name with evidence, and MUST NOT be recorded as a spec name.

6.7 **Hello Gravel catalog data [decided 2026-12-16].** Names in the Hello Gravel catalog may be used as trade-name evidence, by market. Cite them through a page anyone can open, such as Hello Gravel's public product pages, registered as a `seller-sheet` source, so a stranger can check them. Under P7 records still carry no prices, availability or supplier names; the catalog shows usage, not endorsement [Q9a].

## 7 Gradation

7.1 One band per spec name. Each band MUST carry `spec` (a spec key in the same record), `basis`, `system`, `citation` and at least one sieve row. *[enforced]*

7.2 Values are percent passing by mass. Sieves MUST be listed coarsest first, each sieve once. *[enforced]*

7.3 Each row gives `min`, `max` or both. A one-sided limit gives only the side the spec prints. Equal values record a single stated value. `min` MUST NOT exceed `max`. *[enforced]*

7.4 A finer sieve's minimum MUST NOT exceed the coarser sieve's maximum above it. *[enforced]*

7.5 `basis` MUST say what kind of limit the band is:

- `design-range`: the band a job-mix formula must fall inside (for example VDOT Table II-9, with delivered lots judged by the tolerances in Table II-10);
- `acceptance`: limits a delivered sample must meet;
- `typical`: a reported example, not a requirement.

7.6 `derivation` (on `main`, merged #1) MUST be given when the spec does not print percent passing directly: `from-percent-retained` (Kansas, Texas) or `from-target-and-tolerance` (Illinois, Nebraska), per the base-crosswalk research. The printed values MUST be repeated in the spec name's note so a reviewer can check the conversion.

7.7 `system` is `US` now. Metric bands (`EN-12620` and others) come later [Q13]. A metric band MUST NOT be produced by converting a US band; it needs its own source.

7.8 Sieve opening sizes are not yet in `data/sieves.json`. They MUST be added with a cited public source before any picture or tool uses them (P1). Six sieve ids needed by the 50-state data are pending: `in-1-3-4`, `in-1-1-4`, `in-7-8`, `in-5-8`, `in-1-4`, `no-60`.

7.9 Quality limits (liquid limit, plasticity index, abrasion loss, fractured faces) are in notes only today. A later version SHOULD model them as cited quantities [Q12].

## 8 Shape and drainage

8.1 `shape.class` is one of `angular`, `subangular`, `subrounded`, `rounded`, `mixed`, with a citation and a note on what it means for interlock and drainage.

8.2 `drainage.class` is one of `free-draining`, `moderate`, `poor`, with a citation.

8.3 A class given by a spec (for example "crushed") is `specified`. A class inferred from a gradation SHOULD say so in the note and cite the band it was inferred from [Q11].

## 9 Properties

9.1 `properties` maps a snake_case name to a list of quantities. Each quantity MUST carry `unit`, `scope`, `citation` and `low`, `high` or both. *[enforced]*

9.2 `kind` is `measured`, `specified`, `rule-of-thumb` or `derived`. A `rule-of-thumb` value MUST say so wherever it is shown.

9.3 `scope` MUST state the conditions the source attaches. A density measured for one quarry's limestone is not a density for all crushed stone.

9.4 Values from different sources coexist. Sites and tools MUST show each with its source and MUST NOT average them.

9.5 Values that are pure arithmetic on stored values (coverage at a depth, tons to cubic yards at a stored density) are derived on display and not stored.

9.6 **Brainstormed values not yet sourced.** Angle of repose by material, loose-to-compacted depth ratios, pickup payload by class and the 45 degree load-spread rule are listed in the project brief as unverified. None may enter a record until sourced. The 45 degree rule, if shown, MUST be labeled a simplification [Q11].

## 10 Related non-aggregate layers

10.1 The schema already lists `soil`, `mulch` and `geosynthetic` categories. Their fields (soil texture class, geotextile woven or non-woven, geogrid, geocell, bedding and polymeric sand, topsoil) are not modeled yet.

10.2 These layers MUST follow P1 to P9. Geosynthetic records MUST NOT name manufacturers or products.

10.3 How much mulch and soil belongs here versus a sibling reference is open [Q16].

## 11 Sources and citations

11.1 **Accepted sources**, best first:

1. a state DOT standard specification book, current edition, from the agency's own site;
2. a state DOT supplemental specification, special provision or materials manual that changes the book;
3. other public agency documents: county and city road standards, USDA NRCS practice standards, extension and LTAP publications, FHWA Federal Lands, FAA and DoD guide specifications, US Army Corps of Engineers manuals;
4. free peer-reviewed or university research;
5. seller product sheets, for trade-name evidence only.

11.2 **Related standards (cited by reference only).** ASTM, AASHTO and other standards-body publications MAY be cited in a record's `related_standards` list with designation, title, edition, publisher and the relationship. A relationship MAY be recorded only when the cited agency document states it, and the entry MUST cite that agency document with a locator. Example, supported by the official VDOT PDF read 2026-12-16: VDOT Road and Bridge Specifications (2020), Sec. 208.03(g) (printed p. 156) requires flat and elongated particles to be determined by ASTM D4791, and Sec. 208.03(c) and (d) name AASHTO T 103 or T 104 for soundness and AASHTO T 96 for abrasion loss. A relationship that OpenAggregate infers, such as "this size table follows ASTM D448", MUST NOT be recorded unless an agency document says so. These entries carry no numbers, and no value may rest on them [proposed schema field; decided 2026-12-16].

11.3 **Refused as sources of values**: ASTM and AASHTO publications and other paid standards (they may be cited only as in 11.2); paywalled documents; private emails and conversations; internal company files and research notes, which MAY be used as a finding aid but MUST NOT be cited or copied; AI answers; blogs and forums except as a lead.

11.4 **Source registry entry** MUST carry `id`, `title`, `publisher`, `type`, `edition`, official `url` (https) and `accessed`. `mirror_url` records an unofficial copy used to read it; the official document prevails. *[enforced]*

11.5 **Citation** MUST carry `source`, `locator` and `checked`. *[enforced]*

- `locator` MUST let a reviewer find the value within a minute: section, table, row and page. For a long PDF give the PDF page as well as the printed page.
- `checked` is the date someone last read the value in the source. It MUST NOT be in the future. *[enforced]*
- `read_from` (on `main`, merged #1) says how it was read: `official-document`, `older-edition`, `agency-web-page`, `unofficial-copy` or `search-excerpt`. A record MUST NOT become `reviewed` while any citation is read from anything other than `official-document` [proposed rule].

11.6 **Editions.** The source's `edition` MUST be the one the document names. Where a newer edition, supplement or special provision may change the value, the source note SHOULD say so. A contract's named edition governs a project, not the edition OpenAggregate cites.

11.7 **Copying.** Contributors copy designations and numeric limits, which are facts. They SHOULD NOT copy a specification's prose, table layout or notes beyond short quotations needed to identify a value. Whether this holds for every state is part of the legal read [Q1, Q2].

## 12 Record status and review

12.1 `status` is `draft`, `reviewed` or `deprecated`. *[enforced]*

12.2 New and changed records are `draft`. A record becomes `reviewed` when every cited value has been re-read in the official document named by its source (`read_from: official-document`) and found to match, on or after the source's `accessed` date. The re-read is recorded per record in a `review` block: date, what was re-read (source ids and editions) and who or what did the re-read. *[decided 2026-12-16; schema change needed]*

12.3 This replaces the earlier rule that a second person must check each value (decision 0003, on `main`, merged #3). Decision 0003 needs a superseding note before the repo rule changes [Q19].

12.4 **What is citable.** An OpenAggregate citation MUST point to a value that is (a) in a fixed, released dataset (a tagged release with a version DOI, 16.3), and (b) in a record or row whose status in that release is `reviewed` under 12.2. Being cited does not make a record reviewed. A `draft` value, any value outside a release, and this working draft are not citable as OpenAggregate references. No release exists yet, so nothing in OpenAggregate is citable this way today; at this draft the New York and New Mexico rows are unverified and most other rows have not been re-read.

12.4a Anyone MAY cite a governing specification directly, without OpenAggregate. That is always the stronger citation.

12.5 Sites, exports and tools MUST show status next to every value they display or return.

12.6 Outside review by a materials engineer, quarry QC technician, DOT materials staff or LTAP staff is welcome and is recorded in the same `review` block, but it is not required for `reviewed`.

## 13 Notice and limits of use

13.1 Every record and every export MUST carry this notice word for word: *[enforced for records and JSON export]*

> Illustrative reference, not an engineering design. Where a state DOT or local agency publishes a specification, that published specification prevails over this record.

13.2 Pictures of structures (retaining walls, slopes, drainage) MUST state a height or condition above which an engineer is needed, with the source of that threshold. The current gallery threshold ("engineer over 4 ft") is named but not rechecked [S-gallery].

13.3 Nothing in OpenAggregate is a warranty. CC BY 4.0 disclaims warranties for licensed material [S3]. The site's terms SHOULD repeat this in plain words [Q3].

## 14 Pictures

14.1 A picture that shows a material, sieve, curve or quantity SHOULD be generated from a record. Every number drawn in a picture MUST have a source listed in the gallery sources file. *[documented on `main`, merged #2; several numbers still open]*

14.2 A generated texture MUST pass an automatic test that weights the drawn stones back to mass and checks them against the band at every sieve above the drawing's resolution cutoff. *[tested on `main`, merged #2; runs in CI]*

14.3 Default artwork MUST use the neutral theme: no company colors, vehicles or logo.

14.4 Every SVG MUST embed the credit line and license in its metadata. Every PNG SHOULD carry the credit visibly or in metadata [Q4].

14.5 Scale references (coins, hands, tools) MUST be drawn to a cited size.

14.6 English and Spanish versions MUST carry the same numbers and the same sources.

## 15 Distribution formats

15.1 A dataset release MUST include:

- a JSON bundle with top-level `credit`, `license`, `license_url`, `notice` and release version, then every record, source and sieve; *[credit, license and notice implemented; version proposed]*
- CSV files for materials, names, gradations, properties and sources, each row carrying an `attribution` column; *[implemented]*
- the schema version and this specification's version it conforms to [proposed].

15.2 An API, if offered, MUST return the same fields, the notice and the status with every record, and SHOULD accept a release version so callers can pin results.

15.3 A page per material MUST show the notice, the status, every source with its locator and checked date, and the credit line.

15.4 Agent tools (a skill or MCP server) MUST return the source and status with every value, and MUST NOT present a value without them.

## 16 Versions and releases

16.1 **This specification** uses Semantic Versioning (N6). 0.x versions are drafts and may change. 1.0 is the first version suitable for citation in agency documents. Earlier drafts were titled "OpenAggregate Standard"; the name changed at 0.2.

16.2 **The schema** carries `schema_version` in every record (now `0.1`). A breaking schema change raises the major version and needs a numbered decision with seven days for comment (GOVERNANCE.md, on `main`).

16.3 **Dataset releases [adopted 2026-12-16].** Data is released as numbered, immutable snapshots named `YYYY.N` (for example `2027.1`), each a Git tag with a changelog. Each release SHOULD be archived with a DOI. Zenodo's GitHub integration gives each release its own DOI and one "concept" DOI that always resolves to the latest [S5]. Citations in contracts MUST use the version DOI or the release tag, never the concept DOI or "latest".

16.4 **Changelog.** Each record keeps its own `changelog`. Each release lists records added, changed, deprecated and promoted to `reviewed`.

16.5 **Errata.** A wrong value found in a released dataset MUST be fixed in the next release and listed as an erratum with the old value, new value and source. Released snapshots are never edited.

## 17 Conformance

Five conformance classes. A claim of conformance MUST name the class and the version of this specification, for example "conforms to OpenAggregate Reference Specification 0.2, record class".

| Class | Applies to | Must meet |
| --- | --- | --- |
| C1 Record | One material record | Sections 5 to 9, 11, 12, 13.1; passes `npm run validate` |
| C2 Dataset | A collection of records, including a fork | C1 for every record, plus a conforming source registry, 5.2 permanence and 15.1 |
| C3 Export or API | Files or responses derived from a dataset | 15.1 to 15.4; notice, status, source and credit travel with each value |
| C4 Picture | SVG, PNG, print file or poster | 14.1 to 14.6 and 13.2 |
| C5 Reuse | Any third-party use: website, bid, report, teaching material, AI answer | Section 18 credit; section 19 citation; does not imply endorsement; does not present OpenAggregate as the governing spec |

A fork that changes data MUST NOT call itself OpenAggregate or use the credit line as if unchanged. It SHOULD say "adapted from OpenAggregate" (CREDIT.md). Whether the project name needs trademark protection to make this stick is open [Q5].

Annex A lists each requirement with how it is enforced today.

## 18 Licensing and attribution

18.1 Data, artwork, print files and docs, including this specification: **CC BY 4.0** (N4). Code, schemas and tools: **MIT** (N5). Decision 0001 (on `main`) records why.

18.2 **Credit line [decided 2026-12-16, Q20].** Every reuse carries the credit line and, for data and art, the license: "OpenAggregate (openaggregate.org), CC BY 4.0, https://creativecommons.org/licenses/by/4.0/". The credit line names the project only. Hello Gravel is named as maintainer and publisher in file metadata (JSON `publisher`, SVG `dc:publisher`, CITATION.cff, page structured data), not in the line people copy. This replaces the earlier wording "OpenAggregate by Hello Gravel (openaggregate.org)" (decision 0007).

18.3 Under CC BY 4.0 a reuser must keep the creator credit, any copyright notice supplied, a notice that refers to the license and the disclaimer, a link to the material where reasonably practicable, and say if they modified it. They may do so in any reasonable manner for the medium [S3]. CC BY 4.0 also says the license grants no permission to imply endorsement [S3]. OpenAggregate asks for the credit line above as the reasonable manner, and for a release version when the use is formal (section 19).

18.4 Uncredited reuse is a license breach. Under CC BY 4.0, rights end on breach and are reinstated automatically if the breach is cured within 30 days of discovery [S3]. The project's stance is to ask for credit, not to pursue reusers [Q3].

18.5 **Material OpenAggregate cannot license.** The project licenses its own selection, arrangement, records, pictures and prose. It does not own, and cannot license, the underlying specifications. Numeric limits copied from public specs are facts. Whether any state DOT claims copyright in its specification tables, and whether CC BY can be applied to a dataset built from them, is the first question for the legal read [Q1]. Relevant law to brief counsel on: facts are not copyrightable [S6]; the government edicts doctrine covers works by legislators and judges acting in that role [S7], which may not reach executive-agency specifications; and non-commercial posting of privately written standards incorporated into law was held fair use in one circuit [S8], which does not license copying ASTM or AASHTO text here. P2 stays in force regardless.

18.6 **Database rights.** CC BY 4.0 also licenses sui generis database rights where they exist, such as in the EU [S3]. No extra action is needed, but metric expansion should note it [Q13].

## 19 How to cite OpenAggregate

19.0 These forms apply only once a release exists, and only to values that are `reviewed` in it (12.4). Release numbers and DOIs are placeholders.

19.1 **General citation** (report, article, web page):

> OpenAggregate (openaggregate.org). *OpenAggregate*, dataset release [YYYY.N]. openaggregate.org. DOI: [version DOI]. CC BY 4.0. Accessed [date].

19.2 **Citing one value** (a page, slide or answer). Cite the agency source first; OpenAggregate is where the value was found, not where it comes from:

> Virginia Size No. 21A design range: VDOT Road and Bridge Specifications (2020), Sec. 208.03(a), Table II-9. Found via OpenAggregate `dense-graded-base#us-va-21a`, release [YYYY.N], status reviewed. OpenAggregate (openaggregate.org), CC BY 4.0.

19.3 **In a bid, proposal or agency document.** The citation MUST:

- name the governing specification and edition first, and say it governs;
- pin a released dataset (tag or version DOI), never "latest" and never this draft;
- cite only values that are `reviewed` in that release, and show that status;
- not present OpenAggregate as a specification, approval, certification, or a finding that products are equivalent or substitutable.

Suggested wording:

> The governing specification for this work is [Agency], [Specification], [Edition], Section [x]. It prevails over any reference material. For information only, this document also lists how other agencies designate materials used for a similar function, from OpenAggregate dataset release [YYYY.N] (openaggregate.org, DOI [version DOI]), reviewed records only, OpenAggregate (openaggregate.org), CC BY 4.0. Those listings do not show that any material is equivalent to, may be substituted for, or complies with a material in the governing specification.

Whether this wording works for a procurement office, and whether CC BY's attribution terms cause friction when a bid is copied into a contract, is open [Q7].

19.4 **In software and AI answers.** A tool that returns OpenAggregate values MUST return the credit, release, status and the agency source with each value (15.4). `CITATION.cff` (on `main`) gives the machine-readable citation.

## 20 Governance and the path to consensus

20.1 Decisions follow GOVERNANCE.md (on `main`): one independent review for data; numbered decisions with seven days of comment for schema, rule and license changes; the published spec wins disputes about values; disagreeing public sources are both kept.

20.2 Changes to this specification follow the same process as schema changes.

20.3 OMB Circular A-119 describes a voluntary consensus standards body by five attributes: openness, balance, due process, an appeals process and consensus (Section 2e) [S1]. OpenAggregate has openness and partial due process, not the rest. The Circular's preference for voluntary consensus standards does not preclude agencies from using other standards in procurement where suitable ones do not exist or are impractical (Section 5b) [S1], and state DOTs set their own procurement rules, so a reference can be cited without that status. **Decision 2026-12-16: the project is not pursuing consensus-body status now.** GOVERNANCE.md keeps the triggers for moving to its own organization; this can be revisited then.

---

## Annex A (normative): Conformance checklist and enforcement status

Status key: **Enforced** (validator or schema rejects a violation), **Tested** (a test covers it), **Documented** (written rule, checked by review), **On main** (in the repository but not enforced beyond the schema), **Proposed** (new in this draft, not yet implemented), **In this PR** (implemented in the pull request that adds this draft; not on `main` until it merges). Where a rule has two parts, such as a field and its allowed values, each part has its own row.

| Req | Rule | Status |
| --- | --- | --- |
| 5.1 | Id pattern, file name equals id | Enforced, tested |
| 5.2 | Ids never renamed or reused after release | Proposed (needs a release-diff check) |
| 5.3 | Spec keys unique within record | Enforced |
| 5.6 | Qualified reference syntax | Adopted; not yet implemented |
| 6.2 | No ASTM/AASHTO in title, consumer or trade names | Enforced, tested |
| 6.3 | Spec names cited | Enforced, tested |
| 6.3 | `match` field present on every spec name | Enforced (schema requires it, on `main`) |
| 6.3 | `match` values `exact`, `close`, `partial` | Enforced on `main`; removed in this PR |
| 6.3 | `match` values `designated-base`, `designated-other-layer`, `restricted-use`, `partial-overlap` | In this PR: schema enum, tested; record relabelled (decision 0006) |
| 6.3 | No-equivalence statement shown with cross-jurisdiction names | Proposed |
| 6.3 | `role` field and its values | Enforced as optional (schema enum on `main`, merged #1); not required |
| 6.4 | Trade names need evidence | Enforced (schema) |
| 7.1 | Band points at a spec key | Enforced, tested |
| 7.2 to 7.4 | Sieve order, min not above max, finer not above coarser | Enforced, tested |
| 7.6 | `derivation` field and its values | Enforced as optional (schema enum on `main`, merged #1); requiring it for converted bands is Proposed |
| 7.8 | Sieve openings sourced before use | Documented; data pending |
| 9.1 | Property quantities cited, low not above high | Enforced, tested |
| 11.2 | ASTM/AASHTO cited by reference in `related_standards` | In this PR: schema field, validator checks the `stated_by` source and spec key, tested; four VDOT-stated links in `dense-graded-base` (decision 0005) |
| 11.3 | ASTM/AASHTO refused as sources of values | Enforced on `main` (the validator refuses them in `data/sources.json`); keep for values, add the reference-only path |
| 11.5 | Citation complete; checked date not in future | Enforced, tested |
| 11.5 | `read_from` field and its values | Enforced as optional (schema enum on `main`, merged #1) |
| 12.2 | `review` block | In this PR: schema field; validator checks its sources and date |
| 12.2 | `reviewed` only after every value re-read in the official document | In this PR: decision 0004 (proposed) replaces 0003 |
| 11.5 | No `reviewed` status with non-official reads | In this PR: validator refuses `reviewed` without a `review` entry or with any non-official read, tested |
| 13.1 | Notice verbatim on every record | Enforced, tested |
| 13.1 | Notice in every export | JSON yes; CSV carries attribution but not the notice (proposed fix) |
| 14.2 | Texture-to-band test | Tested (on `main`, merged #2; CI job "diagrams") |
| 14.4 | Credit in SVG metadata | On main (all 50 gallery SVGs carry the credit line; CI checks SVGs match the generator; new wording in this PR); no validator rule |
| 15.1 | Release version in JSON bundle | Proposed |
| 16.3 | Tagged releases with DOI | Adopted; not yet implemented |
| 17 | Conformance claim names class and version | Proposed |

## Annex B (informative): Example record

The pilot on `main`, abbreviated. Values from VDOT Road and Bridge Specifications, 2020 edition, Sec. 208.03(a), Table II-9, row 21A. Re-read in the official VDOT PDF on 2026-12-16 (printed p. 155, PDF p. 183) and unchanged by the 2022 Supplement. Under 12.2 this row is eligible to be marked `reviewed` once the record leaves draft; the rest of the 50-state record cannot until each state is re-read.

```json
{
  "id": "dense-graded-base",
  "schema_version": "0.1",
  "status": "draft",
  "category": "base",
  "title": "Dense-graded aggregate base",
  "names": {
    "consumer": [{ "name": "road base", "lang": "en", "primary": true }],
    "spec": [{
      "key": "us-va-21a",
      "jurisdiction": "US-VA",
      "agency": "Virginia Department of Transportation",
      "designation": "Size No. 21A",
      "match": "designated-base",
      "citation": {
        "source": "src-vdot-road-bridge-2020",
        "locator": "Sec. 208.03(a), Table II-9 (printed p. 155, PDF p. 183)",
        "checked": "2026-12-16"
      }
    }]
  },
  "gradations": [{
    "spec": "us-va-21a",
    "basis": "design-range",
    "system": "US",
    "citation": { "source": "src-vdot-road-bridge-2020", "locator": "Sec. 208.03(a), Table II-9, row 21A", "checked": "2026-12-16" },
    "sieves": [
      { "sieve": "in-2", "min": 100, "max": 100 },
      { "sieve": "in-1", "min": 94, "max": 100 },
      { "sieve": "in-3-8", "min": 63, "max": 72 },
      { "sieve": "no-10", "min": 32, "max": 41 },
      { "sieve": "no-40", "min": 14, "max": 24 },
      { "sieve": "no-200", "min": 6, "max": 12 }
    ]
  }],
  "notice": "Illustrative reference, not an engineering design. Where a state DOT or local agency publishes a specification, that published specification prevails over this record."
}
```

## Annex C (informative): Relationship to other standards

Built from the standards list prepared for the site plan (maintainer working files, not in the repository; 85 entries, links checked 2026-12-04 and 2026-12-16). Summary only.

| Group | Examples | Access | How OpenAggregate treats it |
| --- | --- | --- | --- |
| State DOT standard specifications | 50 state books, e.g. VDOT Road and Bridge Specifications 2020, KYTC 2026, Caltrans 2025 | Free | Primary sources. Cited by section and table. Governing where a contract names them. DC not yet found. |
| Federal guide specifications | FHWA Federal Lands FP-24 (Sec. 703, 705), FAA AC 150/5370-10H (P-154, P-208, P-209), UFGS 32 11 23 | Free | Accepted sources. Not yet cited in records. |
| US national consensus standards | ASTM D448 and AASHTO M 43 (size numbers), ASTM D2940, AASHTO M 147 (base), ASTM C33, AASHTO M 6 and M 80 (concrete), ASTM C136, AASHTO T 27 (sieve analysis) | Paid | Cited by reference as related standards (11.2), never as the source of a number, never copied, never in product names (P2, P9). Many state size tables use the same size numbers (No. 57, No. 8). OpenAggregate cites each state's own table, and records a link to ASTM D448 or AASHTO M 43 only where that state's document states it. |
| Other countries | Ontario OPSS 1010, UK MCHW Series 800 Clause 803, NZTA M/4 and M/3, TfNSW 3051, Queensland MRTS05 (free); BS EN 13242, 13285, 12620, CSA A23.1, AS 2758.1, ISO 3310-1 (paid) | Mixed | Free agency documents are acceptable sources for later metric work. Paid EN, CSA, AS and ISO texts follow the same rule as ASTM and AASHTO [Q13]. |

Note: the standards list names ASTM and AASHTO with store links. It can seed the proposed `related_standards` references, but must not move into `data/sources.json`, which holds sources of values.

## Annex D (informative): Sources for this document

| Id | Source | Used in |
| --- | --- | --- |
| S1 | Office of Management and Budget, *Circular A-119 (Revised), Federal Participation in the Development and Use of Voluntary Consensus Standards and in Conformity Assessment Activities*, January 2016. https://www.whitehouse.gov/wp-content/uploads/2020/07/revised_circular_a-119_as_of_1_22.pdf (full PDF read 2026-12-16: definition at Section 2e(i)-(v); other standards not precluded at Section 5b) | Status box, 20.3 |
| S2 | BCP 14: RFC 2119 and RFC 8174, IETF. https://www.rfc-editor.org/info/bcp14 | 3 |
| S3 | Creative Commons, *Attribution 4.0 International, legal code*. https://creativecommons.org/licenses/by/4.0/legalcode.en (Sections 2(a)(6) no endorsement, 3(a) attribution, 4 sui generis database rights, 5 disclaimer, 6(b) reinstatement within 30 days; read 2026-12-16) | 13.3, 18.3, 18.4, 18.6 |
| S4 | Semantic Versioning 2.0.0. https://semver.org/spec/v2.0.0.html | 16.1 |
| S5 | Zenodo, *FAQ: versioning* (version DOIs and concept DOI). https://zenodo.org/help/versioning (read via search excerpt 2026-12-16) | 16.3 |
| S6 | *Feist Publications, Inc. v. Rural Telephone Service Co.*, 499 U.S. 340 (1991) | 18.5 (for counsel, not a conclusion) |
| S7 | *Georgia v. Public.Resource.Org, Inc.*, 590 U.S. 255 (2020) | 18.5 (for counsel) |
| S9 | Virginia Department of Transportation, Road and Bridge Specifications web page, page metadata "This document copyrighted by VDOT" (read 2026-12-16). https://www.vdot.virginia.gov/doing-business/technical-guidance-and-support/technical-guidance-documents/road-and-bridge-specifications/ | Q1 |
| S8 | *American Society for Testing and Materials v. Public.Resource.Org, Inc.*, 82 F.4th 1262 (D.C. Cir. 2023). Opinion: https://media.cadc.uscourts.gov/opinions/docs/2023/09/22-7063-2016393.pdf; US Copyright Office summary: https://www.copyright.gov/fair-use/summaries/amsoc-publicresourceorg-dccirc2023.pdf (read 2026-12-16) | 18.5 (for counsel) |
| S-repo | hellogravel/openaggregate `main` at 9da3457 (scaffold) and d583110 (after PRs #1 to #3): README, CREDIT.md, docs/schema.md, schema/*.json, tools/lib.mjs, tools/export.mjs, test/rules.test.mjs | Throughout |
| S-PR1 | PR #1 (merged 2026-12-16), data/dense-graded-base-50-states, and the maintainer's crosswalk notes (not in the repository) | 6.3, 6.5, 6.6, 7.6, 7.8, 11.4, Annex F |
| S-PR2 / S-gallery | PR #2 (merged 2026-12-16), diagram-gallery, `gallery/SOURCES.md` | 13.2, 14 |
| S-PR3 | PR #3 (merged 2026-12-16), contributor docs: GOVERNANCE.md, CITATION.cff, decisions 0001 to 0003, docs/contributing/sources-and-citations.md | 11, 12, 16.2, 18, 20 |
| S-std | Maintainer working files: standards list and standards crosswalk (not in the repository) | Annex C |
| S-brief | Project brief, Draft 3, 2026-12-16 | Foreword, 1, 9.6, 10 |

Statements in this draft about law are pointers for counsel, not legal conclusions. None of it is legal advice.

## Annex E (informative): Open questions and decisions

### Decided by the maintainer, 2026-12-16

| Id | Question | Decision |
| --- | --- | --- |
| Q5 | Name | "OpenAggregate Reference Specification". The trademark check on "OpenAggregate" stays on the Phase 0 list. |
| Q6 | Releases and references | Dated `YYYY.N` releases with a version DOI each; references take the form `openaggregate:<id>#<key>@<release>`. |
| Q8 | Review levels | A record is `reviewed` once every value is re-read in the official document (12.2). No separate expert level required. |
| Q9 | Catalog data | Hello Gravel catalog names may be used as trade-name evidence, cited through public pages. |
| Q10 | Consensus path | Not now. |
| Q20 | Credit line | "OpenAggregate (openaggregate.org)"; Hello Gravel named as maintainer and publisher in metadata only (decision 0007). |

### Still open for the maintainer

| Id | Question | Recommendation |
| --- | --- | --- |
| Q9a | "Use it all" for catalog data: does that include supplier names and prices? | Keep prices, availability and supplier names out of records, as the neutrality rule (P7) and GOVERNANCE.md say. Names and markets go in. |
| Q15 | Web addresses for records and releases | `/materials/<id>/` per the site plan, plus `/releases/<YYYY.N>/`. Pending the IA approval. |
| Q16 | Mulch and soil scope | Keep soil texture classes and geosynthetics; put mulch and topsoil in a sibling section later. |

| Q19 | Decision 0003 (second-person review) conflicts with 12.2 | Add a superseding decision note when this lands in the repo. |

### Needs a legal read (before launch, per the brief)

| Id | Question |
| --- | --- |
| Q1 | Do any state DOTs assert copyright in their specification books or tables, and does that affect publishing transcribed limits under CC BY 4.0? At least one does: VDOT's specifications web page carries the metadata line "This document copyrighted by VDOT" [S9]. The other 49 are not yet checked. |
| Q2 | Is citing ASTM and AASHTO by designation and title (nominative use, no text copied) fine, and is transcribing size numbers (No. 57, No. 8) that may originate in ASTM D448 / AASHTO M 43 (not yet confirmed from an agency document), via state tables, safe as facts? Confirm the P2 approach covers it. |
| Q3 | Site terms: plain-language disclaimer, no-warranty, no-endorsement and a light enforcement stance on missing credit. |
| Q4 | Is credit embedded in file metadata (SVG, PNG, CSV column) enough for CC BY's "reasonable manner" when files are reused without the web page? |
| Q7 | Can a public bid or contract cite a CC BY 4.0 reference without friction? Would CC0 for the name crosswalk alone, keeping CC BY on art, make agency reuse easier? (Decision 0001 chose CC BY; this would revisit it for one layer only.) |
| Q14 | ISO 3166 code lists: confirm using subdivision codes in data needs no license (the codes are widely published; the full ISO standard is sold). |

### Needs data or technical work (no decision needed)

| Id | Item |
| --- | --- |
| Q11 | Source or drop the unverified brief values: angle of repose, loose-to-compacted ratios, pickup payloads, 45 degree load spread, and the gallery's open numbers (pea gravel and other trade sizes, driveway top-off and crown, French drain, paver and wall numbers not rechecked). |
| Q12 | Model quality limits (LL, PI, abrasion, fracture) as cited quantities in schema 0.2. |
| Q13 | Metric: which sources (free agency documents such as NZTA M/4, TfNSW 3051, UK MCHW) before any paid EN text. |
| Q17 | Add the notice to CSV exports, and a release version to the JSON bundle. |
| Q18 | Add a release-diff check that fails if a released id or spec key disappears. |

## Annex F (informative): Known data gaps at this draft

From the maintainer's crosswalk notes, updated 2026-12-16 after the official re-reads.

1. **Re-read in the official PDF, 2026-12-16, and matching:** Virginia 21A and 21B (VDOT 2020, Table II-9, PDF p. 183; 2022 Supplement does not change Sec. 208), Delaware GABC Type B (DelDOT 2026, Table 1004.2-1, PDF p. 645), California Class 2 AB 1-1/2 in (Caltrans 2025, 26-1.02B, PDF p. 418) and Minnesota Class 5 and 6 (MnDOT 2025, Table 3138.2-3, PDF p. 862; values unchanged from 2020). California's 3/4 in Class 2 grading was added from the same table. Special provisions were not checked. The pull request that adds this draft brings these updates into `data/materials/dense-graded-base.json` (new locators, MnDOT 2025 edition, the California 3/4 in row and the new `match` labels). The record stays `draft` because the other rows have not been re-read.
2. **Still to re-read in the official document:** New York Subbase Type 2 (NYSDOT moved its specification site and the old Volume 4 links now return web pages) and New Mexico Type I (official NMDOT copy not found; the Aug 2022 Section 303 special provision not checked).
3. Older books still in force, possibly changed by special provisions: AR 2014, MS 2017, HI 2005, NV 2014, KS 2015, NE 2017, MI 2020, OK 2019, WY 2021.
4. Coarse sizes 7, 9, 24 and 89 not yet found in a DOT table.
5. District of Columbia not covered.
6. Six sieve ids missing from `data/sieves.json`; no sieve opening sizes sourced yet.
7. Under 12.2, only the VA, DE, CA and MN rows are ready for `reviewed`. Every other state row needs its own official re-read first.
