import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MODAL_SURFACE, POPOVER_SURFACE, SHEET_SURFACE } from '../../src/core/styles/surfaceStyles.js';

const floating = { MODAL_SURFACE, POPOVER_SURFACE, SHEET_SURFACE };

for (const [name, classes] of Object.entries(floating)) {
    test(`${name} brings its text colour along for light and dark`, () => {
        const list = classes.split(' ');

        assert.ok(list.some((entry) => /^text-cape-neutral-\d+$/.test(entry)));
        assert.ok(list.some((entry) => /^dark:text-cape-neutral-\d+$/.test(entry)));
    });
}
