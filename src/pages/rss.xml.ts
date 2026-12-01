import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { site as brand } from '../config/site';
import { getPublishedEntries, hrefFor } from '../lib/published';

export const GET: APIRoute = async ({ site }) => rss({
  title: brand.name,
  description: brand.description,
  site: site!,
  items: (await getPublishedEntries()).map((entry) => ({
    title: entry.data.title,
    description: entry.data.summary,
    pubDate: new Date(entry.data.publishedAt),
    link: hrefFor(entry),
  })),
});
