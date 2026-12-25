import { expect, test } from '@playwright/test';

const bodyRows = (page) => page.locator('.cape-list-view tbody tr');
const requests = (page) => page.evaluate(() => window.backendRequests);

test.describe('list view block', () => {
    let problems;

    test.beforeEach(async ({ page }) => {
        problems = [];
        page.on('pageerror', (error) => problems.push(error.message));
        await page.goto('/blocks.html');
        await expect(bodyRows(page)).toHaveCount(30);
    });

    test('opens unfiltered, sorted by the newest, without errors', async ({ page }) => {
        const [first] = await requests(page);

        expect(first).toMatchObject({ method: 'GET', url: '/invoices', params: { sort: 'created_at', dir: 'desc', page: 1, perPage: 30 } });
        expect(first.params).not.toHaveProperty('cols');
        expect(first.params).not.toHaveProperty('mode');
        expect(problems).toEqual([]);
    });

    test('the floating footer is solid', async ({ page }) => {
        const bar = page.locator('.floating-bar');

        await expect(bar).toHaveCSS('background-color', 'rgb(255, 255, 255)');
        await expect(bar).toHaveCSS('backdrop-filter', 'none');
    });

    test('a scope narrows the list and goes back to the first page', async ({ page }) => {
        await page.getByRole('tab', { name: 'Paid', exact: true }).click();

        await expect(page).toHaveURL(/scope=paid/);
        expect((await requests(page)).at(-1).params).toMatchObject({ scope: 'paid', page: 1 });
    });

    test('hiding a column removes it and reports the choice', async ({ page }) => {
        await expect(page.locator('.cape-list-view thead th')).toHaveCount(5);

        await page.getByRole('button', { name: 'Columns' }).click();
        await page.getByRole('menuitemcheckbox', { name: 'Customer' }).click();

        await expect(page.locator('.cape-list-view thead th')).toHaveCount(4);
        await expect(page).toHaveURL(/cols=/);
        expect(JSON.parse(await page.locator('#remembered').textContent())).toContainEqual({ key: 'columns', value: '-customer' });
    });

    test('the filter panel narrows by date and counts the filter on its toggle', async ({ page }) => {
        const toggle = page.getByRole('button', { name: 'Filters' });

        if (!(await page.getByText('Reset filters').isVisible())) {
            await toggle.click();
        }

        await page.getByPlaceholder('Any time').fill('2026-03-01 - 2026-03-31');
        await page.getByPlaceholder('Any time').press('Enter');

        await expect.poll(async () => (await requests(page)).at(-1).params).toMatchObject({ created_from: '2026-03-01', created_until: '2026-03-31' });
        await expect(page.locator('.cape-list-view')).toContainText('2026-03-');

        await page.getByRole('button', { name: 'Reset filters' }).click();
        await expect.poll(async () => (await requests(page)).at(-1).params.created_from).toBe('');
    });

    test('a filter can be saved as a view and opened again', async ({ page }) => {
        await page.getByPlaceholder('Search').fill('Lagoon');
        await expect(bodyRows(page).first()).toContainText('Lagoon Ltd');

        await page.getByRole('button', { name: 'Views' }).click();
        await page.getByRole('menuitem', { name: 'Save view' }).click();
        await page.getByPlaceholder('Name this view').fill('Lagoon only');
        await page.keyboard.press('Enter');

        expect(await requests(page)).toContainEqual({ method: 'POST', url: '/invoices/views', body: { name: 'Lagoon only', payload: { q: 'Lagoon' } } });
        await expect(page).toHaveURL(/view=view-1/);
    });

    test('the toolbar menus are worked with the keyboard like every other menu', async ({ page }) => {
        await page.getByRole('button', { name: 'Sort', exact: true }).focus();
        await page.keyboard.press('ArrowDown');
        await expect(page.getByRole('menuitemradio', { name: /Created/ })).toBeFocused();
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');

        await expect(page.getByRole('menu')).toHaveCount(0);
        await expect(page).toHaveURL(/sort=total/);

        await page.getByRole('button', { name: 'Columns' }).click();
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');
        await expect(page.getByRole('menu')).toBeVisible();
        await expect(page.locator('.cape-list-view thead th')).toHaveCount(4);
        await page.keyboard.press('Escape');
        await expect(page.getByRole('menu')).toHaveCount(0);
    });

    test('cards replace the table and the choice is reported', async ({ page }) => {
        await page.getByRole('radio', { name: 'Cards' }).click();

        await expect(page.locator('.cape-list-view table')).toHaveCount(0);
        await expect(page.locator('.cape-list-view')).toContainText('INV-');
        expect(JSON.parse(await page.locator('#remembered').textContent())).toContainEqual({ key: 'mode', value: 'cards' });
    });

    test('a search that matches nothing says so and offers the way back', async ({ page }) => {
        await page.getByPlaceholder('Search').fill('zzzz');
        await expect(page.getByText('Nothing matches this search.')).toBeVisible();

        await page.getByRole('button', { name: 'Clear search and filters' }).click();

        await expect(bodyRows(page)).toHaveCount(30);
    });
});

test.describe('free view block', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/blocks.html?block=free');
        await expect(page.getByRole('heading', { name: 'Inbound Performance' })).toBeVisible();
    });

    test('the save button waits for a change and hands over the values', async ({ page }) => {
        const save = page.getByRole('button', { name: 'Save changes' });
        await expect(save).toBeDisabled();

        await page.getByLabel('Daily goal').fill('150');
        await expect(page.getByText('750 per week')).toBeVisible();
        await save.click();

        await expect(page.locator('#saved')).toHaveText(JSON.stringify({ name: 'Inbound', dailyGoal: 150, notify: true }));
        await expect(save).toBeDisabled();
    });

    test('a refused value is explained at its field', async ({ page }) => {
        await page.getByLabel('Name').fill(' ');
        await page.keyboard.press('ControlOrMeta+s');

        await expect(page.getByText('A name is required.')).toBeVisible();
    });

    test('a figure that summarises something is a link', async ({ page }) => {
        await expect(page.getByRole('link', { name: /Received today/ })).toHaveAttribute('href', '#received');
    });
});
