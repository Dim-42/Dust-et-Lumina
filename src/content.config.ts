// src/content.config.ts
// Content collections: where each kind of content lives and what its
// frontmatter must contain. Astro checks every file against the schema at
// build time, so a missing title or a typo in a date fails the build.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { recordGroups, workForms, workStatuses } from './config/records';

// Records are split into two collections that share one folder per work:
//
//     src/content/records/<work>/zh.md                         -> works
//     src/content/records/<work>/en.md                         -> works
//     src/content/records/<work>/chapters/<chapter>/zh.md      -> chapters
//     src/content/records/<work>/chapters/<chapter>/en.md      -> chapters
//
// The language comes from the file name. Entry ids keep the folder path:
// "embers-ablaze/zh", "embers-ablaze/chapters/01-the-gate/en".

// Works: one per story. The body is the preface of a serial work,
// or the whole text of a oneshot.
const works = defineCollection({
    loader: glob({ pattern: '*/{zh,en}.md', base: './src/content/records' }),
    schema: ({ image }) => z.object({
        title: z.string(),
        subtitle: z.string().optional(),              // the title in the other language, shown smaller
        summary: z.string().optional(),               // one or two sentences for the records page
        group: z.enum(recordGroups),                  // src/config/records.ts
        form: z.enum(workForms),                      // serial or oneshot
        status: z.enum(workStatuses).default('ongoing'),
        date: z.coerce.date().optional(),             // publication date, mainly for oneshots
        cover: image().optional(),                    // "@images/records/<work>/cover.jpg"
        period: z.object({                            // in-world time span the story covers
            from: z.number(),                         // A.U. year, negative before year 1
            to: z.number().optional(),
            label: z.string().optional(),             // shown as written, e.g. "1531–1539 A.U."
        }).optional(),
        order: z.number().default(0),                 // position on the records page, smallest first
        indexLayout: z.enum(['default']).default('default'),   // table-of-contents layout (serial)
        layout: z.enum(['default']).default('default'),        // reading layout (oneshot)
        draft: z.boolean().default(false),            // true: skipped in the build
    }),
});

// Chapters: one folder per chapter (or part of a chapter) inside a work.
const chapters = defineCollection({
    loader: glob({ pattern: '*/chapters/*/{zh,en}.md', base: './src/content/records' }),
    schema: z.object({
        title: z.string(),
        no: z.string(),                               // shown label: "01", "07 上", "Interlude"
        order: z.number(),                            // sort key inside the work, e.g. 7.1 for "07 上"
        summary: z.string().optional(),
        date: z.coerce.date().optional(),             // publication date
        layout: z.enum(['default']).default('default'),   // reading layout
        draft: z.boolean().default(false),
    }),
});

export const collections = { works, chapters };