// src/config/records.ts
// Fixed choices for the records section. The content schema reads these
// lists, so a value that is not listed here fails the build.
// Display names live in src/i18n/ui.ts as records.group.<key> and work.status.<key>.

// Groups on the records page, in display order. Rename, add or remove freely;
// every work's `group` must be one of these.
export const recordGroups = ['story', 'au'] as const;

// serial: has chapters, the work page is a table of contents.
// oneshot: no chapters, the work page is the text itself.
export const workForms = ['serial', 'oneshot'] as const;

export const workStatuses = ['ongoing', 'complete', 'upcoming'] as const;

export type RecordGroup = (typeof recordGroups)[number];
export type WorkStatus = (typeof workStatuses)[number];