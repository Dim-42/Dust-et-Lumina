import { defaultLang, type Lang } from './config';

// Interface strings: short, fixed text that is not content.
// Every key must exist in zh; en may leave a key out and fall back to zh.
// Wayfinding and status labels (*.back, record.prev / next / index,
// work.status.*, chronology.reset, search.all) are English in both languages on purpose,
// like the other mono labels; only their meaning is shared.
export const ui = {
    zh: {
        'site.name': '尘与辉光',
        'site.description': '尘与辉光档案库。',
        'site.title': '尘·与·辉·光',
        'site.subtitle': 'Dust·et·Lumina',

        'home.status': '档案库重建中',

        'nav.label': '主导航',
        'nav.records': '记录',
        'nav.personnel': '档案',
        'nav.factions': '势力',
        'nav.intel': '情报',
        'nav.atlas': '地理',
        'nav.encyclopedia': '百科',
        'nav.chronology': '历史',
        'nav.gallery': '图集',
        'nav.more': 'More',

        'nav.records.desc': '阅读故事与片段',
        'nav.personnel.desc': '人物档案与履历',
        'nav.factions.desc': '组织、机构与阵营',
        'nav.intel.desc': '记录与收集',
        'nav.atlas.desc': '星区、行星与地点',
        'nav.encyclopedia.desc': '名词、技术与物种',
        'nav.chronology.desc': '纪年与事件时间线',
        'nav.gallery.desc': '插图、设定图与立绘',

        'menu.open': '菜单',
        'menu.close': '关闭',

        'lang.label': '语言',

        'section.wip': '本分区正在重建。',

        'records.empty': '暂无记录。',
        'records.untranslated': '仅英文',
        'records.group.story': '正篇',
        'records.group.au': 'AU',

        'work.status.ongoing': 'Ongoing',
        'work.status.complete': 'Complete',
        'work.status.upcoming': 'Upcoming',
        'work.empty': '尚无已公开的章节。',
        'work.back': 'Back to records',

        'intel.empty': '暂无情报。',
        'intel.untranslated': '本条情报暂无中文译本，以下为英文原文。',
        'intel.back': 'Back to intel',
        'intel.kind.report': '报告',
        'intel.kind.excerpt': '摘录',
        'intel.kind.transcript': '记录',
        'intel.kind.message': '通讯',
        'intel.kind.item': '物件',

        'gallery.empty': '暂无图片。',
        'gallery.back': 'Back to gallery',
        'gallery.kind.illustration': '插图',
        'gallery.kind.concept': '设定图',
        'gallery.kind.portrait': '立绘',
        'gallery.kind.cover': '封面',
        'gallery.kind.comic': '漫画',

        'chronology.empty': '暂无事件。',
        'chronology.none': '当前筛选条件下没有事件。',
        'chronology.reset': 'Reset',
        'chronology.scope.galaxy': '宏观',
        'chronology.scope.regional': '地区',
        'chronology.scope.personal': '个人',
        'chronology.tag.politics': '政治',
        'chronology.tag.conflict': '冲突',
        'chronology.tag.founding': '成立',
        'chronology.tag.dissolution': '解散',
        'chronology.tag.technology': '科技',
        'chronology.tag.disaster': '灾难',
        'chronology.tag.life': '生平',

        'era.era-a': '纪元 A',
        'era.era-b': '纪元 B',
        'era.era-c': '纪元 C',
        'era.era-d': '纪元 D',

        'entity.empty': '暂无条目。',
        'entity.untranslated': '本条目暂无中文译本，以下为英文原文。',
        'entity.uncategorised': '其他',
        'entity.back': 'Back to list',

        'category.personnel.core': '核心成员',
        'category.personnel.associate': '关联人物',
        'category.factions.group-a': '分类 A',
        'category.factions.group-b': '分类 B',
        'category.encyclopedia.concepts': '基础设定',
        'category.encyclopedia.standards': '标准化',
        'category.encyclopedia.technology': '科学技术',

        'record.prev': 'Previous chapter',
        'record.next': 'Next chapter',
        'record.index': 'Back to index',
        'record.pager': '记录翻页',
        'record.untranslated': '本篇暂无中文译本，以下为英文原文。',
        'record.parallel': '双语对照',
        'record.single': '单语阅读',
        'record.noParallel': '暂无双语对照',
        'record.view': '阅读视图',

        'footer.motto': 'Dust et Lumina',
        'footer.about': '关于',
        'footer.search': '搜索',

        'page.untranslated': '本页暂无中文版本，以下为英文版本。',

        'notfound.title': '页面不存在',
        'notfound.message': '这个地址没有对应的页面。它可能已经移动，或者链接写错了。',
        'notfound.home': '返回首页',

        'search.title': '搜索',
        'search.placeholder': '输入关键词',
        'search.none': '没有找到结果。',
        'search.all': 'All results',
        'search.unavailable': '搜索只在构建后的网站上可用（npm run build 之后用 npm run preview 预览）。'
    },
    en: {
        'site.name': 'Dust et Lumina',
        'site.description': 'The Dust et Lumina archive.',
        'site.title': 'Dust·et·Lumina',
        'site.subtitle': '尘·与·辉·光',

        'home.status': 'Archive under reconstruction',

        'nav.label': 'Main navigation',
        'nav.records': 'Records',
        'nav.personnel': 'Personnel',
        'nav.factions': 'Factions',
        'nav.intel': 'Intel',
        'nav.atlas': 'Atlas',
        'nav.encyclopedia': 'Encyclopedia',
        'nav.chronology': 'Chronology',
        'nav.gallery': 'Gallery',
        'nav.more': 'More',

        'nav.records.desc': 'Main stories and fragmentary records',
        'nav.personnel.desc': 'Personnel files and service records',
        'nav.factions.desc': 'Organisations, institutions and alliances',
        'nav.intel.desc': 'Records and collected items',
        'nav.atlas.desc': 'Sectors, planets and places',
        'nav.encyclopedia.desc': 'Terms, technology and species',
        'nav.chronology.desc': 'Calendar and timeline of events',
        'nav.gallery.desc': 'Illustrations, concept art and portraits',

        'menu.open': 'Menu',
        'menu.close': 'Close',

        'lang.label': 'Language',

        'section.wip': 'This section is being rebuilt.',

        'intel.empty': 'No intel yet.',
        'intel.untranslated': 'This item has no English translation yet. The original Chinese text follows.',
        'intel.back': 'Back to intel',
        'intel.kind.report': 'Report',
        'intel.kind.excerpt': 'Excerpt',
        'intel.kind.transcript': 'Transcript',
        'intel.kind.message': 'Message',
        'intel.kind.item': 'Item',

        'records.empty': 'No records yet.',
        'records.untranslated': 'Chinese only',
        'records.group.story': 'Canon',
        'records.group.au': 'Alternative Universe',

        'work.status.ongoing': 'Ongoing',
        'work.status.complete': 'Complete',
        'work.status.upcoming': 'Upcoming',
        'work.empty': 'No chapters published yet.',
        'work.back': 'Back to records',

        'gallery.empty': 'No images yet.',
        'gallery.back': 'Back to gallery',
        'gallery.kind.illustration': 'Illustration',
        'gallery.kind.concept': 'Concept art',
        'gallery.kind.portrait': 'Portrait',
        'gallery.kind.cover': 'Cover',
        'gallery.kind.comic': 'Comic',

        'chronology.empty': 'No events yet.',
        'chronology.none': 'No events match the current filters.',
        'chronology.reset': 'Reset',
        'chronology.scope.galaxy': 'Galactic',
        'chronology.scope.regional': 'Regional',
        'chronology.scope.personal': 'Personal',
        'chronology.tag.politics': 'Politics',
        'chronology.tag.conflict': 'Conflict',
        'chronology.tag.founding': 'Founding',
        'chronology.tag.dissolution': 'Dissolution',
        'chronology.tag.technology': 'Technology',
        'chronology.tag.disaster': 'Disaster',
        'chronology.tag.life': 'Life',

        'era.era-a': 'Era A',
        'era.era-b': 'Era B',
        'era.era-c': 'Era C',
        'era.era-d': 'Era D',

        'entity.empty': 'No entries yet.',
        'entity.untranslated': 'This entry has no English translation yet. The original Chinese text follows.',
        'entity.uncategorised': 'Other',
        'entity.back': 'Back to list',

        'category.personnel.core': 'Core members',
        'category.personnel.associate': 'Associates',
        'category.factions.group-a': 'Category A',
        'category.factions.group-b': 'Category B',
        'category.encyclopedia.concepts': 'Core concepts',
        'category.encyclopedia.standards': 'Standards',
        'category.encyclopedia.technology': 'Science and technology',

        'record.prev': 'Previous chapter',
        'record.next': 'Next chapter',
        'record.index': 'Back to index',
        'record.pager': 'Record navigation',
        'record.untranslated': 'This record has no English translation yet. The original Chinese text follows.',
        'record.parallel': 'Parallel text',
        'record.single': 'Single language',
        'record.noParallel': 'No parallel text yet',
        'record.view': 'Reading view',

        'footer.motto': 'Dust et Lumina',
        'footer.about': 'About',
        'footer.search': 'Search',

        'page.untranslated': 'This page has no English version yet. The Chinese version follows.',

        'notfound.title': 'Page not found',
        'notfound.message': 'Nothing lives at this address. It may have moved, or the link may be wrong.',
        'notfound.home': 'Back to home',

        'search.title': 'Search',
        'search.placeholder': 'Type to search',
        'search.none': 'No results.',
        'search.all': 'All results',
        'search.unavailable': 'Search works only on the built site (run npm run build, then npm run preview).'
    },
} as const;

export type UiKey = keyof (typeof ui)[typeof defaultLang];

// Returns a t() function bound to one language.
export function useTranslations(lang: Lang) {
    return function t(key: UiKey): string {
        return (ui[lang] as Record<string, string>)[key] ?? ui[defaultLang][key];
    };
}
