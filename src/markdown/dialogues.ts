// Dialogues: a callout of type "dialogue", for message logs and transcripts.
// Each message starts with a line in square brackets: the speaker, and
// optionally a time after a bar. The message text follows on the next lines;
// later paragraphs without a [speaker] line belong to the same message.
//
//     > [!dialogue] Channel (optional)
//     > [A-001 // Sample person A | 0000-00-00 00:02:11]
//     > The first message.
//     >
//     > [B-002 // Sample person B]
//     > The reply.
//
// Output:
//     <div class="dialogue">
//         <p class="dialogue-title">Channel</p>
//         <div class="message">
//             <p class="message-meta"><span class="speaker">A-001 // Sample person A</span><span class="time">0000-00-00 00:02:11</span></p>
//             <div class="message-body"><p>The first message.</p></div>
//         </div>
//         ...
//     </div>
// Called by callouts.ts, which has already split the title from the body.
import { element, type MdNode } from './tree';

// \r?\n: files saved on Windows end their lines with \r\n.
const header = /^\[([^\]|]+?)\s*(?:\|\s*([^\]]+?))?\s*\][ \t]*(?:\r?\n|$)/;

interface Message {
    speaker: string;
    time?: string;
    content: MdNode[];
}

export function dialogue(title: MdNode[], body: MdNode[]): MdNode {
    const messages: Message[] = [];
    for (const block of body) {
        const first = block.type === 'paragraph' ? block.children?.[0] : undefined;
        const match = first?.type === 'text' ? header.exec(first.value!) : null;
        if (match) {
            first!.value = first!.value!.slice(match[0].length);
            if (!first!.value) block.children!.shift();
            messages.push({ speaker: match[1].trim(), time: match[2]?.trim(), content: block.children!.length ? [block] : [] });
        } else if (messages.length) {
            messages.at(-1)!.content.push(block);
        } else {
            messages.push({ speaker: '', content: [block] });   // text before the first [speaker] line
        }
    }

    const head = title.length ? [element('p', { className: ['dialogue-title'] }, title)] : [];
    return element('div', { className: ['dialogue'] }, [
        ...head,
        ...messages.map((m) =>
            element('div', { className: ['message'] }, [
                element('p', { className: ['message-meta'] }, [
                    element('span', { className: ['speaker'] }, [{ type: 'text', value: m.speaker }]),
                    ...(m.time ? [element('span', { className: ['time'] }, [{ type: 'text', value: m.time }])] : []),
                ]),
                element('div', { className: ['message-body'] }, m.content),
            ])
        ),
    ]);
}
