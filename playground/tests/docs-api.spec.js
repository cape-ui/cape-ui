import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { readComponentApi } from '../../docs/.vitepress/markdown/api.ts';
import { FRAMEWORKS } from '../../docs/.vitepress/theme/frameworks.js';

const docs = fileURLToPath(new URL('../../docs/', import.meta.url));
const library = fileURLToPath(new URL('../../src/vue/', import.meta.url));
const pages = fileURLToPath(new URL('../../docs/components/', import.meta.url));
const html = FRAMEWORKS.find((framework) => framework.value === 'html');

// The notation of one framework; a page names options, events and slots without it.
const NOTATION = /v-model|modelValue|\b[Tt]he model\b|PropType|`#(?![\da-f]{6}\b|rr)[a-z]|`(@(?!theme|layer|source|media|import)[a-z-]+[=`]|:[a-z-]+=)|\bprops?\b|\bon its ref\b|\b(?:use|provide)[A-Z]\w+|\bcomposables?\b|\btemplate ref\b|`v[A-Z-]\w+/;

// Pages that hold for every framework. Left out: a framework's own guides, the blocks, which exist for one framework only, and the core, whose events are really called `update:…`.
const neutral = [...readdirSync(pages).map((file) => `components/${file}`), ...readdirSync(`${docs}contracts`).map((file) => `contracts/${file}`), 'styling.md', 'theming.md', 'introduction.md', 'installation.md', 'index.md'].filter((file) => file.endsWith('.md'));

const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

const documented = [...new Set(readdirSync(pages).filter((file) => file.endsWith('.md')).flatMap((file) => [...readFileSync(`${pages}${file}`, 'utf8').matchAll(/```api\n([\s\S]*?)```/g)].flatMap(([, body]) => body.trim().split('\n').map((line) => line.trim()))))];

function apiOf(component, framework) {
    const own = framework.components[component];

    return own === null ? null : readComponentApi(`${library}${own ?? component}.vue`);
}

function prose(page) {
    let inCode = false;

    return page.split('\n').filter((line) => {
        const fence = line.match(/^\s*```+(.*)$/);

        if (!fence) {
            return !inCode && !line.startsWith('    ');
        }

        inCode = inCode ? false : fence[1] !== '' && !/^(example|looks) /.test(fence[1]);

        return false;
    }).filter((line) => !/^[a-z-]*props: /.test(line));
}

test('every option, event and slot in the tables is described, in the notation of no framework', () => {
    expect(documented.length).toBeGreaterThan(80);

    const faults = documented.flatMap((component) => FRAMEWORKS.map((framework) => apiOf(component, framework)).filter(Boolean).flatMap((api) => [...api.props, ...api.events, ...api.slots]
        .filter((entry) => !entry.description || NOTATION.test(entry.description) || /\b(String|Number|Boolean|Array|Object|Function)\b/.test(entry.type ?? ''))
        .map((entry) => `${component} ${entry.name}: ${entry.type ?? ''} ${entry.description}`)));

    expect([...new Set(faults)]).toEqual([]);
});

test('the text of the pages names things in the notation of no framework', () => {
    const faults = neutral.flatMap((file) => prose(readFileSync(`${docs}${file}`, 'utf8')).filter((line) => NOTATION.test(line)).map((line) => `${file}: ${line}`));

    expect(faults).toEqual([]);
});

test('code that works in one framework only stands in a tab of that framework', () => {
    const faults = neutral.flatMap((file) => {
        const [head, ...sections] = readFileSync(`${docs}${file}`, 'utf8').split(/^## /m);

        // The import above the first section gets its tabs while the page is built.
        return [file.startsWith('components/') ? '' : head, ...sections].flatMap((part) => [...part.matchAll(/^```(vue|js|html|sh|bash)([^\n]*)\n([\s\S]*?)^```/gm)])
            .filter(([, language, info, body]) => !info.includes('flavour=') && (language === 'vue' || /@cape-ui\/cape-ui\/vue|from 'vue'|\b(?:use|provide)[A-Z]\w+\(|\bCape\.|<cape-/.test(body)))
            .map(([, , , body]) => `${file}: ${body.trim().split('\n')[0]}`);
    });

    expect(faults).toEqual([]);
});

test('every framework has a guide for each topic the pages point to', () => {
    const topics = [...new Set(neutral.flatMap((file) => [...readFileSync(`${docs}${file}`, 'utf8').matchAll(/<DocGuide topic="([\w-]+)"/g)].map(([, topic]) => topic)))];

    expect(topics.length).toBeGreaterThan(0);

    for (const framework of FRAMEWORKS) {
        expect(Object.keys(framework.topics), framework.label).toEqual(expect.arrayContaining(topics));
    }
});

test('the names in the HTML tables are those of the elements', async ({ page }) => {
    await page.goto('/elements-blank.html');
    await page.waitForFunction(() => window.Cape && customElements.get('cape-button'));

    const listed = documented.map((component) => {
        const api = apiOf(component, html);

        return {
            tag: `cape-${kebab(component.split('/').at(-1))}`,
            missing: api === null,
            options: api?.props.map((option) => html.names[option.bound ? 'bound' : 'option'](option, api)) ?? [],
        };
    });

    const faults = await page.evaluate((elements) => elements.flatMap(({ tag, missing, options }) => {
        const Element = customElements.get(tag);

        if (!Element || missing) {
            return Boolean(Element) === !missing ? [] : [`${tag} ${Element ? 'exists' : 'does not exist'}`];
        }

        return options
            .filter(({ name, hint }) => (hint ? !(name in Element.prototype) : !Element.observedAttributes.includes(name)))
            .map(({ name }) => `${tag} ${name}`);
    }), listed);

    expect(faults).toEqual([]);
});

test('a new value of an element is told by `change`, as its table says', async ({ page }) => {
    await page.goto('/elements-blank.html');
    await page.waitForFunction(() => window.Cape && customElements.get('cape-tabs'));

    const told = await page.evaluate(async () => {
        document.body.innerHTML = `<cape-tabs value="a" items='[{"key":"a","label":"Berths"},{"key":"b","label":"Boats"}]'></cape-tabs>`;

        const tabs = document.querySelector('cape-tabs');
        const values = [];

        tabs.addEventListener('change', (event) => values.push(event.target.value));
        await new Promise((resolve) => setTimeout(resolve, 100));
        [...tabs.querySelectorAll('[role=tab]')].at(-1).click();

        return values;
    });

    expect(told).toEqual(['b']);
});
