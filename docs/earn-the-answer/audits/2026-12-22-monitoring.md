---
description: Firecrawl monitors, public file changes, alerts and publication.
---

# Specification updates

Open [Firecrawl Monitoring](https://www.firecrawl.dev/app/monitoring) and select an OpenAggregate monitor. Open its check history to inspect added, removed and changed pages. A first observation is a baseline. The monitor goal distinguishes a relevant change from a new menu or timestamp.

Eight monitors run at 8 a.m. Central on Mondays. The [configuration](../data/2026-12-22-firecrawl-pilot.json) contains the active targets and goals without account IDs. Update monitors in place to avoid duplicates. All 38 target pages returned successful initial checks on December 22, 2026.

| Monitor | Pages | Signals |
| --- | ---: | --- |
| Minnesota letting dates | 1 | Construction book, §3138 and applicability |
| CPSC playground surfaces | 1 | Handbook or fallback depth table |
| Texas specification book | 1 | Book and special provisions |
| Washington M 41-10 | 2 | Annual book and interim general special provisions |
| Road specifications | 12 | Agency indexes including KYTC, VDOT, Ohio, Illinois and FHWA |
| Drainage and paving | 9 | Layer order, dimensions and source editions |
| Landscaping and surfaces | 8 | Soil, mulch and playing surface requirements |
| Measurement references | 4 | Units and dimensions of comparison objects |

## Direct documents

[Source changes](https://github.com/hellogravel/openaggregate/actions/workflows/source-watch.yml) runs on Mondays at 10:17 UTC and supports manual runs. Each run rebuilds its list from the source and standards registers, diagram and project references and monitor pages. The initial configuration contains 132 public targets. It excludes 14 paid URLs, three mirrors and two third-party copies. The two systems overlap.

The action restores the last successful artifact, compares page text, links, New York edition choices and binary document fingerprints, and saves a summary, inventory, report and new state for 60 days. A complete read every 28 days catches replacements behind unchanged server validators. A failed read preserves the prior fingerprint. Investigate any failure, including an unexpected login page or partial file. A successful workflow can contain individual failures. If an artifact expires after a long outage, establish a fresh baseline and record the gap.

For a local check use Node 22 and a directory outside Git. Run `node tools/watch-sources.mjs --out /tmp/oa-watch` and reuse the directory next time. To inspect just one source, append `--id src-nysdot-std-specs-usc`. For source impact, run `node tools/source-impact.mjs src-wsdot-m41-10-2027-div9` and check drawings and project sheets separately.

## When something changes

Inspect the original before editing. Check the table, units, effective date, job scope and exceptions. If the change affects a record, update the record, cite the new edition, explain the effect and publish after checks. Prioritize safety corrections. A missing page is an access issue. A changed file alone does not establish a specification revision.

## Editorial workflow

Add one entry to the [history](../../../site/src/data/updates.js). Choose an enduring slug, a recorded date and a change type. Preserve the agency edition, effective trigger, previous reading, new reading, action, linked records and pinpoint source. Keep a stable URL for corrections to an entry. Add a distinct entry for a new edition.

The same file drives the updates index, detail pages, links from affected materials, sitemap routes, search, llms.txt and RSS. Run `npm test`, `npm run build:site` and `node tools/check-site.mjs`. Check the XML in a feed reader after publication. Preserve historical source IDs, even when a rolling PDF moves. The initial five notes cover Washington, Minnesota, CPSC, New York and Texas.
