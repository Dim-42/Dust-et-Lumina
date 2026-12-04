// Fixed choices for the intel section: what kinds of intel exist.
// An item's `kind` must be one of these, or the build fails. Display names
// live in src/i18n/ui.ts as intel.kind.<key>. Add a kind here, give it two
// names in ui.ts, and (if it needs its own look) a layout in src/layouts/intel/.
export const intelKinds = [
    'report',       // reports, briefings, assessments
    'excerpt',      // excerpts from in-world books, charters, manuals
    'transcript',   // recorded conversations, interrogations
    'message',      // letters, voice messages, notes
    'item',         // objects: a picture plus a description
] as const;

export type IntelKind = (typeof intelKinds)[number];