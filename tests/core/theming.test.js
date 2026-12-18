import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { hooksOf, sectionsTable, themingPage, withTables } from '../../scripts/theming.mjs';

const components = fileURLToPath(new URL('../../src/vue/', import.meta.url));
const entry = readFileSync(`${components}index.js`, 'utf8');

// Their root is another component, or they carry the name they had before: `cape-toasts`, `cape-gallery-…`.
const OTHER_ROOT = ['ConfirmHost', 'ToastHost', 'Lightbox', 'Thumbnails'];

test('the theming page lists the hooks and sections the components have; `npm run theming` writes them', () => {
    assert.equal(themingPage(), withTables(themingPage()));
});

test('every public component carries a class for itself', () => {
    for (const file of readdirSync(components, { recursive: true }).filter((path) => path.endsWith('.vue') && entry.includes(path))) {
        const name = file.split('/').pop().replace(/\.vue$/, '');
        const root = `cape-${name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}`;

        assert.ok(OTHER_ROOT.includes(name) || hooksOf(readFileSync(`${components}${file}`, 'utf8')).has(root), `${name} has no ${root}`);
    }
});

test('every section of the theme belongs to a component', () => {
    for (const line of sectionsTable().split('\n').slice(2)) {
        assert.notEqual(line.split('|').at(-2).trim(), '', line);
    }
});
