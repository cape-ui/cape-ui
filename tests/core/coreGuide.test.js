import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as core from '../../src/core/index.js';

const guide = readFileSync(new URL('../../docs/core.md', import.meta.url), 'utf8');
const overview = guide.slice(guide.indexOf('## What the core contains'), guide.indexOf('## What stays with a framework'));

test('the guide lists every controller of the core, and no other', () => {
    const listed = [...overview.matchAll(/`(create[A-Z]\w+)`/g)].map(([, name]) => name).sort();
    const exported = Object.keys(core).filter((name) => /^create[A-Z]/.test(name)).sort();

    assert.deepEqual(listed, exported);
});
