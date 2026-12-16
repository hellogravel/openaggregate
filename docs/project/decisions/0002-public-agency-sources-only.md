---
description: Why OpenAggregate cites public agency documents and refuses ASTM and AASHTO publications.
---

# 0002: Cite public agency documents only

- Status: Accepted
- Date: 2026-12-16

## What we decided

Values are cited to documents anyone can open for free, led by state DOT specifications. ASTM and AASHTO publications are not cited, and their tables and text are not copied, even where a state spec adopts them. The validator refuses them as sources and refuses ASTM or AASHTO in display and trade names. The state's published spec prevails over any record.

## Why

Every number must be checkable by a stranger, which a paywalled standard does not allow. Standards bodies hold copyright in their publications, and implying their endorsement would mislead. State specs are public, are what contracts actually name, and carry the regional names this project maps.

## What else we considered

- Citing ASTM and AASHTO alongside state specs: adds authority, but readers cannot check it and it raises copyright and endorsement questions.
- Industry association guides: useful leads, but often not free and not what contracts cite.

A short legal read before launch will confirm this approach.

## What changes

`tools/lib.mjs` refuses these sources and names. [Cite a source](../../contributing/sources-and-citations.md) explains the rule to contributors.
