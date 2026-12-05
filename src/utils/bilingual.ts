// Short text fields that hold both languages in one place, as in the YAML
// collections (gallery, chronology): `title: { zh: 前景, en: Foreground }`.
// The schema requires at least one language (src/content.config.ts).
import { htmlLang, langs, type Lang } from '../i18n/config';

export type Bilingual = { zh?: string; en?: string };

// A bilingual field in the wanted language, or the other language if that one
// is missing. `lang` is the html lang of the text actually returned.
export function localize(field: Bilingual, lang: Lang): { text: string; lang: string; translated: boolean } {
    const found = field[lang] !== undefined ? lang : langs.find((l) => field[l] !== undefined)!;
    return { text: field[found]!, lang: htmlLang[found], translated: found === lang };
}
