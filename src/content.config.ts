import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { collectionNames, repositoryPattern, slugPattern, type Collection } from './lib/content-model';
import { solverRevision as nematicSolverRevision } from './lib/nematic/model';

const text = z.string().trim().min(1);
const slug = z.string().regex(slugPattern, 'Use lowercase kebab-case');
const httpsUrl = z.url().refine((url) => new URL(url).protocol === 'https:', 'Use an HTTPS URL');
const reference = z.object({ title: text, url: httpsUrl });
const related = z.object({ collection: z.enum(collectionNames), slug });

const common = z.object({
  title: text,
  summary: text,
  slug: slug.optional(),
  tags: z.array(text).default([]),
  publishedAt: z.iso.date(),
  updatedAt: z.iso.date().optional(),
  references: z.array(reference).default([]),
  related: z.array(related).default([]),
  draft: z.boolean().default(true),
});

function files(collection: Collection) {
  return glob({
    base: './src/content',
    pattern: `${collection}/*.{md,mdx}`,
    // Keep the filename as the loader ID so the build can detect duplicate public slugs.
    generateId: ({ entry }) => entry.slice(collection.length + 1).replace(/\.(?:md|mdx)$/, ''),
  });
}

export const collections = {
  experiments: defineCollection({
    loader: files('experiments'),
    schema: common.extend({
      demo: slug,
      source: httpsUrl,
      modelRevision: text,
      solverRevision: text,
      units: text,
      presets: z.array(slug).min(1),
      seedPolicy: text.optional(),
    }).refine(({ demo, solverRevision }) => demo !== 'nematic-defects' || solverRevision === nematicSolverRevision, {
      path: ['solverRevision'],
      message: 'The nematic experiment revision must match the solver revision.',
    }),
  }),
  notebooks: defineCollection({
    loader: files('notebooks'),
    schema: common.extend({
      reproducibility: text,
      source: httpsUrl,
      data: z.array(reference).default([]),
      environment: text.optional(),
      revision: text.optional(),
    }),
  }),
  foundations: defineCollection({
    loader: files('foundations'),
    schema: common.extend({ topic: text.optional() }),
  }),
  projects: defineCollection({
    loader: files('projects'),
    schema: common.extend({
      repository: z.string().regex(repositoryPattern),
      license: text,
      attribution: text,
      status: text.optional(),
    }),
  }),
  articles: defineCollection({
    loader: files('articles'),
    schema: common.extend({
      project: slug.optional(),
      examples: z.array(reference).default([]),
      testedVersions: z.array(text).default([]),
    }),
  }),
  benchmarks: defineCollection({
    loader: files('benchmarks'),
    schema: common.extend({
      project: slug,
      measuredAt: z.iso.date().optional(),
      provenance: z.enum(['source-reported', 'independently-reproduced']),
      setup: text,
      metrics: z.array(text).min(1),
      source: httpsUrl,
      artifacts: z.array(reference).default([]),
    }),
  }),
};
