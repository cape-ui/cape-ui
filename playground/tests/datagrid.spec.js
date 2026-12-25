import { expect, test } from '@playwright/test';

const table = (page) => page.locator('#invoices');
const bodyRows = (page) => table(page).locator('tbody tr');
const requests = (page) => page.evaluate(() => window.backendRequests);

test.describe('datagrid on a backend of the application\'s own', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/datagrid.html');
        await expect(bodyRows(page)).toHaveCount(10);
    });

    test('asks the provided client for rows and shows them', async ({ page }) => {
        await expect(bodyRows(page).first()).toContainText('INV-1000');
        await expect(table(page)).toContainText('87');

        const [first] = await requests(page);

        expect(first).toMatchObject({ method: 'GET', url: '/invoices', params: { sort: 'number', dir: 'asc', page: 1, perPage: 10 } });
    });

    test('narrows by search and mirrors it into the address', async ({ page }) => {
        await table(page).getByPlaceholder('Search invoices').fill('Lagoon');

        await expect(bodyRows(page).first()).toContainText('Lagoon Ltd');
        await expect(page).toHaveURL(/q=Lagoon/);
        await expect(bodyRows(page).filter({ hasNotText: 'Lagoon Ltd' })).toHaveCount(0);
    });

    test('rows per page and the page are picked from the menu of the library', async ({ page }) => {
        await expect(table(page).locator('select')).toHaveCount(0);

        await table(page).getByRole('combobox', { name: 'Per page' }).click();
        await page.getByRole('option', { name: '25 / page' }).click();
        await expect(bodyRows(page)).toHaveCount(25);
        expect((await requests(page)).at(-1).params).toMatchObject({ perPage: 25, page: 1 });

        await table(page).getByRole('combobox', { name: 'Page', exact: true }).click();
        await page.getByRole('option', { name: '2', exact: true }).click();
        await expect(page).toHaveURL(/page=2/);
        await expect(table(page).getByRole('combobox', { name: 'Page', exact: true })).toHaveText('2');
    });

    test('sorts by a column', async ({ page }) => {
        await table(page).getByRole('button', { name: 'Total' }).click();

        await expect(page).toHaveURL(/sort=total/);
        await expect(bodyRows(page).first()).not.toContainText('INV-1000');

        const totals = (await bodyRows(page).locator('td:last-child').allTextContents()).map(Number);

        expect(totals).toEqual([...totals].sort((a, b) => b - a));
    });

    test('moves to the next page', async ({ page }) => {
        await table(page).getByRole('button', { name: '2', exact: true }).click();

        await expect(bodyRows(page).first()).toContainText('INV-1010');
        await expect(page).toHaveURL(/page=2/);
    });

    test('keeps a named table apart from the one beside it', async ({ page }) => {
        const reminders = page.locator('#reminders');

        await reminders.getByRole('button', { name: '2', exact: true }).click();

        await expect(reminders.locator('tbody tr').first()).toContainText('INV-1005');
        await expect(page).toHaveURL(/due\.page=2/);
        await expect(page).not.toHaveURL(/[?&]page=/);
        await expect(bodyRows(page).first()).toContainText('INV-1000');

        await table(page).getByRole('button', { name: '3', exact: true }).click();

        await expect(bodyRows(page).first()).toContainText('INV-1020');
        await expect(page).toHaveURL(/due\.page=2/);
        await expect(reminders.locator('tbody tr').first()).toContainText('INV-1005');
    });

    test('restores a named table from its own part of a deep link', async ({ page }) => {
        await page.goto('/datagrid.html?due.page=3');

        await expect(page.locator('#reminders tbody tr').first()).toContainText('INV-1010');
        await expect(bodyRows(page).first()).toContainText('INV-1000');
    });

    test('leaves the address alone for a table that opts out', async ({ page }) => {
        const archive = page.locator('#archive');

        await archive.getByRole('button', { name: '2', exact: true }).click();

        await expect(archive.locator('tbody tr').first()).toContainText('INV-1005');
        expect(new URL(page.url()).search).toBe('');

        await page.goto('/datagrid.html?page=2');

        await expect(bodyRows(page).first()).toContainText('INV-1010');
        await expect(archive.locator('tbody tr').first()).toContainText('INV-1000');
    });

    test('stays at a table further down the page when it is paged', async ({ page }) => {
        const archive = page.locator('#archive');

        await page.setViewportSize({ width: 1920, height: 500 });
        await archive.evaluate((node) => window.scrollTo({ top: window.scrollY + node.getBoundingClientRect().top - 40 }));

        const before = await page.evaluate(() => window.scrollY);

        expect(before).toBeGreaterThan(200);

        await archive.getByRole('button', { name: '2', exact: true }).click();
        await expect(archive.locator('tbody tr').first()).toContainText('INV-1005');

        expect(await page.evaluate(() => window.scrollY)).toBe(before);
    });

    test('brings the top of a table back when it is paged from below', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 260 });
        await table(page).evaluate((node) => window.scrollTo({ top: window.scrollY + node.getBoundingClientRect().bottom - 250 }));

        expect(await table(page).evaluate((node) => node.getBoundingClientRect().top)).toBeLessThan(0);

        await table(page).getByRole('button', { name: '2', exact: true }).click();
        await expect(bodyRows(page).first()).toContainText('INV-1010');

        const top = await table(page).evaluate((node) => node.getBoundingClientRect().top);

        expect(top).toBeGreaterThanOrEqual(0);
        expect(top).toBeLessThan(40);
    });

    test('starts the rows of a fixed-height table over on a new page', async ({ page }) => {
        const ledger = page.locator('#ledger');
        const rowsBox = ledger.locator('table').locator('xpath=..');

        await rowsBox.evaluate((node) => node.scrollTo({ top: node.scrollHeight }));

        expect(await rowsBox.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);

        await ledger.getByRole('button', { name: '2', exact: true }).click();
        await expect(ledger.locator('tbody tr').first()).toContainText('INV-1005');

        expect(await rowsBox.evaluate((node) => node.scrollTop)).toBe(0);
    });

    test('restores a deep link', async ({ page }) => {
        await page.goto('/datagrid.html?q=Kelp&sort=total&dir=desc');

        await expect(bodyRows(page).first()).toContainText('Kelp Supply');
        await expect(table(page).getByPlaceholder('Search invoices')).toHaveValue('Kelp');
    });
});

test('the toolbar of a table blurs nothing, as nothing is ever behind it', async ({ page }) => {
    await page.goto('/datagrid.html');
    await expect(page.locator('.cape-data-table > .sticky').first()).toHaveCSS('backdrop-filter', 'none');
});
