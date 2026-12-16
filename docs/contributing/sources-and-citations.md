---
description: Which sources OpenAggregate accepts, which it refuses, and how to cite one so anyone can check it.
---

# Cite a source

No source, no number. A source must be a document that someone else can open, for free, and find the same value in.

## Good sources, best first

1. **A state DOT standard specification book** (the current edition, from the agency's own site). This is the default for spec names and gradations.
2. **A state DOT supplemental specification, special provision or materials manual** that changes the book.
3. **Other public agency documents**: county or city road standards, USDA NRCS practice standards, state extension and LTAP publications, US Army Corps of Engineers and FHWA manuals.
4. **Peer-reviewed or university research** that is free to read.
5. **Free guidance from a sport's national governing body or professional association**, only for sport and play surfaces where no public agency publishes a spec: for example the USGA's putting green recommendations or USA Volleyball's court guide. Use `type: other` and mark guidelines `kind: rule-of-thumb`. See [decision 0010](../project/decisions/0010-mulch-soil-and-sport-surfaces.md).
6. **Seller product sheets**, for trade names only. They show that seller's usage, not the market's.

## Refused

- **ASTM and AASHTO publications.** Do not cite them, and do not copy their tables or text, even when you have a copy. When a state spec adopts an ASTM or AASHTO size, cite the state spec's own table. The validator refuses these as sources.
- Paywalled documents, private emails and conversations, internal company files, and AI answers.
- Blog posts and forums, except as a lead to find the real source.

## Add a source to the registry

Each source is listed once in `data/sources.json`:

```json
{
  "id": "src-vdot-road-bridge-2020",
  "title": "Road and Bridge Specifications, 2020 Edition",
  "publisher": "Virginia Department of Transportation",
  "jurisdiction": "US-VA",
  "type": "state-dot-spec",
  "edition": "2020 edition",
  "url": "https://www.vdot.virginia.gov/...",
  "accessed": "2026-12-16"
}
```

- `id`: `src-` plus agency and short title, lowercase with hyphens. Never reused.
- `url`: the agency's own page or PDF. If you read it from a copy, put the copy in `mirror_url` and say so in the citation; the official document still prevails.
- `edition`: as the document names itself. Note anything that might supersede it, such as supplements.

## Cite a value

Every number sits inside an object with a `citation`:

```json
"citation": {
  "source": "src-vdot-road-bridge-2020",
  "locator": "Sec. 208.03(a), Table II-9, row 21A",
  "checked": "2026-12-16"
}
```

- `locator` must let a reviewer find the value in under a minute: section, table, row and page. For a long PDF give the PDF page as well as the printed page.
- `checked` is the date you read the value in the source. A reviewer who re-reads it updates the date.

## Copy values, do not interpret them

- Copy limits exactly. If the spec prints only a maximum, record only `max`.
- Keep the spec's own name and wording for designations. "Size No. 21A", not "21A gravel".
- If the spec prints percent retained or a target plus tolerance, convert it and say so as the [schema guide](../schema.md) describes.
- Keep the source's scope. A density measured for one quarry's limestone is not a density for all crushed stone.
