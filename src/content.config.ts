import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const cases = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/cases' }),
  schema: z.object({
    lang: z.enum(['en', 'pt']),
    slugKey: z.string(),
    altSlug: z.string(),
    order: z.number(),
    featured: z.boolean().default(false),
    diagramId: z.enum([
      'sap-replication',
      'delta-merge-spot',
      'validation-deletes',
      'sap-doc-gen',
      'genie-governance',
    ]),
    title: z.string(),
    shortTitle: z.string(),
    summary: z.string(),
    seoDescription: z.string(),
    metricHighlight: z.string(),
    stack: z.string(),
    role: z.string(),
    scope: z.string(),
    repoUrl: z.string().url().optional(),
    repoLabel: z.string().optional(),
    diagramCaption: z.string(),
    sidenotes: z.array(
      z.object({
        label: z.string(),
        value: z.string(),
      })
    ),
  }),
});

export const collections = { cases };
