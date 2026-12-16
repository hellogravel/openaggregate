---
description: Why code is MIT and data, art, print files and docs are CC BY 4.0.
---

# 0001: MIT for code, CC BY 4.0 for everything else

- Status: Accepted
- Date: 2026-12-16

## What we decided

Code (`schema/`, `tools/`, `packages/`, `site/` code) is under the MIT License. Data, artwork, print files and docs are under Creative Commons Attribution 4.0 International. The credit line "OpenAggregate by Hello Gravel (openaggregate.org)" is embedded in every exported file. (Decision [0007](0007-credit-line-names-the-project.md) proposes changing the wording to "OpenAggregate (openaggregate.org)".)

## Why

The goal is reuse: supply yards, agencies, teachers and AI tools should be able to take the data and pictures without asking. CC BY 4.0 allows that, including commercial use, and requires credit, which is how the project earns standing. MIT is the common, simple license for code and puts no burden on people who build on the tools.

## What else we considered

- CC0 for data: maximum reuse, but no credit requirement, which removes the main return to the maintainer.
- CC BY-SA: would keep derivatives open, but share-alike puts off the supply yards and agencies the project most wants to reach.
- One license for everything: code and creative work have different norms and tooling.

## What changes

`LICENSE` (MIT), `LICENSE-DATA` (CC BY 4.0), `CREDIT.md`, and the `credit`, `license` and `attribution` fields in every export.
