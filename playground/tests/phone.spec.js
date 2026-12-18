import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true });

test.describe('on a phone', () => {
    test('a table wider than the screen scrolls by itself and leaves the page in place', async ({ page }) => {
        await page.goto('/index.html');

        const table = page.locator('.cape-table').first();
        const region = page.locator('.cape-table__region').first();

        await table.evaluate((node) => {
            node.style.minWidth = '900px';
        });

        expect(await region.evaluate((node) => node.scrollWidth > node.clientWidth && node.scrollHeight === node.clientHeight)).toBe(true);
        expect(await region.evaluate((node) => node.getBoundingClientRect().right <= window.innerWidth)).toBe(true);
        expect(await region.evaluate((node) => {
            node.scrollLeft = 200;

            return node.scrollLeft;
        })).toBe(200);
    });

    test('what a pointer would reveal in the file manager is visible without one', async ({ page }) => {
        await page.goto('/filemanager.html');

        const row = page.locator('.cape-file-manager [data-item-key]').filter({ hasText: 'readme.txt' });

        await expect(row).toBeVisible();

        const faded = await row.locator('button').evaluateAll((buttons) => buttons.filter((button) => !button.checkVisibility({ opacityProperty: true })).length);

        expect(await row.locator('button').count()).toBeGreaterThan(0);
        expect(faded).toBe(0);
    });

    test('a small control answers a finger beside it', async ({ page }) => {
        await page.goto('/filemanager.html');

        const expand = page.locator('.cape-file-manager [data-item-key]').filter({ hasText: 'Contracts' }).getByRole('button', { name: 'Expand' });
        const box = await expand.boundingBox();

        expect(box.width).toBeLessThan(24);
        await page.touchscreen.tap(box.x - 5, box.y + box.height / 2);

        await expect(page.locator('.cape-file-manager [data-item-key]').filter({ hasText: 'Contracts' }).getByRole('button', { name: 'Collapse' })).toBeVisible();
    });
});
