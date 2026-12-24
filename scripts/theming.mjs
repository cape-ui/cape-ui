import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defaultTheme } from '../src/core/theme/theme.js';

const PAGE = fileURLToPath(new URL('../docs/theming.md', import.meta.url));
const COMPONENTS = fileURLToPath(new URL('../src/vue/', import.meta.url));

const TAG = /<[A-Za-z][\w.-]*((?:\s+[^\s=>/]+(?:="[^"]*")?)*)\s*\/?>/g;
const ATTRIBUTE = /([^\s=>/]+)(?:="([^"]*)")?/g;
const HOOK = /(?<![\w-])cape-[a-z]+(?:-[a-z]+)*(?:__[a-z]+(?:-[a-z]+)*)?(?![\w-])/g;

// Names a transition or a global behaviour puts on an element; they come and go and are not a part to style.
const NO_HOOK = ['cape-modal-fade-panel', 'cape-pressed'];
const INTERNAL_DATA = /^data-(cape-|prose-)/;
const DEFAULTS = ['size', 'variant', 'radio', 'ripple', 'mediaRatio', 'listStyle', 'highlight', 'highlightColor', 'textColor', 'groupSurface', 'headings'];

function components() {
    return readdirSync(COMPONENTS, { recursive: true })
        .filter((file) => file.endsWith('.vue'))
        .map((file) => ({ name: file.split('/').pop().replace(/\.vue$/, ''), source: readFileSync(`${COMPONENTS}${file}`, 'utf8') }))
        .sort((a, b) => a.name.localeCompare(b.name, 'en'));
}

function attributesOf(tag) {
    return [...tag.matchAll(ATTRIBUTE)].map(([, name, value = '']) => ({ name: name.replace(/^(:|v-bind:)/, ''), bound: name !== name.replace(/^(:|v-bind:)/, ''), value }));
}

/** The class names of a component with the `data-*` attributes on the same element, in the order of the markup. */
export function hooksOf(source) {
    const markup = source.slice(source.indexOf('<template>')).replace(/<!--[\s\S]*?-->/g, '').replace(/<style[\s\S]*$/, '');
    const hooks = new Map();

    for (const [, tag] of markup.matchAll(TAG)) {
        const attributes = attributesOf(tag);
        const classes = attributes.filter(({ name }) => name === 'class').map(({ value }) => value).join(' ');
        const data = attributes.filter(({ name }) => name.startsWith('data-') && !INTERNAL_DATA.test(name)).map(({ name }) => name);

        for (const hook of classes.match(HOOK) ?? []) {
            if (!NO_HOOK.includes(hook)) {
                hooks.set(hook, [...new Set([...(hooks.get(hook) ?? []), ...data])]);
            }
        }
    }

    // A class the script hands to the element is not in the markup and comes without its attributes.
    const script = source.slice(0, source.indexOf('<template>')).replace(/\/\*[\s\S]*?\*\//g, '');

    for (const [, hook] of script.matchAll(/['"`](cape-[a-z-]+__[a-z-]+)(?=['"`\s])/g)) {
        hooks.set(hook, hooks.get(hook) ?? []);
    }

    return hooks;
}

const code = (text) => `\`${text}\``;
const row = (cells) => `| ${cells.join(' | ')} |`;

export function hooksTable() {
    const rows = components().map(({ name, source }) => {
        const hooks = [...hooksOf(source)];
        const cell = (entries) => entries.map(([hook, data]) => [code(hook), ...data.map(code)].join(' ')).join(', ');

        return hooks.length ? row([name, cell(hooks.filter(([hook]) => !hook.includes('__'))), cell(hooks.filter(([hook]) => hook.includes('__')))]) : null;
    });

    return [row(['Component', 'Root', 'Parts']), row(['---', '---', '---']), ...rows.filter(Boolean)].join('\n');
}

export function sectionsTable() {
    const sources = components();

    const rows = Object.entries(defaultTheme).map(([section, entries]) => {
        const isTable = ([name]) => !DEFAULTS.includes(name);
        const names = Object.entries(entries);
        const users = sources.filter(({ source }) => source.includes(`useTheme('${section}')`) || source.includes(`use${section[0].toUpperCase()}${section.slice(1)}Defaults(`)).map(({ name }) => name);

        return row([
            code(section),
            names.filter((entry) => !isTable(entry)).map(([name, value]) => code(value === '' ? name : `${name}: ${typeof value === 'string' ? `'${value}'` : value}`)).join(' '),
            names.filter(isTable).map(([name]) => code(name)).join(' '),
            users.join(', '),
        ]);
    });

    return [row(['Section', 'Defaults', 'Class tables', 'Components']), row(['---', '---', '---', '---']), ...rows].join('\n');
}

const BLOCKS = { hooks: hooksTable, sections: sectionsTable };

export function withTables(text) {
    return text.replace(/<!-- theming:(\w+) -->\n[\s\S]*?<!-- \/theming -->/g, (_, name) => `<!-- theming:${name} -->\n\n${BLOCKS[name]()}\n\n<!-- /theming -->`);
}

export function themingPage() {
    return readFileSync(PAGE, 'utf8');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    writeFileSync(PAGE, withTables(themingPage()));
}
