import { expect, test } from '@playwright/test';

const manager = (page) => page.locator('.cape-file-manager');
const row = (page, name) => manager(page).locator('[data-item-key]').filter({ hasText: name });
const requests = (page) => page.evaluate(() => window.backendRequests);
const onMac = (page) => page.evaluate(() => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));

test.describe('file manager on a backend of the application\'s own', () => {
    let problems;

    test.beforeEach(async ({ page }) => {
        problems = [];
        page.on('pageerror', (error) => problems.push(error.message));
        await page.goto('/filemanager.html');
        await expect(row(page, 'readme.txt')).toBeVisible();
    });

    test('shows the folder it was given without asking the backend for it', async ({ page }) => {
        await expect(row(page, 'Contracts')).toBeVisible();
        await expect(row(page, 'Photos')).toBeVisible();
        expect((await requests(page)).filter((request) => request.url === '/fm/contents' && !request.params.folder)).toEqual([]);
        expect(problems).toEqual([]);
    });

    test('opens a folder and makes the place linkable', async ({ page }) => {
        await row(page, 'Contracts').dblclick();

        await expect(row(page, 'offer.pdf')).toBeVisible();
        await expect(page).toHaveURL(/folder=1/);
        await expect(manager(page).getByRole('navigation', { name: 'Folder path' })).toContainText('Contracts');
        expect(await requests(page)).toContainEqual({ method: 'GET', url: '/fm/contents', params: { volume: 'shared', folder: 1 } });
    });

    test('goes back with the toolbar', async ({ page }) => {
        await row(page, 'Contracts').dblclick();
        await expect(row(page, 'offer.pdf')).toBeVisible();

        await manager(page).getByRole('button', { name: 'Back' }).click();

        await expect(row(page, 'readme.txt')).toBeVisible();
    });

    test('finds files below the current folder', async ({ page }) => {
        await manager(page).getByPlaceholder('Search in Shared').fill('signed');

        await expect(row(page, 'signed.pdf')).toBeVisible();
        await expect(row(page, 'readme.txt')).toHaveCount(0);
    });

    test('a search without a hit is cleared with a button', async ({ page }) => {
        await manager(page).getByPlaceholder('Search in Shared').fill('nowhere');

        const clear = manager(page).locator('button.cape-button', { hasText: 'Clear search' });

        await clear.click();

        await expect(clear).toHaveCount(0);
        await expect(row(page, 'readme.txt')).toBeVisible();
    });

    test('a trash that could not be loaded is asked for again with a button', async ({ page }) => {
        await row(page, 'readme.txt').click();
        await page.keyboard.press((await onMac(page)) ? 'Meta+Backspace' : 'Delete');
        await expect(row(page, 'readme.txt')).toHaveCount(0);
        await page.evaluate(() => { window.trashFails = true; });
        await manager(page).getByRole('button', { name: 'Trash' }).click();

        const again = manager(page).locator('button.cape-button', { hasText: 'Try again' });

        await expect(again).toBeVisible();
        await page.evaluate(() => { window.trashFails = false; });
        await again.click();

        await expect(manager(page).getByText('readme.txt', { exact: true })).toBeVisible();
    });

    test('creates a folder and lets it be named', async ({ page }) => {
        await row(page, 'readme.txt').click();
        await page.keyboard.press((await onMac(page)) ? 'Meta+Shift+N' : 'Control+Shift+N');

        const name = manager(page).locator('[data-item-key] input');
        await expect(name).toHaveValue('New folder');
        await name.fill('Invoices');
        await name.press('Enter');

        await expect(row(page, 'Invoices')).toBeVisible();
        expect(await requests(page)).toContainEqual({ method: 'PUT', url: '/fm/folders/100', body: { name: 'Invoices' } });
    });

    test('moves a file to the trash and brings it back on undo', async ({ page }) => {
        await row(page, 'readme.txt').click();
        await page.keyboard.press((await onMac(page)) ? 'Meta+Backspace' : 'Delete');

        await expect(row(page, 'readme.txt')).toHaveCount(0);
        await expect(manager(page).getByText('moved to trash')).toBeVisible();

        await manager(page).getByRole('button', { name: /Undo/ }).click();

        await expect(row(page, 'readme.txt')).toBeVisible();
        expect(await requests(page)).toContainEqual({ method: 'POST', url: '/fm/trash/restore', body: { folders: [], files: [11] } });
    });

    test('uploads chosen files into the current folder', async ({ page }) => {
        await manager(page).locator('input[type="file"]').first().setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });

        await expect(row(page, 'notes.txt')).toBeVisible();
        expect(await requests(page)).toContainEqual({ method: 'POST', url: '/fm/files', body: { form: ['files[]', 'paths[]', 'volume'] } });
    });

    test('copies a file into another folder with the keyboard', async ({ page }) => {
        const mod = (await onMac(page)) ? 'Meta' : 'Control';

        await row(page, 'readme.txt').click();
        await page.keyboard.press(mod + '+C');
        await row(page, 'Photos').dblclick();
        await expect(page).toHaveURL(/folder=2/);
        await page.keyboard.press(mod + '+V');

        await expect(row(page, 'readme.txt')).toBeVisible();
        expect(await requests(page)).toContainEqual({ method: 'POST', url: '/fm/items/copy', body: { folders: [], files: [11], target_volume: 'shared', target_id: 2 } });
    });

    test('moves a file with the keyboard and moves it back on undo', async ({ page }) => {
        const mod = (await onMac(page)) ? 'Meta' : 'Control';

        await row(page, 'readme.txt').click();
        await page.keyboard.press(mod + '+C');
        await row(page, 'Photos').dblclick();
        await expect(page).toHaveURL(/folder=2/);
        await page.keyboard.press(mod + '+Alt+V');
        await expect(row(page, 'readme.txt')).toBeVisible();

        await page.keyboard.press(mod + '+Z');

        await expect(row(page, 'readme.txt')).toHaveCount(0);
        expect((await requests(page)).filter((request) => request.url === '/fm/items/move')).toHaveLength(2);
    });

    test('moves a file by dragging it onto a folder', async ({ page }) => {
        await row(page, 'readme.txt').dragTo(row(page, 'Contracts'));

        await expect(row(page, 'readme.txt')).toHaveCount(0);
        expect(await requests(page)).toContainEqual({ method: 'PUT', url: '/fm/items/move', body: { folders: [], files: [11], target_volume: 'shared', target_id: 1 } });
    });

    test('puts a file back from the trash', async ({ page }) => {
        await row(page, 'readme.txt').click();
        await page.keyboard.press((await onMac(page)) ? 'Meta+Backspace' : 'Delete');
        await expect(row(page, 'readme.txt')).toHaveCount(0);

        await manager(page).getByRole('button', { name: 'Trash' }).click();
        await expect(manager(page).getByText('readme.txt', { exact: true })).toBeVisible();
        await manager(page).getByText('readme.txt', { exact: true }).click({ button: 'right' });
        await page.getByText('Put back', { exact: true }).click();

        await expect(row(page, 'readme.txt')).toBeVisible();
    });

    test('empties the trash only after a confirmation', async ({ page }) => {
        await row(page, 'readme.txt').click();
        await page.keyboard.press((await onMac(page)) ? 'Meta+Backspace' : 'Delete');
        await expect(row(page, 'readme.txt')).toHaveCount(0);
        await manager(page).getByRole('button', { name: 'Trash' }).click();

        await manager(page).getByRole('button', { name: 'Empty trash' }).click();
        await expect(page.getByText('Empty the trash?')).toBeVisible();
        await page.getByRole('dialog').getByRole('button', { name: 'Empty trash' }).click();

        await expect(row(page, 'Contracts')).toBeVisible();
        await expect(manager(page).getByRole('button', { name: 'Trash' })).toHaveCount(0);
        expect(await requests(page)).toContainEqual({ method: "DELETE", url: "/fm/trash?volume=shared", body: {} });
    });

    test('hides and shows the details column and remembers the choice', async ({ page }) => {
        const details = manager(page).locator('.cape-file-manager__info');
        const list = manager(page).locator('[data-item-key]').first();
        const widthBefore = (await list.boundingBox()).width;

        await expect(details).toBeVisible();
        await manager(page).getByRole('button', { name: 'Hide details' }).click();

        await expect(details).toHaveCount(0);
        expect((await list.boundingBox()).width).toBeGreaterThan(widthBefore);
        await expect.poll(async () => (await requests(page)).some((request) => request.url === '/fm/preferences' && request.body.info_open === false)).toBe(true);

        await manager(page).getByRole('button', { name: 'Show details' }).click();
        await expect(details).toBeVisible();
    });

    test('opens a second tab and switches between them', async ({ page }) => {
        await page.keyboard.press('Alt+T');
        await expect(manager(page).getByRole('button', { name: 'New tab' })).toBeVisible();

        await row(page, 'Contracts').dblclick();
        await expect(row(page, 'offer.pdf')).toBeVisible();
        await manager(page).getByRole('button', { name: 'Close tab' }).last().click();

        await expect(manager(page).getByRole('button', { name: 'New tab' })).toHaveCount(0);
        await expect.poll(async () => (await requests(page)).some((request) => request.url === '/fm/preferences' && Boolean(request.body.tabs))).toBe(true);
    });

    test('the arrow keys walk the tabs and leave the list alone', async ({ page }) => {
        await page.keyboard.press('Alt+T');
        await row(page, 'Contracts').dblclick();
        await expect(row(page, 'offer.pdf')).toBeVisible();

        const tabs = manager(page).getByRole('tab');

        await tabs.last().focus();
        await page.keyboard.press('ArrowLeft');
        await expect(row(page, 'readme.txt')).toBeVisible();
        await expect(tabs.first()).toBeFocused();
        await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
        await page.keyboard.press('ArrowRight');
        await expect(row(page, 'offer.pdf')).toBeVisible();
    });

    test('a folder of the tree and a button of the toolbar answer Enter while a file is selected', async ({ page }) => {
        await row(page, 'readme.txt').click();
        await manager(page).getByRole('navigation', { name: 'Folders' }).getByRole('button', { name: 'Contracts' }).focus();
        await page.keyboard.press('Enter');
        await expect(row(page, 'offer.pdf')).toBeVisible();

        await row(page, 'offer.pdf').click();
        await manager(page).getByRole('button', { name: 'Back' }).focus();
        await page.keyboard.press('Enter');
        await expect(row(page, 'readme.txt')).toBeVisible();
        await expect(manager(page).locator('[data-item-key] input')).toHaveCount(0);
    });

    test('switches to thumbnails and remembers the choice', async ({ page }) => {
        await manager(page).getByRole('radio', { name: 'Thumbnails' }).click();

        await expect(row(page, 'readme.txt')).toBeVisible();
        expect(await requests(page)).toContainEqual(expect.objectContaining({ method: 'PUT', url: '/fm/view', body: expect.objectContaining({ mode: 'grid' }) }));
    });

    test('previews a file with the space bar', async ({ page }) => {
        await row(page, 'readme.txt').click();
        await page.keyboard.press('Space');

        await expect(page.getByRole('dialog')).toContainText('readme.txt');
    });

    test('frames a white picture in the preview, so it stands out from a light background', async ({ page }) => {
        await row(page, 'Photos').dblclick();
        await row(page, 'snowfield.svg').click();
        await page.keyboard.press('Space');

        const picture = page.getByRole('dialog').getByRole('img', { name: 'snowfield.svg' });
        await expect(picture).toBeVisible();
        expect(await picture.evaluate((element) => getComputedStyle(element).boxShadow)).not.toBe('none');
    });

    test('shows a file\'s details and takes a comment', async ({ page }) => {
        await row(page, 'readme.txt').click();

        const comment = manager(page).getByPlaceholder(/comment/i);
        await comment.fill('Checked.');
        await comment.press('ControlOrMeta+Enter');

        await expect(manager(page).getByText('Checked.')).toBeVisible();
    });
});

