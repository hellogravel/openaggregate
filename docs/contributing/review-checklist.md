---
description: Quick source checks for publication.
---

# Check a specification

Use these checks while editing. Keep the applicable edition and any exceptions next to the value.

## For each changed value

- [ ] The `source` opens, and it is the official agency document (or the citation says it was read from a copy).
- [ ] The `locator` leads to the value in under a minute.
- [ ] The value matches exactly: same sieve, same limit, same unit. One-sided limits have only `min` or `max`.
- [ ] The edition is current, or the record says which edition it uses and why.
- [ ] The designation is written as the spec writes it.
- [ ] The `match`, `basis` or `route` fits what the source says, not what we assume.
- [ ] `scope` is no wider than the source's.

## For the change as a whole

- [ ] No text or table is copied from an ASTM or AASHTO publication.
- [ ] No prices, supplier names, product links or customer details.
- [ ] Trade names marked `alias` have evidence from more than one independent seller in that market.
- [ ] The `changelog` says what changed.
- [ ] CI passes.

Fix discrepancies where you find them. Include the source and locator in the pull request.
