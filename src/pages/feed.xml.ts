import type { APIRoute } from 'astro';
import { site as brand } from '../config/site';

export const GET: APIRoute = ({ site }) => {
  const title = brand.name.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <id>${site}</id>
  <title>${title}</title>
  <updated>2026-12-01T00:00:00Z</updated>
  <link rel="self" href="${new URL('feed.xml', site)}"/>
  <link rel="alternate" href="${site}"/>
  <author><name>${title}</name></author>
</feed>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' } });
};
