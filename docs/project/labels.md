---
description: What each issue and pull request label means, and who sets it.
---

# Labels

Maintainers set labels when they triage. The list is kept in [`.github/labels.yml`](../../.github/labels.yml).

## Type: what kind of work

| Label | Meaning |
| --- | --- |
| `data` | A material record, spec name, trade name, property or source |
| `diagram` | A generated picture or the diagram package |
| `print` | A printable object |
| `site` | The openaggregate.org website |
| `docs` | These docs and the README |
| `tooling` | Validator, exporter, CI and other code |
| `governance` | Rules, schema, licenses and how decisions are made |

## Status: what it needs next

| Label | Meaning |
| --- | --- |
| `needs source` | Waiting for a public document that supports it |
| `needs review` | Ready for someone other than the author to check against its sources |
| `needs decision` | A maintainer has to decide; see [Governance](../../GOVERNANCE.md) |
| `blocked` | Waiting on something outside the project |

## Data quality

| Label | Meaning |
| --- | --- |
| `data error` | A value, name or link that is wrong now |
| `spec update` | A new edition or supplement changes a cited spec |
| `safety` | A wrong value that could lead someone to build something unsafe; handled first |

## Scope

| Label | Meaning |
| --- | --- |
| `phase 1`, `phase 2`, `phase 3` | Which roadmap phase it belongs to |
| `es` | Spanish translation |

## Contributor

| Label | Meaning |
| --- | --- |
| `good first issue` | Small, well described, no deep knowledge needed |
| `help wanted` | Maintainers would welcome someone taking it |

## Housekeeping

| Label | Meaning |
| --- | --- |
| `bug` | Something on the site, in a download or in the code is broken |
| `duplicate` | Already reported; the issue links the original |
| `wontfix` | Out of scope; the issue says why |
