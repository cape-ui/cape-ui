import { expect, test } from '@playwright/test';

test.describe('layout', () => {
    let problems;

    test.beforeEach(async ({ page }) => {
        problems = [];
        page.on('console', (message) => {
            if (['error', 'warning'].includes(message.type())) {
                problems.push(message.text());
            }
        });
        page.on('pageerror', (error) => problems.push(error.message));
        await page.goto('/layout.html');
        await expect(page.getByRole('heading', { level: 1, name: 'Installation' })).toBeVisible();
    });

    test.afterEach(() => {
        expect(problems).toEqual([]);
    });

    test('the shell shows header, navigation, content, contents column and footer', async ({ page }) => {
        const header = page.locator('.cape-app-shell__header');

        await expect(header).toContainText('Tidewatch');
        await expect(page.locator('.cape-app-shell__sidebar .cape-nav-tree')).toBeVisible();
        await expect(page.locator('.cape-app-shell__content')).toContainText('Install the package');
        await expect(page.locator('.cape-app-shell__aside .cape-table-of-contents')).toBeVisible();
        await expect(page.locator('.cape-page-footer')).toContainText('invented for this playground');
        await expect(page.getByRole('button', { name: 'Open navigation' })).toBeHidden();

        await page.evaluate(() => window.scrollTo(0, 300));

        expect((await header.boundingBox()).y).toBe(0);
        expect((await page.locator('.cape-app-shell__sidebar').boundingBox()).y).toBe(56);
        expect(await page.locator('.cape-app-shell__content').evaluate((el) => getComputedStyle(el).overflowY)).toBe('visible');
    });

    test('the current page is marked in the navigation and follows a click', async ({ page }) => {
        const tree = page.locator('.cape-app-shell__sidebar .cape-nav-tree');

        await expect(tree.locator('[aria-current="page"]')).toHaveText('Installation');
        expect((await tree.getByRole('link', { name: 'Installation' }).boundingBox()).height).toBe(36);

        await tree.getByRole('link', { name: 'Harbours' }).click();

        await expect(tree.locator('[aria-current="page"]')).toHaveText('Harbours');
        await expect(page.locator('#navigated')).toHaveText('Harbours');
        await expect(page).toHaveURL(/layout\.html$/);
    });

    test('folding groups open the one holding the current page', async ({ page }) => {
        await page.getByRole('switch').click();

        const tree = page.locator('.cape-app-shell__sidebar .cape-nav-tree');

        await expect(tree.getByRole('link', { name: 'Installation' })).toBeVisible();
        await expect(tree.getByRole('link', { name: 'Harbours' })).toBeHidden();

        await tree.getByRole('button', { name: 'Guides' }).click();

        await expect(tree.getByRole('link', { name: 'Harbours' })).toBeVisible();
        await expect(tree.getByRole('button', { name: 'Guides' })).toHaveAttribute('aria-expanded', 'true');
    });

    test('the breadcrumb ends in the current page', async ({ page }) => {
        const trail = page.getByRole('navigation', { name: 'Breadcrumb' });

        await expect(trail.locator('[aria-current="page"]')).toHaveText('Installation');
        await expect(trail.getByRole('link')).toHaveCount(1);
    });

    test('the drawer opens and closes on a narrow viewport', async ({ page }) => {
        await page.setViewportSize({ width: 600, height: 800 });

        await expect(page.locator('.cape-app-shell__sidebar')).toBeHidden();

        const drawer = page.getByRole('dialog', { name: 'Navigation' });

        await page.getByRole('button', { name: 'Open navigation' }).click();
        await expect(drawer).toBeVisible();
        await expect(drawer.locator('[aria-current="page"]')).toHaveText('Installation');

        await page.keyboard.press('Escape');
        await expect(drawer).toBeHidden();

        await page.getByRole('button', { name: 'Open navigation' }).click();
        await expect(drawer).toBeVisible();
        await page.locator('.cape-app-shell__backdrop').click({ position: { x: 560, y: 400 } });
        await expect(drawer).toBeHidden();

        await page.getByRole('button', { name: 'Open navigation' }).click();
        await drawer.getByRole('link', { name: 'Options' }).click();
        await expect(drawer).toBeHidden();
        await expect(page.getByRole('heading', { level: 1, name: 'Options' })).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
    });

    test('the table of contents marks the section scrolled to', async ({ page }) => {
        const contents = page.locator('.cape-table-of-contents');

        await expect(contents.locator('[aria-current]')).toHaveCount(0);

        await contents.getByRole('link', { name: 'Configure a harbour' }).click();

        await expect(contents.locator('[aria-current]')).toHaveText('Configure a harbour');
        expect(Math.round((await page.locator('#configure').boundingBox()).y)).toBe(80);

        await page.locator('#options').evaluate((el) => el.scrollIntoView());

        await expect(contents.locator('[aria-current]')).toHaveText('Options');

        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

        await expect(contents.locator('[aria-current]')).toHaveText('Next steps');
    });

    test('the copy button copies the code and reports it', async ({ page, context }) => {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);

        const block = page.locator('.cape-code-block').first();
        const box = await block.boundingBox();

        await block.getByRole('button', { name: 'Copy' }).click();

        await expect(block.getByRole('button', { name: 'Copied' })).toBeVisible();
        expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('npm install tidewatch');
        expect(await block.boundingBox()).toEqual(box);

        await expect(block.getByRole('button', { name: 'Copy', exact: true })).toBeVisible({ timeout: 4000 });
    });

    test('a long line scrolls inside the code block and does not wrap', async ({ page }) => {
        const block = page.locator('.cape-code-block').nth(1);
        const body = block.locator('.cape-code-block__body');

        await expect(block.locator('.cape-code-block__header')).toContainText('forecast.js');
        expect(await body.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    });

    test('prose styles its content and leaves a reset area alone', async ({ page }) => {
        const decoration = (selector) => page.locator(selector).evaluate((el) => getComputedStyle(el).textDecorationLine);

        expect(await decoration('.cape-prose p a[href="#options"]')).toBe('underline');
        expect(await decoration('#reset-link')).toBe('none');
        expect(await page.locator('.cape-code-block__pre').first().evaluate((el) => getComputedStyle(el).padding)).toBe('0px');
    });

    test('a wide table in prose scrolls on its own on a phone', async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });

        const table = await page.locator('.cape-prose').first().evaluate((prose) => {
            prose.insertAdjacentHTML('beforeend', `<table><tbody><tr><td>${'wide'.repeat(100)}</td></tr></tbody></table>`);
            const { clientWidth, scrollWidth } = prose.lastElementChild;

            return { clientWidth, scrollWidth, proseWidth: prose.clientWidth };
        });

        expect(table.clientWidth).toBeLessThanOrEqual(table.proseWidth);
        expect(table.scrollWidth).toBeGreaterThan(table.clientWidth);
    });

    test('the theme toggle flips its model', async ({ page }) => {
        await page.getByRole('button', { name: 'Switch to dark mode' }).click();

        await expect(page.locator('#scheme')).toHaveText('dark');
        await expect(page.locator('html')).toHaveClass(/dark/);

        await page.getByRole('button', { name: 'Switch to light mode' }).click();

        await expect(page.locator('#scheme')).toHaveText('light');
    });

    test('the theme switch offers the system, light and dark', async ({ page }) => {
        const schemes = page.getByRole('radiogroup', { name: 'Colour scheme' });

        await expect(schemes.getByRole('radio')).toHaveCount(3);
        await expect(schemes.getByRole('radio', { name: 'Light' })).toBeChecked();

        await schemes.getByRole('radio', { name: 'System' }).click();
        await expect(page.locator('#scheme')).toHaveText('system');

        await schemes.getByRole('radio', { name: 'Dark' }).click();
        await expect(page.locator('#scheme')).toHaveText('dark');
        await expect(page.locator('html')).toHaveClass(/dark/);
    });

    test('the page links lead to the neighbours', async ({ page }) => {
        const links = page.locator('.cape-page-links');

        await expect(links.getByRole('link', { name: 'Previous Overview' })).toBeVisible();
        await links.getByRole('link', { name: 'Next First forecast' }).click();

        await expect(page.getByRole('heading', { level: 1, name: 'First forecast' })).toBeVisible();
    });

    test('the home block shows its hero, actions and features', async ({ page }) => {
        await page.goto('/layout.html?page=home');

        await expect(page.getByRole('heading', { level: 1, name: 'Tidewatch' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Get started' })).toHaveAttribute('href', '?page=installation');
        await expect(page.locator('.cape-home-page .cape-card')).toHaveCount(3);
    });
});
