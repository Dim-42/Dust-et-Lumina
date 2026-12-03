// Top-level sections of the site, in navigation order.
// Keys become URLs (/zh/records/), labels live in src/i18n/ui.ts as nav.<key>.
// Names and order are placeholders: edit, add, remove or merge freely.
export const sections = [
    { key: 'records', no: '01' },
    { key: 'personnel', no: '02' },
    { key: 'factions', no: '03' },
    { key: 'atlas', no: '04' },
    { key: 'encyclopedia', no: '05' },
    { key: 'chronology', no: '06' },
] as const;

export type SectionKey = (typeof sections)[number]['key'];