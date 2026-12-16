---
description: The credit line is "OpenAggregate (openaggregate.org)"; Hello Gravel is named as publisher in metadata.
---

# 0007: The credit line names the project

- Status: Accepted (maintainer, 2026-12-16)
- Date: 2026-12-16
- Amends: [0001](0001-licenses.md) (credit wording only)

## What we decided

The credit line people copy is **OpenAggregate (openaggregate.org)**, with the license where it applies. Hello Gravel stays named as maintainer and publisher in metadata: the JSON bundle's `publisher` field, `dc:publisher` in every SVG, `CITATION.cff` authors and the site's structured data. The licenses themselves do not change.

## Why

The project wants to be cited in agency documents and bids. A company name in the line that people paste reads as commercial and can look like an endorsement. Naming the project alone keeps citations neutral, while the metadata still says who maintains and publishes it.

## What else we considered

- Keep "OpenAggregate by Hello Gravel (openaggregate.org)": clear about who stands behind it, but too commercial for neutral citation.
- "OpenAggregate contributors": accurate for a community project, but hides the accountable maintainer and adds nothing over the project name.

## What changes

`CREDIT.md`, `CITATION.cff`, `README.md`, `tools/lib.mjs`, `tools/export.mjs`, the gallery generator and its 50 SVGs, `site/` credit and structured data, and the reference specification (18.2, 19).
