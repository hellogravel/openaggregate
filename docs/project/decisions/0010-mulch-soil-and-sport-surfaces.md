---
description: Adds a sport-surface category, uses mulch and soil, and allows free governing-body guidance as a source for sport surfaces.
---

# 0010: Mulch, soil and sport and play surfaces

- Status: Proposed
- Date: 2026-12-16

## What we decided

Records now cover three neighbors of stone, sand and gravel, all inside `/materials/` rather than in a sibling section:

- **Mulch** (`mulch`, already in the schema): wood chips, shredded wood, bark, pine straw, dyed, rubber and engineered wood fiber, plus roadside wood strand mulch.
- **Soil and compost** (`soil`, already in the schema): topsoil and compost as state DOTs specify them. Planting soils and seed stay out of scope.
- **Sport and play surfaces** (new `sport-surface`): putting green rootzone mix, the gravel and intermediate layers under it, bunker sand, athletic field rootzone sand, infield mix and conditioner, arena footing sand, volleyball sand and crumb rubber infill.

A hub page, `/materials/surfaces/`, puts the playground loose-fill depths and the layer depths for each sport side by side, read from the records.

Where no public agency publishes a specification, the free published guidance of a sport's national governing body or professional association may be cited (for example the USGA's putting green recommendations, USA Volleyball, the sports field managers' association). Its `type` is `other`, the values keep the source's own conditions, and anything the source offers as a guideline is `kind: rule-of-thumb`. Federal agencies (CPSC, EPA) and extension services were already allowed.

New property keys, listed in [the schema guide](../../schema.md): `layer_depth`, `playground_min_depth`, `playground_fall_height`, `playground_initial_fill_depth`, `playground_compression`, `particle_size`, `particle_size_fraction`, `percent_passing`, `loose_volume_percent_passing`, and several soil and turf properties.

## Why

People who buy stone and sand also buy mulch, topsoil and specialty sands, and ask the same questions: what is it called, how deep, how much. Public numbers exist for many of them (the CPSC playground handbook, DOT roadside specs, extension guides), but for golf, ballfields and courts the only free, widely used numbers come from the governing bodies. Leaving them out would leave those pages without numbers; citing sellers would be worse.

Particle-size limits for turf sands are written as shares of a size range (for example "at least 60 percent between 0.25 and 1.0 mm"), not as percent passing a sieve, so they do not fit the gradation table and are stored as properties.

## What else we considered

- A separate `/surfaces/` section beside Materials: it would split one shopping question across two places and duplicate the record pages.
- Putting golf and field sands in `sand`: they would be lost among concrete and mortar sand, and their numbers are a different kind.
- Gradation bands for the turf sands: the size classes do not map to the sieve list, and two rows of the field-sand table read unclearly.

## What changes

`schema/material.schema.json` (category enum), `docs/schema.md`, `docs/contributing/sources-and-citations.md`, 20 new records and additions to `pea-gravel`, `play-sand` and `bank-run-gravel`, ten new sources, and on the site the new groups on `/materials/`, the hub page `/materials/surfaces/`, and labels for the new property keys.
