// Poems: a callout of type "poem". Each line is kept as written and the poem
// is centred; a blank line starts a new stanza.
//
//     > [!poem] Title (optional)
//     > First line
//     > Second line
//     >
//     > First line of the second stanza
//
// Output:
//     <div class="poem">
//         <p class="poem-title">Title</p>
//         <p>First line<br>Second line</p>
//         <p>First line of the second stanza</p>
//     </div>
// Called by callouts.ts, which has already split the title from the body.
import { element, replaceInText, type MdNode } from './tree';

export function poem(title: MdNode[], body: MdNode[]): MdNode {
    // In Markdown a single line break is just a space; in a poem it is a line.
    for (const block of body) replaceInText(block, /\r?\n/g, () => ({ type: 'break' }));
    const head = title.length ? [element('p', { className: ['poem-title'] }, title)] : [];
    return element('div', { className: ['poem'] }, [...head, ...body]);
}
