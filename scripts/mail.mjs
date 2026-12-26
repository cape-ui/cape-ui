import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createBlocks } from '../src/mail/blocks.js';
import { EXAMPLES } from '../src/mail/examples.js';
import { ROLES, VARIANTS } from '../src/mail/roles.js';

const mail = new URL('../src/mail/', import.meta.url);
const theme = readFileSync(new URL('../src/css/theme.css', import.meta.url), 'utf8');

export const TEMPLATES_FILE = new URL('templates.json', mail);
export const EXAMPLES_FILE = new URL('examples.json', mail);

const TABLE = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"';

/*
 * OKLCH to sRGB after Björn Ottosson: polar to Oklab, Oklab to cone responses, their cubes to linear
 * sRGB, then the sRGB transfer curve. Channels outside the gamut are clipped, as browsers do.
 */
function rgb(lightness, chroma, hue) {
    const angle = (hue * Math.PI) / 180;
    const a = chroma * Math.cos(angle);
    const b = chroma * Math.sin(angle);
    const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;

    return [
        4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
        -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
        -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ].map((linear) => {
        const channel = Math.min(1, Math.max(0, linear));

        return Math.round(255 * (channel <= 0.0031308 ? 12.92 * channel : 1.055 * channel ** (1 / 2.4) - 0.055));
    });
}

function tokenChannels(token) {
    const value = theme.match(new RegExp(`--color-cape-${token}:[^;]*?oklch\\(([\\d.]+) ([\\d.]+) ([\\d.]+)\\)`));

    if (!value) {
        throw new Error(`theme.css has no colour ${token}`);
    }

    return rgb(...value.slice(1).map(Number));
}

function withColours(declarations) {
    return declarations.replace(/\(([a-z]+-\d+)(?: (\d+)%)?\)/g, (_, token, percent) => {
        const channels = tokenChannels(token);

        return percent
            ? `rgba(${channels.join(',')},${String(percent / 100).replace(/^0/, '')})`
            : `#${channels.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
    });
}

function stack(gap) {
    return `{{#filled}}${TABLE}>{{#rows}}<tr><td{{^first}} style="padding-top:${gap}px"{{/first}}>{{{html}}}</td></tr>{{/rows}}</table>{{/filled}}`;
}

const MACROS = {
    table: () => TABLE,
    stack,
    surface: (gap) =>
        `${TABLE} height="100%" class="cape-surface" style="[[surface-colours]];border-radius:20px;border-collapse:separate"><tr><td valign="top" style="padding:20px;word-break:break-word">${stack(gap)}</td></tr></table>`,
    quantity: () => '{{#sign}}<span class="cape-muted" style="[[muted]]">{{.}}</span>{{/sign}}{{count}}',
    'surface-colours': () => withColours(ROLES.surface[0]),
    'dark-rules': () => Object.entries(ROLES).map(([role, [, dark]]) => `.cape-${role}{${withColours(dark).replaceAll(';', '!important;')}!important}`).join(''),
    'inbox-filler': () => '&zwnj;&nbsp;'.repeat(100),
};

function compiled(source) {
    const text = source.replace(/\[\[([a-z-]+)(?: (\d+))?\]\]/g, (_, name, argument) => {
        if (MACROS[name]) {
            return compiled(MACROS[name](argument));
        }

        if (!ROLES[name]) {
            throw new Error(`No role or macro "${name}"`);
        }

        return withColours(ROLES[name][0]);
    });

    return text.replace(/\n\s*/g, '');
}

export function mailTemplates() {
    const folder = new URL('templates/', mail);
    const templates = {};
    const ownFiles = readdirSync(folder).filter((name) => name.endsWith('.mustache')).sort();

    for (const file of ownFiles) {
        const name = file.replace(/\.mustache$/, '');
        const source = readFileSync(new URL(encodeURIComponent(file), folder), 'utf8');

        for (const variant of name.includes('(variant)') ? VARIANTS : [null]) {
            // A variant with a file of its own, such as the quiet row, is not drawn from the shared one.
            if (variant && ownFiles.includes(file.replace('(variant)', variant))) {
                continue;
            }

            templates[name.replace('(variant)', variant)] = compiled(source.replaceAll('(variant)', variant));
        }
    }

    return templates;
}

/** The blocks described by an example, built with `blocks`. */
export function built(blocks, example) {
    if (Array.isArray(example)) {
        return example.map((part) => built(blocks, part));
    }

    if (example === null || typeof example !== 'object') {
        return example;
    }

    const { block, ...rest } = example;
    const parameters = Object.fromEntries(Object.entries(rest).map(([name, value]) => [name, built(blocks, value)]));

    if (!block) {
        return parameters;
    }

    return block === 'html' ? blocks.html(parameters.value) : blocks[block](parameters);
}

export function mailExamples(templates) {
    const blocks = createBlocks(templates);

    return Object.entries(EXAMPLES).map(([name, example]) => ({ name, example, html: String(built(blocks, example)) }));
}

export function asFile(value) {
    return `${JSON.stringify(value, null, 4)}\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const templates = mailTemplates();

    writeFileSync(TEMPLATES_FILE, asFile(templates));
    writeFileSync(EXAMPLES_FILE, asFile(mailExamples(templates)));
}
