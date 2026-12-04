// Helpers for the entity sections (personnel, factions, atlas, encyclopedia):
// group the per-language files of each entry, sort the entries and build links.
import { getCollection, type CollectionEntry } from 'astro:content';
import { langs, type Lang } from '../i18n/config';
import { entitySections, type EntitySection } from '../config/entities';
import { url } from './url';
import { groupVersions, pick, type Versions } from './versions';

export type EntityEntry = CollectionEntry<EntitySection>;

export interface Entity {
    section: EntitySection;             // e.g. "personnel"
    slug: string;                       // folder name, e.g. "celysia-darnell"
    versions: Versions<EntityEntry>;
}

// All entries of one section, drafts left out. Sorted by category (in the order
// listed in src/config/entities.ts, uncategorised last), then `order`, then slug.
export async function getEntities(section: EntitySection): Promise<Entity[]> {
    const entries = (await getCollection(section, (e) => !e.data.draft)) as EntityEntry[];
    const categories: readonly string[] = entitySections[section].categories;
    const rank = (entity: Entity) => {
        const category = pick(entity.versions, langs[0]).data.category;
        return category === undefined ? categories.length : categories.indexOf(category);
    };
    const order = (entity: Entity) => pick(entity.versions, langs[0]).data.order;

    return [...groupVersions(entries)]
        .map(([slug, versions]) => ({ section, slug, versions }))
        .sort((a, b) => rank(a) - rank(b) || order(a) - order(b) || a.slug.localeCompare(b.slug));
}

// /zh/personnel/
export function sectionHref(lang: Lang, section: EntitySection): string {
    return url(`${lang}/${section}/`);
}

// /zh/personnel/<slug>/
export function entityHref(lang: Lang, entity: { section: EntitySection; slug: string }): string {
    return url(`${lang}/${entity.section}/${entity.slug}/`);
}