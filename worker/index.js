// openaggregate.org Worker. Static assets (the site and /api/v1/) are served by Cloudflare
// without running this script; only /mcp reaches it (run_worker_first in wrangler.jsonc).
// The MCP server reads the same static API files through the ASSETS binding. MIT licensed.
import { createHttpHandler } from '../packages/mcp/src/http.js';

const API_ORIGIN = 'https://openaggregate.org';
let handler;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/mcp' || url.pathname === '/mcp/') {
      handler ??= createHttpHandler({
        async fetchJson(path) {
          const res = await env.ASSETS.fetch(new Request(`${API_ORIGIN}/api/v1/${path}`));
          if (res.status === 404) return null;
          if (!res.ok) throw new Error(`${res.status} reading /api/v1/${path}`);
          return res.json();
        },
      });
      return handler(request);
    }
    return env.ASSETS.fetch(request);
  },
};
