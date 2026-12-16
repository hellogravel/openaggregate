# @openaggregate/mcp

An MCP (Model Context Protocol) server for [OpenAggregate](https://openaggregate.org), the open reference for stone, sand and gravel. It lets an AI agent look up a material by any name, see what each US state calls it and its gradation band, read cited weights and compaction numbers, draw a gradation chart, and find ready-made diagrams. Read-only, no key.

## Use the hosted server

The same server runs at `https://openaggregate.org/mcp` (Streamable HTTP). Most clients can use that address directly:

```sh
claude mcp add --transport http openaggregate https://openaggregate.org/mcp
```

## Run it locally (stdio)

```json
{
  "mcpServers": {
    "openaggregate": { "command": "npx", "args": ["-y", "@openaggregate/mcp"] }
  }
}
```

It reads from `https://openaggregate.org/api/v1/`. Set `OPENAGGREGATE_API` to use another copy of the API (for example one built with `node tools/api.mjs` from the repository).

## Tools

| Tool | What it does |
|---|---|
| `search` | Find materials by consumer, spec or trade name |
| `lookup_name` | What a local name means: "21A" in VA, "CA 6" in IL, with band and source |
| `get_material` | Names, bands and properties, optionally for one state |
| `gradation_chart` | Draw a gradation chart (SVG) for chosen bands or states |
| `find_diagram` | Cross sections, true-scale textures and trucks as SVG links |
| `get_terms` | Tons per yard, swell, compaction, angle of repose, with sources |
| `find_standards` | State spec books and other standards, free or paid |
| `list_materials` | Every record, by category |

Every number in a result carries its source. Records are illustrative, not engineering; where a state agency publishes a specification, the published specification prevails. Data is CC BY 4.0: credit "OpenAggregate (openaggregate.org)". The code is MIT.

## In your own code

```js
import { createServer } from '@openaggregate/mcp';
import { createHttpHandler } from '@openaggregate/mcp/http';
```

`createServer({ fetchJson })` returns `{ handle(message) }` for any transport; `createHttpHandler({ fetchJson })` returns a `(Request) => Promise<Response>` for Workers, Deno or Bun.
