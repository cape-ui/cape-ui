import { expect, test } from '@playwright/test';
import { clippedValues } from './clippedValues.js';
import { componentPages, walk } from './docs.js';

test('no example cuts a value off', async ({ page }) => {
    expect(await walk(page, componentPages, clippedValues)).toEqual({});
});
