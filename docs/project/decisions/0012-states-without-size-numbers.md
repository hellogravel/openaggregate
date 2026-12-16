---
description: Records, with a cited page, the states that grade coarse stone without size numbers, and how size pages compare states.
---

# 0012: States without size numbers, and comparing states

- Status: Proposed
- Date: 2026-12-16

## What we decided

`data/size-systems.json` lists each state whose spec book has no size-number band on the size records, with how it grades coarse stone instead: `own-numbering` (its own numbers, such as Illinois CA 1 to CA 20), `own-gradings` (gradings named by use or nominal size), or `adopts-without-naming` (adopts the national sizes but names none). Each entry cites the page it was read from. States that print or name a size number stay on the size records as before.

A state's own grading is never mapped to a size number, even when its numbers look the same. The one exception is already in the records: a state that prints the size number beside its own name (Texas "Grade 4 (57)") gets that name on the size record, as printed.

Size pages compare states against the band most states print word for word (designated names, acceptance limits, US sieves). A cell that differs is marked; it is never called wrong, and same numbers are never called the same product.

## Why

Andrew asked for a state picker on the size chart and a way to see how one size differs between states. Without a record of the states that grade their own way, those states would read as "not read yet" or quietly vanish.

## What else we considered

- Mapping look-alike gradings to size numbers: invents an equivalence no agency printed.
- Keeping the status only in working notes: the site could not explain the gap, and the next reader would have to re-read the books.

## What changes

`schema/size-systems.schema.json`, `data/size-systems.json`, `tools/lib.mjs` (sources exist, one entry per state), `/sizes/state/<xx>/`, `/sizes/<n>/`, the pickers on `/sizes/`, a link from each size record's page.
