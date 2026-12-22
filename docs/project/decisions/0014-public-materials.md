---
description: Publish source-linked materials without editorial status labels and retain the distinction between publication and source rereads.
---

# 0014 · Material publication and source evidence

In effect 2026-12-22. A maintainer can publish once sources are checked and CI passes. This updates [0004](0004-reviewed-means-official-reread.md).

## What changes

- Use `status: active` for inclusion in the public reference. Each such record must have a registered citation. The UI and machine-readable page directory omit workflow labels. JSON and CSV keep their status fields. Clients with a closed status enum need to accept the new value.
- Preserve existing provenance, including location, access date, source method and conditions. A description-only record can cite its use with `summary_citation`. This never supplies a citation to a numeric field. No automatic promotion to a formal reread. Keep legacy status values readable, the strict reread check, and the retirement mechanism.
- Add optional `exclusive_high: true` for properties with a strict upper bound only. The value equal to that bound fails the condition. Export it in properties.csv. Include the governing spec note in gradations.csv so the Texas waiver travels with the value.
- Publish state size systems in the combined JSON and expose the size-system and soil tables through the read-only API. Existing source identifiers remain available for earlier publications.

## Why

A single label cannot describe a record that combines an agency table, an estimating convention and a trade name. The source next to a number and the conditions governing it are useful to readers. The technical record of a reread still requires the evidence in decision 0004. No release or engineering approval follows from publication.

## Verification

Run `npm test`, build the Astro site, then run `node tools/check-site.mjs`. Check editions and effective dates against the affected contract before using any table.
