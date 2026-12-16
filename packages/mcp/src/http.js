// Streamable HTTP transport (MCP 2025-06-18), stateless: every POST is answered with one
// JSON body; there is no server-initiated stream, so GET returns 405. MIT licensed.
import { createServer, rpcError } from './core.js';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization, Mcp-Session-Id, Mcp-Protocol-Version, Last-Event-ID',
  'Access-Control-Expose-Headers': 'Mcp-Session-Id, Mcp-Protocol-Version',
  'Access-Control-Max-Age': '86400',
};

const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...CORS, ...extra } });

/**
 * @param {{ fetchJson: (path: string) => Promise<any>, apiBase?: string }} deps
 * @returns {(request: Request) => Promise<Response>}
 */
export function createHttpHandler(deps) {
  const server = createServer(deps);
  return async function handleHttp(request) {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (request.method !== 'POST') {
      return json(
        {
          name: 'OpenAggregate MCP server',
          transport: 'streamable-http',
          usage: 'POST JSON-RPC 2.0 messages here from an MCP client. Docs: https://openaggregate.org/connect/',
        },
        405,
        { Allow: 'POST, OPTIONS' },
      );
    }
    let body;
    try {
      body = await request.json();
    } catch {
      return json(rpcError(null, -32700, 'Parse error'), 400);
    }
    const batch = Array.isArray(body);
    const msgs = batch ? body : [body];
    const replies = (await Promise.all(msgs.map((m) => server.handle(m)))).filter(Boolean);
    if (!replies.length) return new Response(null, { status: 202, headers: CORS });
    return json(batch ? replies : replies[0]);
  };
}
