// Links inside the text (站内链接), written like Obsidian wikilinks but with
// the same "<collection>/<slug>" address as a `related` list:
//
//     [[personnel/sample-person-a]]              link text = the entry's title
//     [[personnel/sample-person-a|她]]           link text = "她"
//
// The link goes to the page in the language of the file it is written in.
// The title is read from the target's own file, in that language if it
// exists, else in the other language (then the link carries the right lang).
// A link to something that does not exist, or is a draft, stops the build
// and names the file it is in, like a wrong `related` entry.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { refCollections } from '../config/entities';
import { replaceInText, type MdNode } from './tree';

const langs = ['zh', 'en'] as const;
type Lang = (typeof langs)[number];
const htmlLang: Record<Lang, string> = { zh: 'zh-Hans', en: 'en' };
const contentDir = join(process.cwd(), 'src', 'content');

type Data = { title?: unknown; draft?: boolean; id?: string };

// The frontmatter of a Markdown file, or undefined when the file does not exist.
function frontmatter(file: string): Data | undefined {
    if (!existsSync(file)) return undefined;
    const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(file, 'utf8'));
    return match ? (parse(match[1]) ?? {}) : {};
}

// The data of the referenced item in each language: { zh?: title, en?: title }.
function titles(collection: string, slug: string): Partial<Record<Lang, string>> | undefined {
    let data: Data | undefined;
    if (collection === 'gallery') {
        const file = join(contentDir, 'gallery', `${slug}.yaml`);
        data = existsSync(file) ? parse(readFileSync(file, 'utf8')) : undefined;
    } else if (collection === 'chronology') {
        const file = join(contentDir, 'chronology', 'events.yaml');
        const list: Data[] = existsSync(file) ? parse(readFileSync(file, 'utf8')) ?? [] : [];
        data = list.find((e) => e.id === slug);
    }
    if (data) return data.draft ? undefined : (data.title as Partial<Record<Lang, string>>);

    // Markdown collections: one file per language.
    const found: Partial<Record<Lang, string>> = {};
    for (const l of langs) {
        const fm = frontmatter(join(contentDir, collection, slug, `${l}.md`));
        if (fm && !fm.draft && typeof fm.title === 'string') found[l] = fm.title;
    }
    return Object.keys(found).length ? found : undefined;
}

const pattern = new RegExp(`\\[\\[(${refCollections.join('|')})/([a-z0-9][a-z0-9-]*)(?:\\|([^\\]]+))?\\]\\]`, 'g');

// `path`: the file being rendered; its name (zh.md / en.md) gives the language.
export function refLinks(tree: MdNode, options: { base: string; path: string }) {
    const base = options.base.replace(/\/$/, '');
    const path = options.path;
    const lang: Lang = /[\\/]en\.md$/.test(path) ? 'en' : 'zh';
    const where = path.replace(/\\/g, '/').replace(/^.*?\/src\//, 'src/');

    replaceInText(tree, pattern, (m) => {
        const [, collection, slug, alias] = m;
        const found = titles(collection, slug);
        if (!found) throw new Error(`[refs] ${where}: "[[${collection}/${slug}]]" does not exist (or is a draft)`);
        const shown: Lang = found[lang] !== undefined ? lang : langs.find((l) => found[l] !== undefined)!;
        const href = collection === 'chronology'
            ? `${base}/${lang}/chronology/#${slug}`
            : `${base}/${lang}/${collection}/${slug}/`;
        return {
            type: 'link',
            url: href,
            data: { hProperties: { className: ['ref-link'], ...(alias || shown === lang ? {} : { lang: htmlLang[shown] }) } },
            children: [{ type: 'text', value: alias ?? found[shown]! }],
        };
    }, ['link']);
}
