// src/content.config.ts
// Content collections: where each kind of content lives and what its
// frontmatter must contain. Astro checks every file against the schema at
// build time, so a missing title or a typo in a date fails the build.
import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { recordGroups, workForms, workStatuses, chapterMedia } from './config/records';
import { entitySections, refCollections, type EntitySection } from './config/entities';
import { intelKinds} from './config/intel';
import { galleryKinds } from './config/gallery';
import { eraKeys, eventScopes, eventTags } from './config/chronology';

// ---------- Shared fields ----------

// Cross-references: "<collection>/<slug>", e.g. "personnel/celysia-darnell".
// The format is checked here; that the target exists is checked when the
// site is built (src/utils/refs.ts), because a schema cannot see other files.
const refPattern = new RegExp(`^(${refCollections.join('|')})/[a-z0-9][a-z0-9-]*$`);
const related = z
    .array(z.string().regex(refPattern, `use "<collection>/<slug>", where collection is one of: ${refCollections.join(', ')}`))
    .default([]);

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
// or the whole text of a oneshot (or, for a comic oneshot, a note after the pages).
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
        medium: z.enum(chapterMedia).default('text'), // oneshot only: text, or comic with `pages`
        pages: z.array(image()).default([]),          // oneshot comic pages in reading order: "@images/records/<work>/01.jpg"
        related,
        indexLayout: z.enum(['default']).default('default'),   // table-of-contents layout (serial)
        layout: z.enum(['default']).default('default'),        // reading layout (text oneshot)
        draft: z.boolean().default(false),            // true: skipped in the build
    }).refine((data) => data.medium !== 'comic' || data.form === 'oneshot', {
        message: 'only a oneshot work can be a comic; for a serial, set `medium: comic` on its chapters',
        path: ['medium'],
    }).refine((data) => data.medium !== 'comic' || data.pages.length > 0, {
        message: 'a comic work needs at least one image in `pages`',
        path: ['pages'],
    }),
});

// Chapters: one folder per chapter (or part of a chapter) inside a work.
const chapters = defineCollection({
    loader: glob({ pattern: '*/chapters/*/{zh,en}.md', base: './src/content/records' }),
    schema: ({ image }) => z.object({
        title: z.string(),
        no: z.string(),                               // shown label: "01", "07 上", "Interlude"
        order: z.number(),                            // sort key inside the work, e.g. 7.1 for "07 上"
        summary: z.string().optional(),
        date: z.coerce.date().optional(),             // publication date
        medium: z.enum(chapterMedia).default('text'), // src/config/records.ts
        pages: z.array(image()).default([]),          // comic pages in reading order: "@images/records/<work>/<chapter>/01.jpg"
        layout: z.enum(['default']).default('default'),   // reading layout for text chapters
        draft: z.boolean().default(false),
    }).refine((data) => data.medium !== 'comic' || data.pages.length > 0, {
        message: 'a comic chapter needs at least one image in `pages`',
        path: ['pages'],
    }),
});

// ---------- Intel ----------
// The intel archive: small in-world pieces (reports, excerpts, transcripts,
// messages, objects), collected like items in a game. One folder per item:
//     src/content/intel/<slug>/zh.md
//     src/content/intel/<slug>/en.md
// The body is the text of the piece itself, or the description of an object.
const intel = defineCollection({
    loader: glob({ pattern: '*/{zh,en}.md', base: './src/content/intel' }),
    schema: ({ image }) => z.object({
        title: z.string(),
        subtitle: z.string().optional(),              // the title in the other language, shown smaller
        summary: z.string().optional(),               // one line for the list page
        kind: z.enum(intelKinds),                     // src/config/intel.ts
        serial: z.string().optional(),                // archive number, e.g. "INT-0042"; also the sort key
        inWorldDate: z.string().optional(),           // shown as written, e.g. "1531-11-25 A.U."
        source: z.string().optional(),                // in-world author, issuer or origin
        access: z.string().optional(),                // display-only clearance label, no real gating
        images: z.array(image()).default([]),         // photos, scans: "@images/intel/<slug>.jpg"
        related,                                      // e.g. ["personnel/celysia-darnell"]
        layout: z.enum(['default']).default('default'),   // detail layout, see [slug].astro
        draft: z.boolean().default(false),
    }),
});

// ---------- Gallery ----------
// One YAML file per image that appears in the gallery:
//     src/content/gallery/<slug>.yaml
// The image itself lives in the central library (src/assets/images/) and may
// also be used elsewhere, e.g. as a chapter illustration. Short text fields
// hold both languages: `title: { zh: 前景, en: Foreground }`.
const bilingual = z
    .object({ zh: z.string().optional(), en: z.string().optional() })
    .refine((value) => value.zh || value.en, { message: 'write at least one of zh / en' });

