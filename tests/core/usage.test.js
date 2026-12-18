import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultTheme } from '../../src/core/theme/theme.js';
import { USAGE } from '../../src/core/usage/index.js';
import { agentsGuide, withUsage } from '../../scripts/usage.mjs';

// A section without a theme table, such as dateTimeField, lists its values by hand on its page.
const TABLELESS = ['dateTimeField'];

test('every value of an axis with usage lines has exactly one line', () => {
    for (const [section, axes] of Object.entries(USAGE)) {
        for (const [axis, lines] of Object.entries(axes)) {
            const table = defaultTheme[section]?.[`${axis}s`];

            if (TABLELESS.includes(section)) {
                assert.equal(table, undefined, `${section}.${axis}s now has a table; take it off TABLELESS`);
                continue;
            }

            assert.ok(table, `the theme has no ${section}.${axis}s`);
            assert.deepEqual(Object.keys(lines).sort(), Object.keys(table).sort(), `${section}.${axis}`);
        }
    }
});

test('AGENTS.md has a block for every axis with usage lines', () => {
    const guide = agentsGuide();

    for (const [section, axes] of Object.entries(USAGE)) {
        for (const axis of Object.keys(axes)) {
            assert.ok(guide.includes(`<!-- usage:${section}.${axis} -->`), `AGENTS.md lacks the block for ${section}.${axis}`);
        }
    }
});

test('AGENTS.md carries the usage lines as they are written in the source', () => {
    const guide = agentsGuide();

    assert.equal(guide, withUsage(guide), 'run `npm run usage` to bring AGENTS.md up to date');
});
