import { expect, test } from '@playwright/test';

const ICON = 'cape:outline:folder';
const GROUPS = [
    { items: [{ label: 'Search', href: '/search', icon: ICON }] },
    { label: 'Harbour', icon: ICON, items: [{ label: 'Berths', href: '/berths', badge: '17', badgeVariant: 'filled' }, { label: 'Mailbox', href: '/mailbox', description: 'desk@harbour.example' }, { label: 'Tides', href: '/tides' }] },
    { label: 'Fleet', icon: ICON, items: [{ label: 'Boats', href: '/boats' }] },
];

const draw = (page, props, theme = {}) => page.evaluate(([settings, look]) => window.theming.draw([['NavTree', settings]], { theme: look }), [{ groups: GROUPS, current: '/mailbox', ...props }, theme]);
const style = (locator, property) => locator.evaluate((node, name) => getComputedStyle(node).getPropertyValue(name), property);
const middle = async (locator, axis) => {
    const box = await locator.boundingBox();

    return axis === 'x' ? box.x + box.width / 2 : box.y + box.height / 2;
};

test.beforeEach(async ({ page }) => {
    await page.goto('/theming.html');
    await page.waitForFunction(() => window.theming);
});

test('a group without a label has neither a heading nor a fold', async ({ page }) => {
    await draw(page, { collapsible: true, closed: [] });

    await expect(page.locator('.cape-nav-tree__heading')).toHaveCount(2);
    await expect(page.getByRole('button')).toHaveCount(2);
    await expect(page.getByRole('link', { name: 'Search' })).toBeVisible();
});

