// Scene stamps (场景时间戳): a line made only of inline code, as at the start
// of a scene in the writing vault:
//
//     `0000-00-00 01:00` `HEAVY RAIN`
//
// becomes one small mono status line, the pieces separated by //:
//     <p class="scene-stamp"><span>0000-00-00 01:00</span><span>HEAVY RAIN</span></p>
// Inline code inside an ordinary sentence is left as code.
import { element, walk, type MdNode } from './tree';

export function sceneStamps(tree: MdNode) {
    walk(tree, (node) => {
        if (node.type !== 'paragraph' || !node.children?.length) return;
        const codes = node.children.filter((c) => c.type === 'inlineCode');
        const onlyCode = node.children.every((c) => c.type === 'inlineCode' || (c.type === 'text' && !c.value!.trim()));
        if (!codes.length || !onlyCode) return;
        node.data = { hName: 'p', hProperties: { className: ['scene-stamp'] } };
        node.children = codes.map((c) => element('span', {}, [{ type: 'text', value: c.value! }]));
        return false;
    });
}
