import { expect, test } from '@playwright/test';

const dialog = (page) => page.getByRole('dialog');
const field = (page) => dialog(page).getByRole('textbox', { name: 'Search' });
const options = (page) => dialog(page).getByRole('option');

test.describe('search on a backend of the application\'s own', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/search.html');
    });

    test('opens from the trigger and from the shortcut', async ({ page }) => {
        await page.getByRole('button', { name: 'Search' }).click();
        await expect(dialog(page)).toBeVisible();
        await expect(dialog(page).getByText('to navigate')).toBeVisible();

        await page.keyboard.press('Escape');
        await expect(dialog(page)).toBeHidden();

        await page.keyboard.press('Control+k');
        await expect(dialog(page)).toBeVisible();
    });

    test('groups what the backend found', async ({ page }) => {
        await page.getByRole('button', { name: 'Search' }).click();
        await field(page).fill('Atoll');

        await expect(options(page)).toHaveCount(2);
        await expect(dialog(page).getByRole('heading', { name: 'Invoices' })).toBeVisible();
        await expect(dialog(page).getByRole('heading', { name: 'Customers' })).toBeVisible();

        const requests = await page.evaluate(() => window.backendRequests);

        expect(requests.at(-1)).toMatchObject({ method: 'GET', url: '/search', params: { q: 'Atoll' } });
    });

    test('opens the chosen hit through the navigator and reports it as recent', async ({ page }) => {
        await page.getByRole('button', { name: 'Search' }).click();
        await field(page).fill('Lagoon');
        await expect(options(page)).toHaveCount(2);

        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');

        await expect(dialog(page)).toBeHidden();
        expect(await page.evaluate(() => window.visited)).toEqual(['/customers/Lagoon%20Ltd']);

        const requests = await page.evaluate(() => window.backendRequests);

        expect(requests.at(-1)).toMatchObject({ method: 'POST', url: '/search/recent', body: { title: 'Lagoon Ltd' } });
    });

    test('starts empty again after a hit was opened', async ({ page }) => {
        await page.getByRole('button', { name: 'Search' }).click();
        await field(page).fill('Lagoon');
        await expect(options(page)).toHaveCount(2);
        await page.keyboard.press('Enter');
        await expect(dialog(page)).toBeHidden();

        await page.getByRole('button', { name: 'Search' }).click();

        await expect(field(page)).toHaveValue('');
    });

    test('keeps what was typed when it is only closed', async ({ page }) => {
        await page.getByRole('button', { name: 'Search' }).click();
        await field(page).fill('Lagoon');
        await page.keyboard.press('Escape');
        await expect(dialog(page)).toBeHidden();

        await page.getByRole('button', { name: 'Search' }).click();

        await expect(field(page)).toHaveValue('Lagoon');
    });

    test('opens on another key when told to, and names it', async ({ page }) => {
        await page.goto('/search.html?shortcut=j');

        await expect(page.getByRole('button', { name: 'Search' })).toContainText(/Ctrl J|⌘J/);

        await page.keyboard.press('Control+k');
        await expect(dialog(page)).toBeHidden();

        await page.keyboard.press('Control+j');
        await expect(dialog(page)).toBeVisible();
    });

    test('leaves the keyboard alone when the shortcut is off', async ({ page }) => {
        await page.goto('/search.html?shortcut=off');

        await expect(page.getByRole('button', { name: 'Search' })).not.toContainText(/Ctrl|⌘/);

        await page.keyboard.press('Control+k');
        await expect(dialog(page)).toBeHidden();

        await page.getByRole('button', { name: 'Search' }).click();
        await expect(dialog(page)).toBeVisible();
    });

    test('says so when nothing matches', async ({ page }) => {
        await page.getByRole('button', { name: 'Search' }).click();
        await field(page).fill('zzz');

        await expect(dialog(page).getByText('No results for "zzz".')).toBeVisible();
    });

    test('offers the tips the backend sent', async ({ page }) => {
        await page.getByRole('button', { name: 'Search' }).click();
        await dialog(page).getByRole('button', { name: 'Search tips' }).click();
        await page.getByRole('button', { name: /INV-1042/ }).click();

        await expect(field(page)).toHaveValue('INV-1042');
        await expect(options(page)).toHaveCount(1);
    });
});
