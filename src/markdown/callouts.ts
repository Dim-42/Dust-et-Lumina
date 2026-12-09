// Callouts (档案框): Obsidian's callout syntax, a quote whose first line is
// [!type] and an optional title.
//
//     > [!file] 人员档案（节选）            always open
//     > [!note]+ 笔记                      can be folded, open at first
//     > [!transcript]- 通讯记录            can be folded, closed at first
//     > 正文……
//
// The type can be any word; it is shown as a small mono code (FILE, NOTE ...)
// and kept in data-callout="<type>", so each type can get its own look later.
// Output:
//     <aside class="callout" data-callout="file">
//         <p class="callout-title"><span class="callout-type">FILE</span> 人员档案（节选）</p>
//         <div class="callout-body">…</div>
//     </aside>
// A foldable callout uses <details> and <summary> instead of <aside> and <p>.
// Two types have their own layout instead of a box: [!poem] and [!dialogue].
import { element, walk, type MdNode } from './tree';
import { poem } from './poems';
import { dialogue } from './dialogues';

// Types with their own layout instead of the box (see poems.ts, dialogues.ts).
const special: Record<string, (title: MdNode[], body: MdNode[]) => MdNode> = { poem, dialogue };

const head = /^\[!([a-z0-9-]+)\]([+-]?)[ \t]*/i;

export function callouts(tree: MdNode) {
    walk(tree, (node) => {
        if (node.type !== 'blockquote') return;
        const first = node.children?.[0];
        const text = first?.type === 'paragraph' ? first.children?.[0] : undefined;
        const match = text?.type === 'text' ? head.exec(text.value ?? '') : null;
        if (!first || !text || !match) return;

        const type = match[1].toLowerCase();
        const fold = match[2];          // '' fixed, '+' open, '-' closed
        text.value = text.value!.slice(match[0].length);

        // The title is the rest of the first line; anything after the first
        // line break in that paragraph is already body text.
        const titleNodes: MdNode[] = [];
        const restNodes: MdNode[] = [];
        let inTitle = true;
        for (const child of first.children!) {
            if (inTitle && child.type === 'text' && child.value!.includes('\n')) {
                const at = child.value!.indexOf('\n');
                const titleText = child.value!.slice(0, at).replace(/\r$/, '');   // \r: Windows line ends
                if (titleText) titleNodes.push({ type: 'text', value: titleText });
                restNodes.push({ type: 'text', value: child.value!.slice(at + 1) });
                inTitle = false;
            } else if (inTitle) {
                if (child.type !== 'break') titleNodes.push(child);
                else inTitle = false;
            } else {
                restNodes.push(child);
            }
        }
        if (titleNodes[0]?.type === 'text' && !titleNodes[0].value!.trim()) titleNodes.shift();

        const body: MdNode[] = [];
        if (restNodes.some((n) => n.type !== 'text' || n.value!.trim())) body.push({ type: 'paragraph', children: restNodes });
        body.push(...node.children!.slice(1));

        if (special[type]) {
            const out = special[type](titleNodes, body);
            node.data = out.data;
            node.children = out.children;
            return false;
        }

        const foldable = fold !== '';
        const label = element('span', { className: ['callout-type'] }, [{ type: 'text', value: type.toUpperCase() }]);
        const title = element(foldable ? 'summary' : 'p', { className: ['callout-title'] }, titleNodes.length ? [label, { type: 'text', value: ' ' }, ...titleNodes] : [label]);

        node.data = {
            hName: foldable ? 'details' : 'aside',
            hProperties: { className: ['callout'], dataCallout: type, ...(fold === '+' ? { open: true } : {}) },
        };
        node.children = body.length ? [title, element('div', { className: ['callout-body'] }, body)] : [title];
        return false;               // a quote inside a callout stays a plain quote
    });
}
