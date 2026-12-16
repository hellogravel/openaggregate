# packages

Code published to npm under the `@openaggregate` scope (MIT). Docs for users: https://openaggregate.org/connect/

| Package | What it is |
|---|---|
| [`@openaggregate/diagrams`](diagrams/) | The SVG generator: cross sections, true-scale textures, trucks, scale cues. TypeScript, built to `dist/` with `npm run build -w @openaggregate/diagrams`. |
| [`@openaggregate/charts`](charts/) | Gradation curve charts from any band. Plain JavaScript, no dependencies. |
| [`@openaggregate/mcp`](mcp/) | MCP server core, HTTP handler and stdio binary. The same code serves https://openaggregate.org/mcp (see `worker/`). |

The static JSON API at https://openaggregate.org/api/v1/ is built by `tools/api.mjs` during the site build.

## Releasing

Bump `version` in the package's `package.json`, merge, then push a tag named `<package>-v<version>`, for example `charts-v0.1.1`. The Release workflow checks the tag matches the version, runs the tests and publishes to npm with provenance through npm trusted publishing (no token).
