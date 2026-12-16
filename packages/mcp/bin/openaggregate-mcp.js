#!/usr/bin/env node
// stdio MCP server for OpenAggregate. Reads newline-delimited JSON-RPC on stdin and answers
// on stdout, fetching data from the public API (override with OPENAGGREGATE_API). MIT licensed.
import { createInterface } from 'node:readline';
import { createServer, DEFAULT_API } from '../src/core.js';

const apiBase = (process.env.OPENAGGREGATE_API || DEFAULT_API).replace(/\/$/, '');
const server = createServer({
  apiBase,
  async fetchJson(path) {
    const res = await fetch(`${apiBase}/${path}`, { headers: { Accept: 'application/json', 'User-Agent': 'openaggregate-mcp/0.1' } });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`${res.status} from ${apiBase}/${path}`);
    return res.json();
  },
});

const send = (msg) => process.stdout.write(JSON.stringify(msg) + '\n');
const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', async (line) => {
  if (!line.trim()) return;
  let msg;
  try {
    msg = JSON.parse(line);
  } catch {
    send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
    return;
  }
  const out = Array.isArray(msg) ? (await Promise.all(msg.map((m) => server.handle(m)))).filter(Boolean) : await server.handle(msg);
  if (out && (!Array.isArray(out) || out.length)) send(out);
});
