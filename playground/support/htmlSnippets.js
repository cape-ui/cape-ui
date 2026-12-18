import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { htmlOfExample } from '../../docs/.vitepress/markdown/htmlFlavour.ts';
import { looksCards, parseLooks } from '../../docs/.vitepress/markdown/looks.ts';

const docs = fileURLToPath(new URL('../../docs/', import.meta.url));

function writtenForExamples() {
    return readdirSync(`${docs}examples`, { recursive: true })
        .filter((file) => file.endsWith('.vue'))
        .map((file) => {
            const written = `${docs}examples/${file.replace(/\.vue$/, '.html')}`;

            return { name: file, html: existsSync(written) ? readFileSync(written, 'utf8') : htmlOfExample(readFileSync(`${docs}examples/${file}`, 'utf8')) };
        })
        .filter((example) => example.html);
}

function writtenForLooks() {
    return readdirSync(`${docs}components`).filter((file) => file.endsWith('.md')).flatMap((file) => {
        const blocks = [...readFileSync(`${docs}components/${file}`, 'utf8').matchAll(/```(looks [^\n]+)\n([\s\S]*?)```/g)];

        return blocks.flatMap(([, info, body]) => looksCards(parseLooks(info, body)).map((card) => ({ name: `${file} ${card.title}`, html: card.html })));
    });
}

// What a page would get from its server or write around the piece shown.
export const SURROUNDINGS = {
    files: {
        endpoints: { folders: '/api/folders' },
        initial: {
            contents: { volume: 'shared', canWrite: true, folderId: null, path: [], folders: [], files: [], view: { mode: 'list', tileSize: 160, sortBy: 'added', sortDirection: 'desc' } },
            volumes: [{ key: 'shared', name: 'Shared', canWrite: true, trashCount: 0, folders: [] }],
        },
    },
};

function writtenInText() {
    return readdirSync(docs, { recursive: true })
        .filter((file) => file.endsWith('.md') && !/node_modules|\.vitepress/.test(file))
        .flatMap((file) => [...readFileSync(`${docs}${file}`, 'utf8').matchAll(/^```html flavour=html\n([\s\S]*?)^```/gm)].map(([, html], at) => ({ name: `${file} #${at + 1}`, html })))
        .filter(({ html }) => !html.includes('cape.js'));
}

/** Every piece of HTML the docs show: examples, looks and snippets in the text. */
export const snippets = [...writtenForExamples(), ...writtenForLooks(), ...writtenInText()];

/** Draws one piece into the page and runs its scripts; returns what they threw. */
export function drawSnippet(html) {
    const place = document.createElement('div');
    const AsyncFunction = (async () => {}).constructor;

    place.innerHTML = html;

    const scripts = [...place.querySelectorAll('script')].map((script) => script.textContent);

    place.querySelectorAll('script').forEach((script) => script.remove());
    document.body.append(place);
    window.drawnSnippet = place;

    return (async () => {
        await new Promise((resolve) => setTimeout(resolve, 40));

        const thrown = [];

        for (const script of scripts) {
            try {
                await Promise.race([new AsyncFunction(script)(), new Promise((resolve) => setTimeout(resolve, 300))]);
            } catch (error) {
                thrown.push(String(error));
            }
        }

        await new Promise((resolve) => setTimeout(resolve, 40));

        return thrown;
    })();
}

export async function clearSnippet() {
    window.drawnSnippet?.remove();
    document.querySelectorAll('body > :not(script)').forEach((left) => left.remove());
    await new Promise((resolve) => setTimeout(resolve, 10));
}
