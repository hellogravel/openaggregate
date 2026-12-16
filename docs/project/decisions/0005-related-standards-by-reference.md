---
description: Cite ASTM and AASHTO by reference only, where the agency document states the link. Amends 0002.
---

# 0005: Cite ASTM and AASHTO by reference only

- Status: Accepted (maintainer, 2026-12-16)
- Date: 2026-12-16
- Amends: [0002](0002-public-agency-sources-only.md)

## What we decided

A record may list ASTM, AASHTO and other standards-body publications in `related_standards`, by designation, title and optional edition. Each entry must say what the relationship is and carry a `stated_by` citation to the public agency document that states it, for example a state spec that names a test method. No entry may hold a number, and no value may rest on one. ASTM and AASHTO stay refused as sources of values (0002), their text and tables are still never copied, and their names stay out of display, consumer and trade names.

## Why

Readers and agencies expect to see the industry standards a spec relies on, and naming a document by its designation is ordinary citation, not copying. Requiring the agency's own statement keeps the project from inferring relationships the governing spec does not make.

## What else we considered

- Keep the full refusal in 0002: simpler, but hides useful pointers that the public specs themselves already give.
- Allow any relationship a contributor believes is true: rejected, because an unsupported link reads as a claim of equivalence or compliance.

## What changes

`schema/material.schema.json` gains `related_standards`. `tools/lib.mjs` checks each `stated_by` source and optional spec key. `dense-graded-base` lists four links that VDOT Sec. 208.03 states (ASTM D4791; AASHTO T 96, T 103, T 104).
