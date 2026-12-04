// Top-level sections of the site, in navigation order.
// Keys become URLs (/zh/records/), labels live in src/i18n/ui.ts as nav.<key>.
// Names and order are placeholders: edit, add, remove or merge freely.
export const sections = [
    { key: 'records', no: '01' },
    { key: 'personnel', no: '02' },
    { key: 'factions', no: '03' },
    { key: 'intel', no: '04' },
    { key: 'atlas', no: '05' },
    { key: 'encyclopedia', no: '06' },
    { key: 'chronology', no: '07' },
    { key: 'gallery', no: '08' },
] as const;

export type SectionKey = (typeof sections)[number]['key'];