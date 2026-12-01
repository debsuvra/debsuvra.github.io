import { sections, type Branch } from '../config/site';

export const collectionNames = [
  ...sections.science.map(({ slug }) => slug),
  ...sections.engineering.map(({ slug }) => slug),
] as const;

export type Collection = (typeof collectionNames)[number];
export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const repositoryPattern = /^[a-z\d](?:[a-z\d-]{0,38})\/(?!\.\.?$)[a-z\d_.-]{1,100}$/i;

export type EntryRef = { collection: Collection; slug: string };

export function branchFor(collection: Collection): Branch {
  return sections.science.some(({ slug }) => slug === collection) ? 'science' : 'engineering';
}

export function entryUrl({ collection, slug }: EntryRef) {
  return `/${branchFor(collection)}/${collection}/${slug}/`;
}
