// Redaction (涂黑): text between double bars is shown as a blacked-out bar and
// revealed on hover, or on tap / keyboard focus. Purely visual: the text is in
// the page, as decided for access levels.
//
//     她的名字是||艾▇▇||。      ->  <span class="redact" tabindex="0">艾▇▇</span>
//
// The ▇ character itself needs no syntax: write it in the text as before.
import { element, replaceInText, type MdNode } from './tree';

export function redaction(tree: MdNode) {
    replaceInText(tree, /\|\|(.+?)\|\|/g, (m) =>
        element('span', { className: ['redact'], tabIndex: 0 }, [{ type: 'text', value: m[1] }])
    );
}
