// src/utils/records.ts
// Helpers for the records section: works (one per story) and their chapters.
// Each work and each chapter has one file per language. These helpers group
// those files, sort them, pick the right language and build links between pages.
import { getCollection, type CollectionEntry } from 'astro:content';
import { langs, type Lang } from '../i18n/config';
import { url } from './url';
import { groupVersions, pick, isComplete, textLang, type Versions } from './versions';

export type WorkEntry = CollectionEntry<'works'>;
export type ChapterEntry = CollectionEntry<'chapters'>;

// The language versions of one work or chapter. Only the languages that exist are set.
// The language helpers used to live here; they are shared now. Re-exported so
// pages can keep importing them from this file.
export { splitId, textLang, pick, isComplete, type Versions } from './versions';

export interface Chapter {
    slug: string;                       // folder name, e.g. "01-the-gate"
    versions: Versions<ChapterEntry>;
}

export interface Work {
    slug: string;                       // folder name, e.g. "embers-ablaze"
    versions: Versions<WorkEntry>;
    chapters: Chapter[];                // sorted by `order`; empty for oneshots and upcoming works
}

// All works with their chapters. Works are sorted by `order`, then by folder name;
// chapters by their own `order`. Drafts are left out.
export async function getWorks(): Promise<Work[]> {
    const workGroups = groupVersions(await getCollection('works', (e) => !e.data.draft));
    const chapterGroups = groupVersions(await getCollection('chapters', (e) => !e.data.draft));

    const works: Work[] = [...workGroups].map(([slug, versions]) => ({ slug, versions, chapters: [] }));
    const bySlug = new Map(works.map((w) => [w.slug, w]));

    for (const [key, versions] of chapterGroups) {
        const [workSlug, , chapterSlug] = key.split('/');     // "<work>/chapters/<chapter>"
        const work = bySlug.get(workSlug);
        if (!work) {
            console.warn(`[records] chapter "${key}" has no work file (or its work is a draft), skipped`);
            continue;
        }
        work.chapters.push({ slug: chapterSlug, versions });
    }

    const order = (v: Versions<WorkEntry | ChapterEntry>) => pick(v, langs[0]).data.order;
    for (const work of works) {
        work.chapters.sort((a, b) => order(a.versions) - order(b.versions) || a.slug.localeCompare(b.slug));
    }
    return works.sort((a, b) => order(a.versions) - order(b.versions) || a.slug.localeCompare(b.slug));
}

// ---------- Links ----------

export type View = 'single' | 'parallel';

// /zh/records/
export function recordsHref(lang: Lang): string {
    return url(`${lang}/records/`);
}

// /zh/records/<work>/  or  /zh/records/<work>/parallel/ (oneshots only)
export function workHref(lang: Lang, work: Work, view: View = 'single'): string {
    return url(`${lang}/records/${work.slug}/${view === 'parallel' ? 'parallel/' : ''}`);
}

// /zh/records/<work>/<chapter>/  or  .../<chapter>/parallel/
export function chapterHref(lang: Lang, work: Work, chapter: Chapter, view: View = 'single'): string {
    return url(`${lang}/records/${work.slug}/${chapter.slug}/${view === 'parallel' ? 'parallel/' : ''}`);
}

// One previous / next link, as RecordPager shows it.
export interface PagerLink {
    href: string;
    title: string;
    lang: string;           // html lang of the title, which may differ from the page
    single?: boolean;       // true: a parallel page links to a chapter that has no parallel view
}

// The work a chapter belongs to, shown as a link above the chapter title.
export interface WorkLink {
    title: string;
    href: string;
    lang: string;           // html lang of the work title
}

export function workLink(work: Work, lang: Lang): WorkLink {
    const entry = pick(work.versions, lang);
    return { title: entry.data.title, href: workHref(lang, work), lang: textLang(entry) };
}

// True when a chapter has a parallel page: a text chapter that exists in
// every language. Comic chapters never do.
export function hasParallel(chapter: Chapter): boolean {
    return isComplete(chapter.versions)
        && Object.values(chapter.versions).every((entry) => entry!.data.medium === 'text');
}

// True when a oneshot work has a parallel page: a text oneshot that exists in
// every language. Serial works have parallel pages per chapter instead.
export function hasWorkParallel(work: Work): boolean {
    return isComplete(work.versions)
        && Object.values(work.versions).every((entry) => entry!.data.form === 'oneshot' && entry!.data.medium === 'text');
}

// The pager link to a neighbouring chapter of the same work. In parallel view
// it stays parallel when the neighbour has both languages, and falls back to
// the neighbour's normal reading page when it does not.
export function pagerLink(work: Work, chapter: Chapter | undefined, lang: Lang, view: View = 'single'): PagerLink | undefined {
    if (!chapter) return undefined;
    const entry = pick(chapter.versions, lang);
    const parallel = view === 'parallel' && hasParallel(chapter);
    return {
        href: chapterHref(lang, work, chapter, parallel ? 'parallel' : 'single'),
        title: entry.data.title,
        lang: textLang(entry),
        single: view === 'parallel' && !parallel,
    };
}

// 2026-12-03 -> "2026.12.03", the archive date format used across the site.
export function formatDate(date: Date): string {
    return date.toISOString().slice(0, 10).replaceAll('-', '.');
}