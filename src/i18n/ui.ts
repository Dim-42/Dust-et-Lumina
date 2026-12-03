import { defaultLang, type Lang } from './config';

// Interface strings: short, fixed text that is not content.
// Every key must exist in zh; en may leave a key out and fall back to zh.
export const ui = {
    zh: {
        'site.name': '尘与辉光',
        'site.description': '尘与辉光档案库。',
        'site.title': '尘·与·辉·光',
        'site.subtitle': 'Dust·et·Lumina',

        'home.status': '档案库重建中',
        'home.legacy': '访问旧版档案',

        'nav.label': '主导航',
        'nav.records': '故事',
        'nav.personnel': '档案',
        'nav.factions': '势力',
        'nav.atlas': '地理',
        'nav.encyclopedia': '百科',
        'nav.chronology': '历史',

        'nav.records.desc': '阅读主线故事与片段记录',
        'nav.personnel.desc': '人物档案与履历',
        'nav.factions.desc': '组织、机构与阵营',
        'nav.atlas.desc': '星区、行星与地点',
        'nav.encyclopedia.desc': '名词、技术与物种',
        'nav.chronology.desc': '联邦纪年与事件时间线',

        'menu.open': '菜单',
        'menu.close': '关闭',

        'lang.label': '语言',

        'section.wip': '本分区正在重建。',

        'records.empty': '暂无记录。',
        'records.untranslated': '仅英文',
        'record.prev': '上一篇',
        'record.next': '下一篇',
        'record.index': '返回目录',
        'record.pager': '记录翻页',
        'record.untranslated': '本篇暂无中文译本，以下为英文原文。',
        'record.parallel': '双语对照',
        'record.single': '单语阅读',
        'record.noParallel': '暂无双语对照',
        'record.view': '阅读视图',

        'footer.motto': 'Dust et Lumina',
        'footer.legacy': '旧版档案',        
    },
    en: {
        'site.name': 'Dust et Lumina',
        'site.description': 'The Dust et Lumina archive.',
        'site.title': 'Dust·et·Lumina',
        'site.subtitle': '尘·与·辉·光',

        'home.status': 'Archive under reconstruction',
        'home.legacy': 'Access legacy archive',

        'nav.label': 'Main navigation',
        'nav.records': 'Records',
        'nav.personnel': 'Personnel',
        'nav.factions': 'Factions',
        'nav.atlas': 'Atlas',
        'nav.encyclopedia': 'Encyclopedia',
        'nav.chronology': 'Chronology',

        'nav.records.desc': 'Main stories and fragmentary records',
        'nav.personnel.desc': 'Personnel files and service records',
        'nav.factions.desc': 'Organisations, institutions and alliances',
        'nav.atlas.desc': 'Sectors, planets and places',
        'nav.encyclopedia.desc': 'Terms, technology and species',
        'nav.chronology.desc': 'Federal calendar and timeline of events',

        'menu.open': 'Menu',
        'menu.close': 'Close',

        'lang.label': 'Language',

        'section.wip': 'This section is being rebuilt.',

        'records.empty': 'No records yet.',
        'records.untranslated': 'Chinese only',
        'record.prev': 'Previous',
        'record.next': 'Next',
        'record.index': 'Back to index',
        'record.pager': 'Record navigation',
        'record.untranslated': 'This record has no English translation yet. The original Chinese text follows.',
        'record.parallel': 'Parallel text',
        'record.single': 'Single language',
        'record.noParallel': 'No parallel text yet',
        'record.view': 'Reading view',

        'footer.motto': 'Dust et Lumina',
        'footer.legacy': 'Legacy archive',
    },
} as const;

export type UiKey = keyof (typeof ui)[typeof defaultLang];

// Returns a t() function bound to one language.
export function useTranslations(lang: Lang) {
    return function t(key: UiKey): string {
        return (ui[lang] as Record<string, string>)[key] ?? ui[defaultLang][key];
    };
}