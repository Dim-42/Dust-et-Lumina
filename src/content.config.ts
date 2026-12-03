// Content collections: where each kind of content lives and what its
// frontmatter must contain. Astro checks every file against the schema at
// build time, so a missing title or a typo in a date fails the build.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Records (stories). One folder per story, one file per language:
//     src/content/records/<slug>/zh.md
//     src/content/records/<slug>/en.md
// The entry id becomes "<slug>/zh" or "<slug>/en".
const records = defineCollection({
    loader: glob({ pattern: '*/{zh,en}.md', base: './src/content/records' }),
    schema: z.object({
        title: z.string(),
        no: z.string().optional(),            // archive number, e.g. "R-001"
        date: z.coerce.date(),                // in-world or publication date, YYYY-MM-DD
        summary: z.string().optional(),       // one or two sentences for the list page
        layout: z.enum(['default']).default('default'),   // which reading layout to use
        draft: z.boolean().default(false),    // true: skipped in the build
    }),
});

export const collections = { records };