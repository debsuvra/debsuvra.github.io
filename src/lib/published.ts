import { getCollection, type CollectionEntry } from 'astro:content';
import { collectionNames, entryUrl, slugPattern, type Collection, type EntryRef } from './content-model';

export type PublishedEntry = CollectionEntry<Collection>;

export function entryRef(entry: PublishedEntry): EntryRef {
  return { collection: entry.collection, slug: entry.data.slug ?? entry.id };
}

export function hrefFor(entry: PublishedEntry) {
  return entryUrl(entryRef(entry));
}

let catalog: Promise<PublishedEntry[]> | undefined;

export function getPublishedEntries(): Promise<PublishedEntry[]> {
  return import.meta.env.DEV ? loadCatalog() : catalog ??= loadCatalog();
}

async function loadCatalog() {
  const entries = (await Promise.all(collectionNames.map((name) =>
    getCollection(name, ({ data }) => !data.draft)
  ))).flat();
  const routes = new Set<string>();

  for (const entry of entries) {
    const { slug } = entryRef(entry);
    const href = hrefFor(entry);
    if (!slugPattern.test(slug)) throw new Error(`Invalid public slug: ${slug}`);
    if (routes.has(href)) throw new Error(`Duplicate published route: ${href}`);
    if (entry.data.updatedAt && entry.data.updatedAt < entry.data.publishedAt) {
      throw new Error(`updatedAt precedes publishedAt for ${href}`);
    }
    routes.add(href);
  }

  for (const entry of entries) {
    const related = [...entry.data.related];
    if ((entry.collection === 'articles' || entry.collection === 'benchmarks') && entry.data.project) {
      related.push({ collection: 'projects', slug: entry.data.project });
    }

    for (const relation of related) {
      const target = entryUrl(relation);
      if (!routes.has(target)) {
        throw new Error(`Unresolved published relation: ${hrefFor(entry)} points to ${target}`);
      }
    }
  }

  return entries.sort((first, second) =>
    second.data.publishedAt.localeCompare(first.data.publishedAt) || hrefFor(first).localeCompare(hrefFor(second))
  );
}
