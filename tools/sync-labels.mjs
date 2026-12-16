#!/usr/bin/env node
// Make the repository's labels match .github/labels.yml. Needs the gh CLI with write access.
// Usage: node tools/sync-labels.mjs [--prune] [--repo owner/name]
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const prune = args.includes('--prune');
const repoArg = args.indexOf('--repo');
const repo = repoArg >= 0 ? args[repoArg + 1] : 'hellogravel/openaggregate';

const text = readFileSync(new URL('../.github/labels.yml', import.meta.url), 'utf8');
const wanted = [...text.matchAll(/^- \{ name: (.+?), color: "([0-9a-f]{6})", description: "(.*)" \}$/gm)]
  .map(([, name, color, description]) => ({ name, color, description }));
if (!wanted.length) throw new Error('No labels parsed from .github/labels.yml');

const gh = (...a) => execFileSync('gh', ['api', ...a], { encoding: 'utf8' });
const have = JSON.parse(gh(`repos/${repo}/labels?per_page=100`));
const byName = new Map(have.map((l) => [l.name.toLowerCase(), l]));

for (const l of wanted) {
  const cur = byName.get(l.name.toLowerCase());
  const fields = ['-f', `color=${l.color}`, '-f', `description=${l.description}`];
  if (!cur) {
    gh('-X', 'POST', `repos/${repo}/labels`, '-f', `name=${l.name}`, ...fields);
    console.log(`created ${l.name}`);
  } else if (cur.color !== l.color || (cur.description ?? '') !== l.description || cur.name !== l.name) {
    gh('-X', 'PATCH', `repos/${repo}/labels/${encodeURIComponent(cur.name)}`, '-f', `new_name=${l.name}`, ...fields);
    console.log(`updated ${l.name}`);
  }
}
if (prune) {
  const keep = new Set(wanted.map((l) => l.name.toLowerCase()));
  for (const l of have) {
    if (!keep.has(l.name.toLowerCase())) {
      gh('-X', 'DELETE', `repos/${repo}/labels/${encodeURIComponent(l.name)}`);
      console.log(`deleted ${l.name}`);
    }
  }
}
