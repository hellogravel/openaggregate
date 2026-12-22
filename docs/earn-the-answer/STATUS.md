---
description: OpenAggregate discovery baseline, local results and recommended research order.
---

# OpenAggregate · 22 December 2026

**Local build ready for review** · Source baseline `7c4bcda` · Earn the Answer `3f5b2bc`

[Opportunity map](opportunity-map.md) · [Source findings](audits/2026-12-22-sources.md) · [Source monitoring](audits/2026-12-22-monitoring.md) · [Research order](data/2026-12-22-demand-plan.md)

| Measure | Live baseline | Local build |
| --- | --- | --- |
| Pages listed in sitemap | 195 | 215 |
| Discoverable through site search | 105/195 | 215/215 |
| Listed directly in llms.txt | 123/195 | 215/215 |
| Indexable document titles over 60 characters | 124 | 0 |
| Materials without a registered source | 4 | 0 |
| Cross sections missing depth sources | 4 | 0 |

The public sample predates these local changes. The 20 additional sitemap entries include the printable directory, paver comparison, three tools routes, six project routes and six specification update routes. The RSS feed is a separate subscription endpoint. Three [additional layer tables](audits/2026-12-22-layer-sources.md) now cite their guides and are included in the sitemap.

## What changed

- **Working tools** — Compare a supplier report against 385 gradings across 41 materials, or translate a load into finished coverage with 13 matched density pairs.
- **Field sheets** — Five projects have bilingual diagrams, material lists, job fields, source locators and print styles. The prints were exercised on Letter and A4.
- **Specification updates** — Five original entries distinguish agency changes, coverage additions and reference corrections. Eight active Firecrawl monitors check 38 pages weekly. GitHub Actions also compares public documents. Editorial action is required before any change appears on the site.
- **Search research** — Search Console, GA4, public comparisons and two retrieval models informed the #467 explanation, Virginia crushed glass table, base and surfacing distinctions, stone sizing card and project sheets. Performance reports and query exports remain private. A production crawl and direct AI answer samples are outstanding.

## Verification and next steps

[Coverage and question results](audits/2026-12-22-coverage.md) · [Search comparisons](audits/2026-12-22-discovery.md) · [Live crawl](audits/2026-12-22-crawler.md) · [URL inventory](audits/2026-12-22-urls.csv) · [Static QA](audits/2026-12-22-prepublish-qa/qa-report.md)

All 217 local HTML files passed consistency checks. Chromium exercised filtering, search, the tools and both print languages at 320, 390 and 1360 pixels. A 1181-pixel check covered navigation and selected pages. The 21 validation warnings identify records without a named agency specification.

For schema and export details, see the [publication note](../project/decisions/0014-public-materials.md).