test.describe('file manager embedded in another page', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/filemanager.html?embedded');
        await expect(row(page, 'readme.txt')).toBeVisible();
    });

    test('leaves the address and the history of the page alone and keeps its own way back', async ({ page }) => {
        const before = await page.evaluate(() => ({ url: window.location.href, entries: history.length }));

        await row(page, 'Contracts').dblclick();
        await expect(row(page, 'offer.pdf')).toBeVisible();
        expect(await page.evaluate(() => ({ url: window.location.href, entries: history.length }))).toEqual(before);

        await manager(page).getByRole('button', { name: 'Back' }).click();
        await expect(row(page, 'readme.txt')).toBeVisible();
        await manager(page).getByRole('button', { name: 'Forward' }).click();
        await expect(row(page, 'offer.pdf')).toBeVisible();
        expect(await page.evaluate(() => window.location.href)).toBe(before.url);
    });

    test('fills the frame it stands in instead of the window', async ({ page }) => {
        const frame = await page.locator('#embedded-frame').boundingBox();
        const window = await manager(page).locator('section').first().boundingBox();

        expect(Math.round(window.height)).toBe(Math.round(frame.height));
    });

    test('answers a shortcut only while it is worked in', async ({ page }) => {
        await page.locator('h1').click();
        await page.mouse.move(5, 5);
        await page.keyboard.press('Alt+T');
        await expect(manager(page).getByRole('button', { name: 'New tab' })).toHaveCount(0);

        await row(page, 'readme.txt').hover();
        await page.keyboard.press('Alt+T');
        await expect(manager(page).getByRole('button', { name: 'New tab' })).toBeVisible();
    });
});
