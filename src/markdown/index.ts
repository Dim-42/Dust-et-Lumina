// Markdown extensions for the text of every content file: extra syntax that
// plain Markdown does not have. The styles are in src/styles/prose.css.
//
//     callouts.ts      > [!file] Title          档案框
//     poems.ts         > [!poem]                诗歌
//     dialogues.ts     > [!dialogue]            对话
//     sceneStamps.ts   `time` `weather`         场景时间戳
//     redaction.ts     ||hidden text||          涂黑
//     refLinks.ts      [[personnel/slug|text]]  站内链接
//
// Astro 7 renders Markdown with Sätteri. This file wraps the four transforms
// into one Sätteri plugin, registered in astro.config.mjs. Before any other
// step, the plugin takes each top-level block of the document (a paragraph, a
// quote ...), runs the transforms on a copy of it, and puts the copy back if
// anything changed.
import { fileURLToPath } from 'node:url';
import type { MdastPluginDefinition } from 'satteri';
import type { MdNode } from './tree';
import { callouts } from './callouts';
import { sceneStamps } from './sceneStamps';
import { redaction } from './redaction';
import { refLinks } from './refLinks';

export function contentSyntax(options: { base: string }): MdastPluginDefinition {
    return {
        name: 'content-syntax',
        before(root, ctx) {
            const path = ctx.fileURL ? fileURLToPath(ctx.fileURL) : '';
            for (const block of root.children) {
                const before = JSON.stringify(block);
                const tree: MdNode = { type: 'root', children: [JSON.parse(before)] };
                callouts(tree);
                sceneStamps(tree);
                redaction(tree);
                refLinks(tree, { base: options.base, path });
                if (JSON.stringify(tree.children) !== `[${before}]`) {
                    ctx.replaceNode(block, tree.children as never);
                }
            }
        },
    };
}
