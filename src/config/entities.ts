// Entity sections: sections whose content is a set of entries that share one
// structure (people, factions, places, terms). Each key here must also be:
//     a section in src/config/sections.ts (navigation and URL),
//     a collection in src/content.config.ts (content folder and schema).
//
// categories: optional groups on the section's list page, in display order.
// An entry's `category` must be one of its section's list; an empty list means
// the section is not grouped. Labels live in src/i18n/ui.ts as
// category.<section>.<key>. All names below are placeholders: rename freely.
export const entitySections = {
    personnel: { categories: ['core', 'associate'] },
    factions: { categories: ['federation', 'independent'] },
    atlas: { categories: [] },
    encyclopedia: { categories: ['concepts', 'standards', 'technology'] },
} as const;

export type EntitySection = keyof typeof entitySections;
export const entityKeys = Object.keys(entitySections) as EntitySection[];

export function isEntitySection(key: string): key is EntitySection {
    return key in entitySections;
}

// Collections a cross-reference may point to, written "<collection>/<slug>"
// in a `related` list, e.g. "personnel/celysia-darnell" or "records/embers-ablaze".
export const refCollections = ['records', 'intel', 'gallery', ...entityKeys] as const;
export type RefCollection = (typeof refCollections)[number];