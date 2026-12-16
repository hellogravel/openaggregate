---
description: A record is reviewed once every value is re-read in the official agency document. Replaces 0003.
---

# 0004: Reviewed means every value re-read in the official document

- Status: Accepted (maintainer, 2026-12-16)
- Date: 2026-12-16
- Replaces: [0003](0003-records-start-as-draft.md)

## What we decided

A record becomes `reviewed` when every cited value in it has been re-read in the agency's own official document, every citation says `read_from: official-document`, and the record carries a `review` entry naming the date, the sources re-read and who did it. Records still start as `draft`. Being cited does not make a record reviewed, and `reviewed` alone does not make it citable: only a reviewed value in a fixed release is (see the [reference specification](../../reference-specification.md), 12.4).

## Why

Decision 0003 asked for a second person. In practice the error that matters is reading a value from a mirror, wiki, search snippet or old edition instead of the governing book. Requiring the official document, and logging the re-read, targets that error directly and can be checked by a machine. A second reviewer is still welcome and is recorded in the same `review` list.

## What else we considered

- Keep 0003 (second person required): slower, and a second person reading the same mirror would not catch an edition or transcription error.
- Treat anything cited as reviewed: rejected, because a citation says where a value came from, not that anyone checked it.

## What changes

`schema/material.schema.json` gains the `review` field and a new `status` description. `tools/lib.mjs` refuses `reviewed` without a `review` entry or with any citation not read from the official document (trade-name evidence and related-standard pointers excepted). Tests in `test/rules.test.mjs`. The review checklist, contributor guide and pull request template say the same.
