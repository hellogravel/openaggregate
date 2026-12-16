---
description: How to check a data pull request against its sources before a record is marked reviewed.
---

# Review a data change

A record moves from `draft` to `reviewed` only when every cited value has been re-read in the agency's own official document (not a mirror, wiki, search snippet or older edition), each citation says `read_from: official-document`, and the record has a `review` entry ([decision 0004](../project/decisions/0004-reviewed-means-official-reread.md)). A second reviewer is welcome and goes in the same `review` list. This is the step that makes OpenAggregate worth citing, and anyone with care and a PDF reader can do it.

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
- If every value in the record has now been re-read in the official document, set `status` to `reviewed`, set `read_from: official-document` and the `checked` date on each citation, and add a `review` entry with the date, the sources and who did it. The validator refuses `reviewed` otherwise.

Reviewers who work for a producer or seller say so in their first review. That does not stop you reviewing; it lets readers weigh the review.
