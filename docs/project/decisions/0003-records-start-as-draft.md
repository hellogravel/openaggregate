---
description: Why every record stays draft until someone other than its author checks each value.
---

# 0003: Records stay draft until checked by a second person

- Status: Accepted. Proposed to be replaced by [0004](0004-reviewed-means-official-reread.md).
- Date: 2026-12-16

## What we decided

Every record has a `status`. New and changed records are `draft`. A record becomes `reviewed` only when someone other than the author has opened each cited source and found each value in it. The site and exports show the status.

## Why

The reference is only worth citing if its numbers are right. Transcription errors in gradation tables are easy to make and hard to spot without the source open. A visible status tells readers how much checking a record has had.

## What else we considered

- Trusting a single careful author: faster, but no protection against misreads.
- Requiring a credentialed engineer for every review: more credible, but would stall the project. We want outside expert reviewers (see [Governance](../../../GOVERNANCE.md)) without making them a gate.

## What changes

The `status` field, the [review checklist](../../contributing/review-checklist.md), and the pull request template.
