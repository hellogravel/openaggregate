---
description: How to check a data pull request against its sources before a record is marked reviewed.
---

# Review a data change

A record moves from `draft` to `reviewed` only when someone other than its author has opened every cited source and found every value in it. This is the step that makes OpenAggregate worth citing, and anyone with care and a PDF reader can do it.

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

## Leaving the review

- If everything checks out, approve the pull request and say which sources you opened, for example "Checked all 6 sieves for us-oh-304 against ODOT CMS 2023, 703.17, p. 712."
- If a value does not match, leave a comment on that line with what the source says and its page.
- If every value in the record has now been checked by someone other than its author, set `status` to `reviewed` and update each `checked` date you re-read.

Reviewers who work for a producer or seller say so in their first review. That does not stop you reviewing; it lets readers weigh the review.
