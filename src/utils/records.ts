// Helpers for the records collection: group the per-language files of each
// story, sort the stories, and find neighbours for previous / next links.
import { getCollection, type CollectionEntry } from 'astro:content';
import { htmlLang, langs, type Lang } from '../i18n/config';
import { url } from './url';

export type RecordEntry = CollectionEntry<'records'>;

export interface Story {
    slug: string;
    entries: Partial<Record<Lang, RecordEntry>>;   // only the languages that exist
}

// "sample-01/zh" -> { slug: "sample-01", lang: "zh" }
export function splitId(id: string): { slug: string; lang: Lang } {
    const [slug, lang] = id.split('/');
    return { slug, lang: lang as Lang };
}

// All stories, oldest first, each with the languages it has.
export async function getStories(): Promise<Story[]> {
    const all = await getCollection('records', (e) => !e.data.draft);
    const bySlug = new Map<string, Story>();

    for (const entry of all) {
        const { slug, lang } = splitId(entry.id);
        if (!bySlug.has(slug)) bySlug.set(slug, { slug, entries: {} });
        bySlug.get(slug)!.entries[lang] = entry;
    }

    return [...bySlug.values()].sort((a, b) => {
        const da = anyEntry(a).data.date.getTime();
        const db = anyEntry(b).data.date.getTime();
        return da - db || a.slug.localeCompare(b.slug);
    });
}

// The entry in the wanted language, or the first language that exists.
export function pickEntry(story: Story, lang: Lang): RecordEntry {
    return story.entries[lang] ?? anyEntry(story);
}

function anyEntry(story: Story): RecordEntry {
    for (const l of langs) {
        const e = story.entries[l];
        if (e) return e;
    }
    throw new Error(`Story ${story.slug} has no entries`);
}

// True when the story exists in every site language (needed for parallel view).
export function isComplete(story: Story): boolean {
    return langs.every((l) => story.entries[l]);
}

// One previous / next link, as RecordPager shows it.
export interface PagerLink {
    href: string;
    title: string;
    lang: string;           // html lang of the title, which may differ from the page
    single?: boolean;       // true: a parallel page links to a story that has no parallel view
}

// Builds the pager link to a neighbouring story. In parallel mode it stays
// in parallel mode when the neighbour has both languages, and falls back to
// the neighbour's normal reading page when it does not.
export function pagerLink(story: Story | undefined, lang: Lang, mode: 'single' | 'parallel' = 'single'): PagerLink | undefined {
    if (!story) return undefined;
    const entry = pickEntry(story, lang);
    const parallel = mode === 'parallel' && isComplete(story);
    return {
        href: url(`${lang}/records/${story.slug}/${parallel ? 'parallel/' : ''}`),
        title: entry.data.title,
        lang: htmlLang[splitId(entry.id).lang],
        single: mode === 'parallel' && !parallel,
    };
}

// 2026-12-03 -> "2026.12.03", the archive date format used across the site.
export function formatDate(date: Date): string {
    return date.toISOString().slice(0, 10).replaceAll('-', '.');
}