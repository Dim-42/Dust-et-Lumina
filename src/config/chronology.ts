// Fixed choices for the timeline (the chronology section).
// An event's `era`, `scope` and `tags` must come from these lists, or the
// build fails. Display names live in src/i18n/ui.ts as era.<key>,
// chronology.scope.<key> and chronology.tag.<key>.

// Eras in time order: the timeline shows them top to bottom in this order,
// whatever order the events are written in. `span` is shown as written next
// to the era's name; leave it empty when the boundaries are not fixed yet.
// Placeholder eras for now: replace them with the real ones when the
// timeline content is written.
export const eras = [
    { key: 'era-a', span: '' },
    { key: 'era-b', span: '' },
    { key: 'era-c', span: '' },
    { key: 'era-d', span: '' },
] as const;

export type Era = (typeof eras)[number]['key'];
export const eraKeys = eras.map((e) => e.key) as [Era, ...Era[]];

// Year labels for events without a written `date`: a positive year is shown
// with `after`, a negative one (counted backwards) with `before`. Left empty
// for now, so years show as plain numbers (100, -250); fill in the calendar's
// own suffixes later.
export const calendar = { after: '', before: '' };

// Scale of an event: how far its effects reach.
export const eventScopes = [
    'galaxy',       // shapes the whole known galaxy
    'regional',     // one sector, planet or faction
    'personal',     // a person's own history
] as const;

export type EventScope = (typeof eventScopes)[number];

// Topics. An event may have several. This list is only for events; other
// content types keep their own kinds, and links across types go through `related`.
export const eventTags = [
    'politics',     // laws, governments, treaties
    'conflict',     // wars, battles, uprisings
    'founding',     // an organisation, state or institution is founded
    'dissolution',  // ... or ends
    'technology',   // discoveries and inventions
    'disaster',     // catastrophes, natural or not
    'life',         // births, deaths and turning points of a person
] as const;

export type EventTag = (typeof eventTags)[number];
