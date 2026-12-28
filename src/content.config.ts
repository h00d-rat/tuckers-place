import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string(),
    summary: z.string(),
    category: z.enum(['Cybersecurity', 'Infrastructure', 'Automation & AI']),
    status: z.enum(['Live', 'Active', 'Staged Blueprint']),
    date: z.string(),
    order: z.number(),
    highlight: z.string(),
    stack: z.array(z.string()),
    metrics: z.array(
      z.object({
        label: z.string(),
        value: z.string(),
      })
    ),
    repoUrl: z.url().optional(),
    liveUrl: z.url().optional(),
  }),
});

export const collections = { projects };
