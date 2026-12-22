// Deployed only on the HTTP route. HTTPS continues to use the static assets
// Worker directly, including its existing /mcp handler.
export default {
  fetch(request) {
    const url = new URL(request.url);
    if (url.protocol !== 'http:' || url.host !== 'openaggregate.org') {
      return new Response('Unknown route', { status: 404 });
    }
    url.protocol = 'https:';
    return Response.redirect(url.href, 308);
  },
};
