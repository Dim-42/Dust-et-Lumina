// Pairs the blocks of two language versions for the parallel reading view.
// A "block" is one top-level element of the rendered Markdown: a paragraph,
// a heading, a quote, a list, a scene break. Blocks are paired by position,
// so both versions must keep the same number and order of blocks.
import { parse, render, ELEMENT_NODE } from 'ultrahtml';

export interface BlockPair {
    primary: string;     // HTML of the block in the page's language ('' if missing)
    secondary: string;   // HTML of the matching block in the other language
}

// Rendered Markdown HTML -> one HTML string per top-level element.
export async function splitBlocks(html: string): Promise<string[]> {
    const doc = parse(html);
    const blocks: string[] = [];
    for (const node of doc.children) {
        if (node.type === ELEMENT_NODE) blocks.push(await render(node));
    }
    return blocks;
}

// Zips two block lists. If the counts differ, the shorter side gets empty
// cells at the end, and the build prints a warning naming the story.
export function pairBlocks(primary: string[], secondary: string[], label: string): BlockPair[] {
    if (primary.length !== secondary.length) {
        console.warn(
            `[parallel] ${label}: ${primary.length} blocks vs ${secondary.length} blocks. ` +
            `Keep both languages in the same number and order of paragraphs.`
        );
    }
    const length = Math.max(primary.length, secondary.length);
    return Array.from({ length }, (_, i) => ({
        primary: primary[i] ?? '',
        secondary: secondary[i] ?? '',
    }));
}