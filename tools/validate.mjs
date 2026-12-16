#!/usr/bin/env node
// Validate every record against the schema and the project rules. Exit 1 on any error.
import { validateAll } from './lib.mjs';

const { errors, warnings, count } = validateAll();
for (const w of warnings) console.warn(`warn  ${w}`);
for (const e of errors) console.error(`error ${e}`);
console.log(`${count} material record(s), ${errors.length} error(s), ${warnings.length} warning(s)`);
process.exit(errors.length ? 1 : 0);
