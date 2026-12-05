// Helpers for the timeline: read the events, sort and group them by era,
// format their dates and build links.
// Events are items of one YAML list with both languages inside, like the
// gallery's YAML files (see src/utils/bilingual.ts).
import { getCollection, type CollectionEntry } from 'astro:content';
import { langs, type Lang } from '../i18n/config';
import { calendar, eras, type Era } from '../config/chronology';
import { url } from './url';
import type { Versions } from './versions';

export type EventEntry = CollectionEntry<'events'>;

export interface TimelineEvent {
    id: string;                         // "frontier-war-begins"
    data: EventEntry['data'];
    // The event seen as language versions (one per language that has a title),
    // so cross-references treat it like every other collection.
    versions: Versions<{ id: string; data: { title: string; related: string[] } }>;
}

export interface EraGroup {
    key: Era;
    no: string;                         // position in the era list, "01" ... "08"
    span: string;                       // from src/config/chronology.ts, may be empty
    events: TimelineEvent[];
}

const eraOrder = new Map(eras.map((e, i) => [e.key as Era, i]));

// Everything an event points to, for cross-references: its page first, then
// its related list. So the page an event links to also lists the event under
// "Referenced in", and a wrong `page` fails the build like a wrong `related`.
function refsOf(data: EventEntry['data']): string[] {
    return data.page ? [data.page, ...data.related] : data.related;
}

// All events, drafts left out, in time order: by era, then by year. Events of
// the same year keep the order they are written in (the sort is stable).
export async function getEvents(): Promise<TimelineEvent[]> {
    const entries = await getCollection('events', (e) => !e.data.draft);
    return entries
        .map((entry) => ({
            id: entry.id,
            data: entry.data,
            versions: Object.fromEntries(
                langs
                    .filter((l) => entry.data.title[l] !== undefined)
                    .map((l) => [l, { id: `${entry.id}/${l}`, data: { title: entry.data.title[l]!, related: refsOf(entry.data) } }])
            ),
        }))
        .sort((a, b) => eraOrder.get(a.data.era)! - eraOrder.get(b.data.era)! || a.data.year - b.data.year);
}

// The events grouped under their eras, in era order. Eras without events are left out.
export function groupByEra(events: TimelineEvent[]): EraGroup[] {
    return eras
        .map((era, i) => ({
            key: era.key as Era,
            no: String(i + 1).padStart(2, '0'),
            span: era.span,
            events: events.filter((e) => e.data.era === era.key),
        }))
        .filter((group) => group.events.length > 0);
}

// The date shown for an event: its `date` as written, or else its year.
// With suffixes set in src/config/chronology.ts, e.g. { after: 'X', before: 'Y' }:
// 1532.0126 -> "1532 X", -601 -> "601 Y". Without them: "1532", "-601".
export function eventDate(data: EventEntry['data']): string {
    if (data.date) return data.date;
    const year = Math.trunc(data.year);
    if (year > 0) return calendar.after ? `${year} ${calendar.after}` : String(year);
    return calendar.before ? `${-year} ${calendar.before}` : String(year);
}

// /zh/chronology/
export function chronologyHref(lang: Lang): string {
    return url(`${lang}/chronology/`);
}

// /zh/chronology/#<id>: the event's place on the timeline
export function eventHref(lang: Lang, event: { id: string }): string {
    return `${chronologyHref(lang)}#${event.id}`;
}
