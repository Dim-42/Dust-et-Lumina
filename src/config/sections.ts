// Top-level sections of the site, in navigation order.
// Keys become URLs (/zh/records/), labels live in src/i18n/ui.ts as nav.<key>.
// Names and order are placeholders: edit, add, remove or merge freely.
//
// Each section's number (01, 02 ... shown in the header, the footer and on the
// section's own page) is its position in this list, so reordering means only
// moving a line here.
const sectionKeys = [
    'records',
    'personnel',
    'factions',
    'intel',
    'atlas',
    'encyclopedia',
    'chronology',
    'gallery',
] as const;

export type SectionKey = (typeof sectionKeys)[number];

export const sections = sectionKeys.map((key, i) => ({
    key,
    no: String(i + 1).padStart(2, '0'),     // "01", "02" ...
}));