test('closed decides which groups are folded', async ({ page }) => {
    await draw(page, { collapsible: true, closed: ['Fleet'] });

    await expect(page.getByRole('link', { name: 'Tides' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Boats' })).toBeHidden();
    await expect(page.getByRole('button', { name: 'Fleet' })).toHaveAttribute('aria-expanded', 'false');
});

for (const listStyle of ['dots', 'rings', 'bullets']) {
    test(`${listStyle} stand under the icon of the group, level with their entry, all of one size`, async ({ page }) => {
        await draw(page, { listStyle });

        const marks = page.locator('.cape-nav-tree__mark');
        const icon = page.locator('.cape-nav-tree__heading .cape-nav-tree__icon').first();

        await expect(marks).toHaveCount(4);
        expect(Math.abs((await middle(marks.nth(1), 'x')) - (await middle(icon, 'x')))).toBeLessThanOrEqual(0.5);
        expect(Math.abs((await middle(marks.nth(1), 'y')) - (await middle(page.getByRole('link', { name: 'Mailbox' }), 'y')))).toBeLessThanOrEqual(0.5);
        expect((await marks.nth(1).boundingBox()).width).toBe((await marks.nth(0).boundingBox()).width);
        expect(await style(marks.nth(1), 'background-color')).not.toBe(await style(marks.nth(0), 'background-color'));
    });
}

test('labels of entries line up with the label of their group', async ({ page }) => {
    await draw(page, { listStyle: 'dots', groupSurface: 'bordered' });

    const heading = await page.getByText('Harbour', { exact: true }).boundingBox();
    const entry = await page.getByText('Berths', { exact: true }).boundingBox();

    expect(entry.x).toBe(heading.x);
});

test('the text on a solid surface of an own colour reads on it', async ({ page }) => {
    await draw(page, { highlight: 'solid', highlightColor: '#fbbf24' });
    expect(await style(page.locator('[aria-current="page"]'), 'color')).toMatch(/^oklch\(0 /);

    await draw(page, { highlight: 'solid', highlightColor: '#1e3a8a' });
    expect(await style(page.locator('[aria-current="page"]'), 'color')).toMatch(/^oklch\(1 /);
});

test('the look is set in the theme, and an option wins over it', async ({ page }) => {
    const theme = { navTree: { listStyle: 'dots', highlightColor: 'harbour', colors: { harbour: 'rgb(1, 2, 3)' }, highlight: 'solid' } };

    await draw(page, {}, theme);
    await expect(page.locator('.cape-nav-tree')).toHaveAttribute('data-list-style', 'dots');
    expect(await style(page.locator('[aria-current="page"]'), 'background-color')).toBe('rgb(1, 2, 3)');

    await draw(page, { listStyle: 'none' }, theme);
    await expect(page.locator('.cape-nav-tree__mark')).toHaveCount(0);
});

test('classes of an application in items.active win over the highlight', async ({ page }) => {
    await draw(page, {}, { navTree: { items: { active: 'bg-white text-black' } } });

    expect(await style(page.locator('[aria-current="page"]'), 'background-color')).toBe(await page.evaluate(() => {
        const probe = document.body.appendChild(Object.assign(document.createElement('i'), { className: 'bg-white' }));

        return getComputedStyle(probe).backgroundColor;
    }));
});

const LONG = 'Moorings along the northern breakwater of the old harbour';
const LONG_GROUPS = [{ label: LONG, items: [{ label: 'Tides', href: '/tides', description: LONG }, { label: `${LONG}, reserved`, href: '/moorings' }, { label: 'Boats', href: '/boats' }] }];
const narrow = (page, height = 150) => page.evaluate((room) => {
    const tree = document.querySelector('.cape-nav-tree');
    const sidebar = document.createElement('div');

    sidebar.id = 'sidebar';
    sidebar.style.cssText = `width: 240px; height: ${room}px; overflow-y: auto`;
    tree.replaceWith(sidebar);
    sidebar.append(tree);
}, height);
const cut = (row) => row.locator('span').evaluateAll((nodes) => nodes.some((node) => node.scrollWidth > node.clientWidth && node.clientWidth > 0));
const topOf = async (locator) => (await locator.boundingBox()).y;

test('a row whose text is cut off grows out of a scrolling sidebar, moves nothing and draws back', async ({ page }) => {
    await draw(page, { groups: LONG_GROUPS, listStyle: 'dots' });
    await narrow(page, 300);

    const row = page.getByRole('link', { name: `${LONG}, reserved` });
    const below = page.getByRole('link', { name: 'Boats' });
    const width = (await row.boundingBox()).width;
    const top = await topOf(below);

    expect(await cut(row)).toBe(true);
    await row.hover();
    await expect.poll(() => cut(row)).toBe(false);

    const grown = await row.boundingBox();

    expect(grown.width).toBeGreaterThan(240);
    expect(await topOf(below)).toBe(top);
    expect(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y).closest('a')?.getAttribute('href'), { x: grown.x + grown.width - 4, y: grown.y + 18 })).toBe('/moorings');

    await below.hover();
    await expect(page.locator('[data-grown]')).toHaveCount(0);
    expect((await row.boundingBox()).width).toBe(width);
    expect(await topOf(below)).toBe(top);
    expect(await page.locator('.cape-nav-tree :is(li, .cape-nav-tree__row)').evaluateAll((nodes) => nodes.filter((node) => node.style.length || node.popover).length)).toBe(0);
});

test('a row in which everything fits stays as it is; a heading and a description grow too', async ({ page }) => {
    await draw(page, { groups: LONG_GROUPS });
    await narrow(page);

    await page.getByRole('link', { name: 'Boats' }).hover();
    await page.waitForTimeout(300);
    await expect(page.locator('[data-grown]')).toHaveCount(0);

    for (const row of [page.locator('.cape-nav-tree__heading'), page.getByRole('link', { name: 'Tides' })]) {
        await row.hover();
        await expect.poll(() => cut(row)).toBe(false);
    }
});

test('the wheel over a grown row scrolls the sidebar', async ({ page }) => {
    await draw(page, { groups: LONG_GROUPS });
    await narrow(page);

    const row = page.getByRole('link', { name: `${LONG}, reserved` });

    await row.hover();
    await expect.poll(() => cut(row)).toBe(false);
    await page.mouse.wheel(0, 10);
    await expect(page.locator('[data-grown]')).toHaveCount(0);
    await page.mouse.wheel(0, 100);
    await expect.poll(() => page.locator('#sidebar').evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
});

test('the keyboard lets a row grow and keeps its place, Escape draws it back', async ({ page }) => {
    await draw(page, { groups: LONG_GROUPS, collapsible: true, closed: [] });
    await narrow(page);

    const heading = page.getByRole('button', { name: LONG });

    await page.keyboard.press('Tab');
    await expect.poll(() => cut(heading)).toBe(false);
    await expect(heading).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(page.locator('[data-grown]')).toHaveCount(0);
    await expect(heading).toBeFocused();

    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    const row = page.getByRole('link', { name: `${LONG}, reserved` });

    await expect.poll(() => cut(row)).toBe(false);
    await expect(row).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Boats' })).toBeFocused();
});

test.describe('without hover', () => {
    test.use({ hasTouch: true, isMobile: true, viewport: { width: 402, height: 874 } });

    test('a long text wraps, its row grows and a short one keeps its height', async ({ page }) => {
        await draw(page, { groups: LONG_GROUPS });
        await narrow(page);

        expect(await cut(page.locator('.cape-nav-tree'))).toBe(false);
        expect((await page.getByRole('link', { name: 'Boats' }).boundingBox()).height).toBe(36);
        expect((await page.getByRole('link', { name: `${LONG}, reserved` }).boundingBox()).height).toBeGreaterThan(50);
    });
});
