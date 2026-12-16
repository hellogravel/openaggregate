---
description: Match labels record only how the agency designates a material, never equivalence or compliance.
---

# 0006: Match labels record designation, not equivalence

- Status: Accepted (maintainer, 2026-12-16)
- Date: 2026-12-16

## What we decided

The `match` value on a spec name is one of `designated-base`, `designated-other-layer`, `restricted-use` or `partial-overlap`, replacing `exact`, `close` and `partial`. Each value records only how the cited specification designates the material. No value means that products from different places are equivalent, interchangeable or substitutable, or that any product complies with any specification. The governing specification controls.

## Why

States use a dense-graded base for a similar function, with different gradings and requirements. "Exact" read as "the same product", which the evidence does not support and which a bid writer could take as permission to substitute.

## What else we considered

- Keep the old labels with a stronger definition: the words themselves still imply sameness.
- Drop the field: loses the useful distinction between a base designation, a subbase used in its place and a restricted material.

## What changes

The schema enum and description, the `dense-graded-base` record (56 designated-base, 6 designated-other-layer, 1 restricted-use, 1 partial-overlap, plus the new California 3/4 in row), `docs/schema.md` and the contributor guide.
