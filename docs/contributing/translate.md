---
description: How to translate diagram labels and pages, starting with Spanish.
---

# Translate

Spanish is the first language after English, because many crews and yard staff read it first.

## Diagram labels

Labels live in the translation table in `packages/diagrams`. Each English key has a Spanish value. To fix or add one:

1. Change the Spanish value only. Keep it short enough to fit the same space as the English.
2. Use the words a crew or yard would use, and note regional terms in the pull request.
3. Run `npm run gallery` and look at the Spanish files to check nothing overflows.

## Names

Spanish consumer names go in `names.consumer` with `"lang": "es"`. They need no citation, but the pull request should say where the term is used.

## Pages

Website pages will be translatable once the site is built. Until then, file an issue if you want to help.

## Review

A second Spanish reader reviews translation changes where possible. Machine translation is fine as a first draft if you say so in the pull request.
