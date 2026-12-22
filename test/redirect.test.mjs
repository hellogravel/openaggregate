import test from 'node:test';
import assert from 'node:assert/strict';
import redirect from '../worker/redirect.js';

test('HTTP redirects preserve paths, queries and method semantics on the production host', () => {
  for (const path of ['/', '/materials/quarry-spalls/?x=1&x=2', '/a%20b/', '//example.org/path', '/api/v1/', '/mcp']) {
    const request = new Request('http://openaggregate.org' + path, { method: path === '/mcp' ? 'POST' : 'GET' });
    const res = redirect.fetch(request);
    assert.equal(res.status, 308);
    assert.equal(res.headers.get('location'), 'https://openaggregate.org' + path);
  }
});

test('no redirect loop on HTTPS and no host reflection', () => {
  for (const url of ['https://openaggregate.org/', 'http://example.org/']) {
    assert.equal(redirect.fetch(new Request(url)).status, 404);
  }
});
