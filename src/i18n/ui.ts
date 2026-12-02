import { defaultLang, type Lang } from './config';

// Interface strings: short, fixed text that is not content.
// Every key must exist in zh; en may leave a key out and fall back to zh.
export const ui = {
    zh: {
        'site.name': '尘与辉光',
        'site.description': '尘与辉光档案库。',
        'home.status': '档案库重建中',
        'home.legacy': '访问旧版档案',
    },
    en: {
        'site.name': 'Dust et Lumina',
        'site.description': 'The Dust et Lumina archive.',
        'home.status': 'Archive under reconstruction',
        'home.legacy': 'Access legacy archive',
    },
} as const;

export type UiKey = keyof (typeof ui)[typeof defaultLang];

// Returns a t() function bound to one language.
export function useTranslations(lang: Lang) {
    return function t(key: UiKey): string {
        return (ui[lang] as Record<string, string>)[key] ?? ui[defaultLang][key];
    };
}