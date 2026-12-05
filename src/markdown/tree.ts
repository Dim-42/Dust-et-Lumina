// Small helpers shared by the Markdown plugins in this folder.
// A Markdown file is parsed into a tree of nodes (mdast): paragraphs, text,
// quotes, links ... Each plugin walks the tree and rewrites some nodes.
// `data.hName` / `data.hProperties` on a node tell the HTML step which tag and
// attributes to use for it, so a plugin can turn any node into any element.

// A loose node type: enough for these plugins, without pulling in the full mdast types.
export interface MdNode {
    type: string;
    value?: string;
    url?: string;
    children?: MdNode[];
    data?: { hName?: string; hProperties?: Record<string, unknown> };
}

// Calls `visit` for every node, parents before children. Returning false skips
// the node's children.
export function walk(node: MdNode, visit: (node: MdNode, parent: MdNode | null) => boolean | void, parent: MdNode | null = null) {
    if (visit(node, parent) === false) return;
    for (const child of node.children ?? []) walk(child, visit, node);
}

// An element node: becomes <tag ...props>children</tag> in the HTML.
export function element(tag: string, props: Record<string, unknown>, children: MdNode[]): MdNode {
    return { type: 'element', data: { hName: tag, hProperties: props }, children };
}

// Replaces every match of `pattern` (needs the g flag) in the text nodes under
// `root` with the nodes `make` returns. Text inside code is never touched,
// because code is not a text node. `skip` lists parent types to leave alone.
export function replaceInText(root: MdNode, pattern: RegExp, make: (match: RegExpExecArray) => MdNode, skip: string[] = []) {
    walk(root, (node) => {
        if (skip.includes(node.type)) return false;
        if (!node.children) return;
        const next: MdNode[] = [];
        for (const child of node.children) {
            if (child.type !== 'text' || !child.value) {
                next.push(child);
                continue;
            }
            let last = 0;
            pattern.lastIndex = 0;
            for (let m = pattern.exec(child.value); m; m = pattern.exec(child.value)) {
                if (m.index > last) next.push({ type: 'text', value: child.value.slice(last, m.index) });
                next.push(make(m));
                last = m.index + m[0].length;
            }
            if (last === 0) next.push(child);
            else if (last < child.value.length) next.push({ type: 'text', value: child.value.slice(last) });
        }
        node.children = next;
    });
}
