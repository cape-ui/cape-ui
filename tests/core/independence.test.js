import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const core = new URL('../../src/core/', import.meta.url);
const imported = /(?:\bfrom\s+|\bimport\s*\(?\s*)['"]([^'"]+)['"]/g;

test('the core imports nothing but itself', () => {
    const foreign = readdirSync(core, { recursive: true })
        .filter((file) => file.endsWith('.js'))
        .flatMap((file) => [...readFileSync(new URL(file, core), 'utf8').matchAll(imported)].map(([, source]) => `${file}: ${source}`))
        .filter((line) => !/: \.{1,2}\//.test(line) || /\.vue$|\/(vue|elements)\//.test(line));

    assert.deepEqual(foreign, []);
});