const gallery = defineCollection({
    loader: glob({ pattern: '*.yaml', base: './src/content/gallery' }),
    schema: ({ image }) => z.object({
        image: image(),                               // "@images/gallery/<slug>.jpg" or any image in the library
        title: bilingual,
        caption: bilingual.optional(),                // a sentence or two under the image
        kind: z.enum(galleryKinds),                   // src/config/gallery.ts
        date: z.coerce.date(),                        // when it was made; newest first in the gallery
        related,                                      // e.g. ["records/embers-ablaze", "personnel/celysia-darnell"]
        draft: z.boolean().default(false),
    }),
});

// ---------- Chronology ----------
// Every event of the timeline in one YAML list, written roughly in time order:
//     src/content/chronology/events.yaml
// Each event is one item of the list. Its `id` names it in links
// ("chronology/<id>") and in the page address (#<id>), so it never changes once
// published. Events have no pages of their own: `page` points to the page
// that tells the event in full (an encyclopedia entry, a record ...), and the
// event's title on the timeline links there; `related` lists everything else. The timeline sorts by `era` first, then by `year`, so the order
// in the file only decides between events of the same year.
// If the file grows too long, it can later be split by era without changing any field.
const events = defineCollection({
    loader: file('src/content/chronology/events.yaml'),
    schema: z.object({
        id: z.string().regex(/^[a-z0-9][a-z0-9-]*$/, 'use lowercase letters, digits and hyphens, e.g. "frontier-war-begins"'),
        era: z.enum(eraKeys),                         // src/config/chronology.ts
        year: z.number(),                             // sort key: A.U. year, negative before year 1; 1532.0126 = 1532-01-26
        date: z.string().optional(),                  // shown as written instead of the year, e.g. "1532-01-26 A.U.", "c. 2000 B.U.", "▇▇▇"
        scope: z.enum(eventScopes),                   // galaxy, regional or personal
        tags: z.array(z.enum(eventTags)).default([]), // topics, src/config/chronology.ts
        title: bilingual,
        summary: bilingual.optional(),                // a sentence or two under the title
        page: z.string().regex(refPattern).optional() // the event's own page: the title links there, e.g. "encyclopedia/frontier-war"
            .refine((ref) => !ref?.startsWith('chronology/'), { message: 'page must be a page of another section, not an event' }),
        related,                                      // other content it touches, e.g. ["personnel/celysia-darnell"]
        draft: z.boolean().default(false),
    }),
});

// ---------- Standalone pages ----------
// Pages that are not part of a section, e.g. About. One folder per page:
//     src/content/pages/<page>/zh.md, en.md
// Each page also needs a route file, e.g. src/pages/[lang]/about.astro.
const pages = defineCollection({
    loader: glob({ pattern: '*/{zh,en}.md', base: './src/content/pages' }),
    schema: z.object({
        title: z.string(),
        subtitle: z.string().optional(),              // the title in the other language
        summary: z.string().optional(),               // used as the page description
    }),
});

// ---------- Entity sections ----------
// Personnel, factions, atlas and encyclopedia share one structure. Each has its
// own folder, one folder per entry and one file per language:
//     src/content/<section>/<slug>/zh.md
//     src/content/<section>/<slug>/en.md
// The list of entity sections and their categories is in src/config/entities.ts.

// `category` must be one of the section's categories (or left out).
function categoryField(section: EntitySection) {
    const list: readonly string[] = entitySections[section].categories;
    return z.string().optional().refine((value) => value === undefined || list.includes(value), {
        message: list.length
            ? `category must be one of: ${list.join(', ')} (src/config/entities.ts)`
            : `${section} has no categories (src/config/entities.ts)`,
    });
}

function entityCollection(section: EntitySection) {
    return defineCollection({
        loader: glob({ pattern: '*/{zh,en}.md', base: `./src/content/${section}` }),
        schema: ({ image }) => z.object({
            title: z.string(),
            subtitle: z.string().optional(),          // the name in the other language, shown smaller
            summary: z.string().optional(),           // one or two sentences for the list page
            category: categoryField(section),         // group on the list page
            portrait: image().optional(),             // portrait, emblem or map: "@images/<section>/<slug>.jpg"
            facts: z.array(z.object({                 // the key / value card at the top of the page
                label: z.string(),
                value: z.string(),
            })).default([]),
            access: z.string().optional(),            // display-only clearance label, no real gating
            related,                                  // e.g. ["factions/turris-grisea"]
            order: z.number().default(0),             // position inside its category, smallest first
            draft: z.boolean().default(false),
        }),
    });
}

const personnel = entityCollection('personnel');
const factions = entityCollection('factions');
const atlas = entityCollection('atlas');
const encyclopedia = entityCollection('encyclopedia');

export const collections = { works, chapters, intel, gallery, events, personnel, factions, atlas, encyclopedia, pages };
