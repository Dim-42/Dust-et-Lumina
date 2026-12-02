// The languages the site is published in. The first key is the default.
export const languages = {
    zh: '中文',
    en: 'English',
} as const;

export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'zh';
export const langs = Object.keys(languages) as Lang[];

// Value for the html lang attribute and hreflang links.
export const htmlLang: Record<Lang, string> = {
    zh: 'zh-Hans',
    en: 'en',
};