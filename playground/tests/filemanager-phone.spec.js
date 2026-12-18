import { expect, test } from '@playwright/test';

const manager = (page) => page.locator('.cape-file-manager');
const row = (page, name) => manager(page).locator('[data-item-key]').filter({ hasText: name });
const sheet = (page) => page.getByRole('dialog');
const requests = (page) => page.evaluate(() => window.backendRequests);

async function hold(page, name) {
    const target = row(page, name);
    const box = await target.boundingBox();
    const at = { pointerType: 'touch', isPrimary: true, button: 0, clientX: box.x + 40, clientY: box.y + box.height / 2 };

    await target.dispatchEvent('pointerdown', at);
    await page.waitForTimeout(650);
    await target.dispatchEvent('pointerup', at);
}

test.describe('file manager on a phone', () => {
    test.use({ viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true });

    let problems;

    test.beforeEach(async ({ page }) => {
        problems = [];
        page.on('pageerror', (error) => problems.push(error.message));
        await page.goto('/filemanager.html');
        await expect(row(page, 'readme.txt')).toBeVisible();
    });

    test('shows two-line rows under a header with the folder name and a search across the width', async ({ page }) => {
        await expect(manager(page).getByRole('columnheader')).toHaveCount(0);
        await expect(row(page, 'Contracts')).toContainText('3 items');
        await expect(manager(page).getByRole('button', { name: 'Keyboard shortcuts' })).toHaveCount(0);

        const search = await manager(page).getByPlaceholder('Search in Shared').boundingBox();

        expect(search.width).toBeGreaterThan(340);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(402);
        expect(problems).toEqual([]);
    });

    test('a tap opens a folder, the path stands under its name and the way up leads back', async ({ page }) => {
        await row(page, 'Contracts').tap();

        await expect(row(page, 'offer.pdf')).toBeVisible();
        await expect(manager(page).getByRole('button', { name: 'Contracts' })).toContainText('Shared');

        await manager(page).getByRole('button', { name: 'Up' }).tap();

        await expect(row(page, 'readme.txt')).toBeVisible();
        await expect(manager(page).getByRole('button', { name: 'Up' })).toHaveCount(0);
    });

    test('a tap on a file previews it', async ({ page }) => {
        await row(page, 'readme.txt').tap();

        await expect(page.getByRole('dialog').filter({ hasText: 'readme.txt' })).toBeVisible();
    });

    test('the folder name opens every place and a tap there goes to it', async ({ page }) => {
        await manager(page).getByRole('button', { name: 'Shared' }).tap();

        await expect(sheet(page)).toContainText('Go to');
        await sheet(page).getByRole('button', { name: 'Photos' }).tap();

        await expect(sheet(page)).toHaveCount(0);
        await expect(page).toHaveURL(/folder=2/);
    });

    test('the three dots open a file\'s menu and Rename edits the name in its row', async ({ page }) => {
        await row(page, 'readme.txt').getByRole('button', { name: 'Actions' }).tap();

        await expect(sheet(page)).toContainText('Dec 1, 2026');
        await sheet(page).getByRole('menuitem', { name: 'Rename' }).tap();
        await expect(sheet(page)).toHaveCount(0);

        const name = manager(page).locator('[data-item-key] input');

        await expect(name).toBeFocused();
        await expect(name).toHaveValue('readme.txt');
        await name.fill('notes.txt');
        await name.press('Enter');

        await expect(row(page, 'notes.txt')).toBeVisible();
        expect(await requests(page)).toContainEqual({ method: 'PUT', url: '/fm/files/11', body: { name: 'notes.txt' } });
    });

    test('Details shows the facts of an item in a sheet', async ({ page }) => {
        await row(page, 'Contracts').getByRole('button', { name: 'Actions' }).tap();
        await sheet(page).getByRole('menuitem', { name: 'Details' }).tap();

        const details = sheet(page).filter({ hasText: 'Folder · 3 items' });

        await expect(details).toBeVisible();
        await details.getByRole('button', { name: 'Close' }).tap();
        await expect(sheet(page)).toHaveCount(0);
    });

    test('the plus adds a folder', async ({ page }) => {
        await manager(page).getByRole('button', { name: 'Add' }).tap();
        await sheet(page).getByRole('menuitem', { name: 'New folder' }).tap();

        const name = manager(page).locator('[data-item-key] input');

        await expect(name).toHaveValue('New folder');
        await name.fill('Invoices');
        await name.press('Enter');

        await expect(row(page, 'Invoices')).toBeVisible();
    });

    test('holding a row starts selecting, a tap adds a row and the bar acts on all of them', async ({ page }) => {
        await hold(page, 'readme.txt');

        await expect(manager(page).getByText('1 selected')).toBeVisible();
        await expect(row(page, 'readme.txt')).toHaveAttribute('aria-selected', 'true');

        await row(page, 'Photos').tap();
        await expect(manager(page).getByText('2 selected')).toBeVisible();
        await expect(page).not.toHaveURL(/folder=2/);

        await manager(page).getByRole('button', { name: 'Copy' }).tap();

        await expect(manager(page).getByText('2 copied')).toBeVisible();
        await expect(manager(page).getByRole('button', { name: 'End selection' })).toHaveCount(0);
    });

    test('selecting ends with its button and when the last row is taken off', async ({ page }) => {
        await hold(page, 'readme.txt');
        await manager(page).getByRole('button', { name: 'Select all' }).tap();
        await expect(manager(page).getByText('3 selected')).toBeVisible();

        await manager(page).getByRole('button', { name: 'End selection' }).tap();
        await expect(manager(page).getByPlaceholder('Search in Shared')).toBeVisible();

        await hold(page, 'readme.txt');
        await row(page, 'readme.txt').tap();
        await expect(manager(page).getByRole('button', { name: 'End selection' })).toHaveCount(0);
    });

    test('Move to trash in the bar removes the selected rows', async ({ page }) => {
        await hold(page, 'readme.txt');
        await manager(page).getByRole('button', { name: 'Trash' }).tap();

        await expect(row(page, 'readme.txt')).toHaveCount(0);
        await expect(manager(page).getByPlaceholder('Search in Shared')).toBeVisible();
    });

    test('the trash shows two-line rows and puts an item back from its sheet', async ({ page }) => {
        await hold(page, 'readme.txt');
        await manager(page).getByRole('button', { name: 'Trash' }).tap();
        await expect(row(page, 'readme.txt')).toHaveCount(0);

        await manager(page).getByRole('button', { name: 'Shared' }).tap();
        await sheet(page).getByRole('button', { name: 'Trash' }).tap();

        const entry = manager(page).locator('.cape-file-manager__compact-trash li').filter({ hasText: 'readme.txt' });

        await expect(entry).toBeVisible();
        await expect(manager(page).getByRole('columnheader')).toHaveCount(0);

        await entry.tap();
        await sheet(page).getByRole('menuitem', { name: 'Put back' }).tap();

        await expect(entry).toHaveCount(0);
        expect(await requests(page)).toContainEqual({ method: 'POST', url: '/fm/trash/restore', body: { folders: [], files: [11] } });
    });

    test('a small control in the places answers a finger beside it', async ({ page }) => {
        await manager(page).getByRole('button', { name: 'Shared' }).tap();

        await expect(sheet(page)).not.toHaveClass(/cape-sheet-enter/);

        const expand = sheet(page).getByRole('button', { name: 'Expand', exact: true }).first();
        const box = await expand.boundingBox();

        expect(box.width).toBeLessThan(24);
        await page.touchscreen.tap(box.x - 5, box.y + box.height / 2);

        await expect(sheet(page).getByRole('button', { name: 'Collapse', exact: true }).first()).toBeVisible();
    });
});

test.describe('file manager in a narrow column of a wide page', () => {
    test('takes the phone form and goes back to the wide one when the column grows', async ({ page }) => {
        await page.goto('/filemanager.html');
        await expect(row(page, 'readme.txt')).toBeVisible();
        await expect(manager(page).getByRole('columnheader').first()).toBeVisible();

        await manager(page).evaluate((node) => {
            node.style.maxWidth = '600px';
        });

        await expect(manager(page).getByRole('columnheader')).toHaveCount(0);
        await expect(manager(page).getByRole('button', { name: 'Up' })).toHaveCount(0);
        await expect(manager(page).getByPlaceholder('Search in Shared')).toBeVisible();

        await manager(page).evaluate((node) => {
            node.style.maxWidth = '';
        });

        await expect(manager(page).getByRole('columnheader').first()).toBeVisible();
    });
});
