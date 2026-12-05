// Helpers for the gallery: read the entries, pick the right language of the
// short bilingual fields, and build links.
// Gallery entries are single YAML files with both languages inside, unlike
// the zh.md / en.md folders of the other collections.
import { getCollection, type CollectionEntry } from 'astro:content';
import { langs, type Lang } from '../i18n/config';
import { url } from './url';
import type { Versions } from './versions';
export { localize } from './bilingual';     // moved to bilingual.ts; kept here so existing imports work

export type GalleryEntry = CollectionEntry<'gallery'>;

export interface GalleryItem {
    slug: string;                       // file name without .yaml, e.g. "sample-landscape"
    data: GalleryEntry['data'];
    // The entry seen as language versions (one per language that has a title),
    // so cross-references treat it like every other collection.
    versions: Versions<{ id: string; data: { title: string; related: string[] } }>;
}

// All gallery entries, drafts left out, newest first (then by file name).
export async function getGallery(): Promise<GalleryItem[]> {
    const entries = await getCollection('gallery', (e) => !e.data.draft);
    return entries
        .map((entry) => ({
            slug: entry.id,
            data: entry.data,
            versions: Object.fromEntries(
                langs
                    .filter((l) => entry.data.title[l] !== undefined)
                    .map((l) => [l, { id: `${entry.id}/${l}`, data: { title: entry.data.title[l]!, related: entry.data.related } }])
            ),
        }))
        .sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || a.slug.localeCompare(b.slug));
}

// /zh/gallery/
export function galleryIndexHref(lang: Lang): string {
    return url(`${lang}/gallery/`);
}

// /zh/gallery/<slug>/
export function galleryHref(lang: Lang, item: { slug: string }): string {
    return url(`${lang}/gallery/${item.slug}/`);
}