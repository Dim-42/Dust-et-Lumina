// Cross-references between works, intel, gallery entries, events and entities.
//
// A reference is written "<collection>/<slug>" in a `related` list, e.g.
// "personnel/celysia-darnell" or "records/embers-ablaze". This file
//     checks that every reference on the site points to something that exists
//         (a wrong one stops the build and names the file it is in),
//     turns references into links with the right title and language,
//     finds backlinks: everything whose `related` list mentions a given item.
//
// The format of a reference is checked earlier, by the schema in src/content.config.ts.
import type { Lang } from '../i18n/config';
import { entityKeys, type RefCollection } from '../config/entities';
import { getWorks, workHref } from './records';
import { getEntities, entityHref } from './entities';
import { pick, textLang, type Versions } from './versions';
import { getIntel, intelHref } from './intel';
import { getGallery, galleryHref } from './gallery';
import { getEvents, eventHref } from './chronology';

// One item that can be referenced, with what a link to it needs.
interface RefItem {
    ref: string;                                    // "personnel/celysia-darnell"
    collection: RefCollection;
    versions: Versions<{ id: string; data: { title: string; related: string[] } }>;
    href: (lang: Lang) => string;
    file?: string;                                  // source file for error messages, when it is not <id>.md
    sortKey?: number;                               // order among backlinks of its collection (events: year); else by title
}

// A resolved reference, ready to render as a link.
export interface RefLink {
    ref: string;
    collection: RefCollection;
    href: string;
    title: string;
    lang: string;                                   // html lang of the title
}

// Builds the index of everything that can be referenced, and checks every
// `related` list on the site against it. Runs per page; the site is small
// enough that this costs a few milliseconds, and it never goes stale in dev.
async function getIndex(): Promise<Map<string, RefItem>> {
    const index = new Map<string, RefItem>();

    for (const work of await getWorks()) {
        index.set(`records/${work.slug}`, {
            ref: `records/${work.slug}`,
            collection: 'records',
            versions: work.versions,
            href: (lang) => workHref(lang, work),
        });
    }

    for (const item of await getIntel()) {
        index.set(`intel/${item.slug}`, {
            ref: `intel/${item.slug}`,
            collection: 'intel',
            versions: item.versions,
            href: (lang) => intelHref(lang, item),
        });
    }

    for (const item of await getGallery()) {
        index.set(`gallery/${item.slug}`, {
            ref: `gallery/${item.slug}`,
            collection: 'gallery',
            versions: item.versions,
            href: (lang) => galleryHref(lang, item),
            file: `src/content/gallery/${item.slug}.yaml`,
        });
    }

    for (const event of await getEvents()) {
        index.set(`chronology/${event.id}`, {
            ref: `chronology/${event.id}`,
            collection: 'chronology',
            versions: event.versions,
            href: (lang) => eventHref(lang, event),
            file: `src/content/chronology/events.yaml (event "${event.id}")`,
            sortKey: event.data.year,
        });
    }

    for (const section of entityKeys) {
        for (const entity of await getEntities(section)) {
            index.set(`${section}/${entity.slug}`, {
                ref: `${section}/${entity.slug}`,
                collection: section,
                versions: entity.versions,
                href: (lang) => entityHref(lang, entity),
            });
        }
    }

    // Every reference in every language version must point to an existing item.
    for (const item of index.values()) {
        for (const entry of Object.values(item.versions)) {
            const file = item.file ?? `src/content/${item.collection}/${entry!.id}.md`;
            for (const ref of entry!.data.related) {
                if (ref === item.ref) {
                    throw new Error(`[refs] ${file}: "${ref}" refers to itself`);
                }
                if (!index.has(ref)) {
                    throw new Error(`[refs] ${file}: "${ref}" does not exist (or is a draft)`);
                }
            }
        }
    }
    return index;
}

function toLink(item: RefItem, lang: Lang): RefLink {
    const entry = pick(item.versions, lang);
    return { ref: item.ref, collection: item.collection, href: item.href(lang), title: entry.data.title, lang: textLang(entry) };
}

// The items a `related` list points to, in the order written.
export async function resolveRefs(refs: string[], lang: Lang): Promise<RefLink[]> {
    const index = await getIndex();
    return refs.map((ref) => toLink(index.get(ref)!, lang));
}

// Everything whose `related` list (in the page's language version, or the
// version shown instead) mentions `ref`. Sorted by collection, then by time
// for events and by title for everything else.
export async function getBacklinks(ref: string, lang: Lang): Promise<RefLink[]> {
    const index = await getIndex();
    const found = [...index.values()]
        .filter((item) => pick(item.versions, lang).data.related.includes(ref))
        .map((item) => ({ item, link: toLink(item, lang) }));
    return found
        .sort((a, b) =>
            a.item.collection.localeCompare(b.item.collection) ||
            (a.item.sortKey ?? 0) - (b.item.sortKey ?? 0) ||
            a.link.title.localeCompare(b.link.title))
        .map(({ link }) => link);
}

// Groups links by collection, keeping the order in which collections first appear.
export function groupLinks(links: RefLink[]): { collection: RefCollection; links: RefLink[] }[] {
    const groups = new Map<RefCollection, RefLink[]>();
    for (const link of links) {
        if (!groups.has(link.collection)) groups.set(link.collection, []);
        groups.get(link.collection)!.push(link);
    }
    return [...groups].map(([collection, links]) => ({ collection, links }));
}