import type { APIRoute } from 'astro';
import { site as brand } from '../config/site';
import { getPublishedEntries, hrefFor } from '../lib/published';

const xmlEscape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const atMidnight = (date: string) => `${date}T00:00:00Z`;

export const GET: APIRoute = async ({ site }) => {
  const entries = await getPublishedEntries();
  const updated = entries.map(({ data }) => data.updatedAt ?? data.publishedAt).sort().at(-1) ?? '2026-12-01';
  const title = xmlEscape(brand.name);
  const items = entries.map((entry) => {
    const url = new URL(hrefFor(entry), site).href;
    return `  <entry>
    <id>${xmlEscape(url)}</id>
    <link href="${xmlEscape(url)}"/>
    <title>${xmlEscape(entry.data.title)}</title>
    <summary>${xmlEscape(entry.data.summary)}</summary>
    <published>${atMidnight(entry.data.publishedAt)}</published>
    <updated>${atMidnight(entry.data.updatedAt ?? entry.data.publishedAt)}</updated>
  </entry>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <id>${site}</id>
  <title>${title}</title>
  <updated>${atMidnight(updated)}</updated>
  <link rel="self" href="${new URL('feed.xml', site)}"/>
  <link rel="alternate" href="${site}"/>
  <author><name>${title}</name></author>
${items.join('\n')}
</feed>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' } });
};
