import { UPDATES, updatePath } from '../../data/updates.js';

const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export function GET({ site }) {
  const link = path => escape(new URL(path, site).href);
  const items = UPDATES.map(u => `<item>
    <title>${escape(u.agency + ' · ' + u.title)}</title>
    <link>${link(updatePath(u))}</link>
    <guid>${link(updatePath(u))}</guid>
    <category>${escape(u.kind)}</category>
    <pubDate>${new Date(u.recorded).toUTCString()}</pubDate>
    <description>${escape([u.edition, u.applies, u.summary].join(' '))}</description>
  </item>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>OpenAggregate · Specification updates</title>
  <link>${link('/updates/')}</link>
  <atom:link href="${link('/updates/feed.xml')}" rel="self" type="application/rss+xml"/>
  <description>Changes to aggregate specifications, source editions and material records.</description>
  <language>en-US</language>
  ${items.join('\n  ')}
</channel>
</rss>`, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
