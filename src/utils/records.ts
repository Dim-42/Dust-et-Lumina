// Helpers for the records collection: group the per-language files of each
// story, sort the stories, and find neighbours for previous / next links.
import { getCollection, type CollectionEntry } from 'astro:content';
import { langs, type Lang } from '../i18n/config';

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

// 2026-12-03 -> "2026.12.03", the archive date format used across the site.
export function formatDate(date: Date): string {
    return date.toISOString().slice(0, 10).replaceAll('-', '.');
}