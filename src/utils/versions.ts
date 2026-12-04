// Language versions: every work, chapter and entity has one file per language
// ("<folder>/zh.md", "<folder>/en.md"). These helpers group those files by
// folder, pick the right language and tell whether a translation exists.
// Shared by src/utils/records.ts and src/utils/entities.ts.
import { htmlLang, langs, type Lang } from '../i18n/config';

// The language versions of one item. Only the languages that exist are set.
export type Versions<E> = Partial<Record<Lang, E>>;

// Splits an entry id into its folder path and language.
// "embers-ablaze/zh"                      -> { path: ["embers-ablaze"], lang: "zh" }
// "embers-ablaze/chapters/01-the-gate/en" -> { path: ["embers-ablaze", "chapters", "01-the-gate"], lang: "en" }
export function splitId(id: string): { path: string[]; lang: Lang } {
    const parts = id.split('/');
    return { path: parts.slice(0, -1), lang: parts.at(-1) as Lang };
}

// The html lang value of the language an entry is written in.
export function textLang(entry: { id: string }): string {
    return htmlLang[splitId(entry.id).lang];
}

// Collects the per-language files of each item under its folder path.
export function groupVersions<E extends { id: string }>(entries: E[]): Map<string, Versions<E>> {
    const groups = new Map<string, Versions<E>>();
    for (const entry of entries) {
        const { path, lang } = splitId(entry.id);
        const key = path.join('/');
        if (!groups.has(key)) groups.set(key, {});
        groups.get(key)![lang] = entry;
    }
    return groups;
}

// The version in the wanted language, or the first language that exists.
export function pick<E>(versions: Versions<E>, lang: Lang): E {
    const entry = versions[lang] ?? langs.map((l) => versions[l]).find((e) => e !== undefined);
    if (!entry) throw new Error('pick(): no language version found');
    return entry;
}

// True when every site language exists (needed for the parallel view).
export function isComplete<E>(versions: Versions<E>): boolean {
    return langs.every((l) => versions[l] !== undefined);
}