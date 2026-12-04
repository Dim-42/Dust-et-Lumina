// Helpers for the intel section: group the per-language files of each item,
// sort the items and build links.
import { getCollection, type CollectionEntry } from 'astro:content';
import { langs, type Lang } from '../i18n/config';
import { url } from './url';
import { groupVersions, pick, type Versions } from './versions';

export type IntelEntry = CollectionEntry<'intel'>;

export interface IntelItem {
    slug: string;                       // folder name, e.g. "aldwych-transcript"
    versions: Versions<IntelEntry>;
}

// All intel items, drafts left out. Sorted by `serial` (numbers inside it
// compare as numbers, so INT-9 comes before INT-10); items without a serial
// come last, by folder name.
export async function getIntel(): Promise<IntelItem[]> {
    const entries = await getCollection('intel', (e) => !e.data.draft);
    const serial = (item: IntelItem) => pick(item.versions, langs[0]).data.serial;

    return [...groupVersions(entries)]
        .map(([slug, versions]) => ({ slug, versions }))
        .sort((a, b) => {
            const sa = serial(a);
            const sb = serial(b);
            if (sa && sb) return sa.localeCompare(sb, 'en', { numeric: true }) || a.slug.localeCompare(b.slug);
            if (sa || sb) return sa ? -1 : 1;
            return a.slug.localeCompare(b.slug);
        });
}

// /zh/intel/
export function intelIndexHref(lang: Lang): string {
    return url(`${lang}/intel/`);
}

// /zh/intel/<slug>/
export function intelHref(lang: Lang, item: { slug: string }): string {
    return url(`${lang}/intel/${item.slug}/`);
}