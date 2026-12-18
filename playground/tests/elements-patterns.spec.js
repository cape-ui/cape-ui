import { expect, test } from '@playwright/test';

const SKIPPERS = `
    <option value="ines" data-boat="Heron" data-tone="success">Ines Varga</option>
    <option value="odd" data-boat="Petrel" data-tone="warning" selected>Odd Bakken</option>`;

const CARD = `
    <template slot="option">
        <span class="name">{label}</span>
        <cape-badge variant="{tone}">{boat}</cape-badge>
    </template>`;

test.describe('a place that differs from entry to entry, drawn after a pattern', () => {
    let problems;

    test.beforeEach(async ({ page }) => {
        problems = [];
        page.on('pageerror', (error) => problems.push(error.message));
        page.on('console', (message) => ['error', 'warning'].includes(message.type()) && problems.push(message.text()));
        await page.goto('/elements-blank.html');
        await page.waitForFunction(() => window.Cape && customElements.get('cape-combobox'));
    });

    test.afterEach(() => {
        expect(problems).toEqual([]);
    });

    const write = (page, html) => page.evaluate((written) => document.body.insertAdjacentHTML('beforeend', written), html);

    for (const tag of ['cape-combobox', 'cape-select-menu']) {
        test(`every option of ${tag} and its closed field follow the pattern`, async ({ page }) => {
            await write(page, `<${tag} id="skipper" empty-value="">${SKIPPERS}${CARD}</${tag}>`);

            const field = page.locator('#skipper');

            await expect(field.locator('.name')).toHaveText('Odd Bakken');
            await expect(field.locator('cape-badge .cape-badge')).toHaveText('Petrel');

            await field.getByRole('combobox').first().click();

            const ines = page.getByRole('option', { name: /Ines Varga/ });

            await expect(ines.locator('cape-badge .cape-badge')).toHaveText('Heron');
            await ines.click();
            await expect(field.locator('.name')).toHaveText('Ines Varga');
            await expect(field.locator('cape-badge .cape-badge')).toHaveText('Heron');
            expect(await field.evaluate((element) => element.value)).toBe('ines');
        });
    }

    test('the closed field takes a pattern of its own', async ({ page }) => {
        await write(page, `<cape-combobox id="skipper" empty-value="">${SKIPPERS}${CARD}<template slot="selected"><b>{value}</b> sails {boat}</template></cape-combobox>`);

        await expect(page.locator('#skipper [role=combobox]')).toContainText('odd sails Petrel');
        await expect(page.locator('#skipper b')).toHaveText('odd');
    });

    for (const [tag, kind] of [['cape-multi-select', 'multiple'], ['cape-multi-combobox', '']]) {
        test(`every option of ${tag} follows the pattern`, async ({ page }) => {
            await write(page, `<${tag} id="crew" ${kind}>${SKIPPERS}${CARD}</${tag}>`);
            await page.locator('#crew button, #crew [role=combobox]').first().click();

            await expect(page.locator('cape-badge .cape-badge', { hasText: 'Heron' }).first()).toBeVisible();
            await page.locator('.name', { hasText: 'Ines Varga' }).first().click();
            expect(await page.locator('#crew').evaluate((element) => [...element.value].sort())).toEqual(['ines', 'odd']);
            await expect(page.locator('cape-badge .cape-badge', { hasText: 'Heron' }).first()).toBeVisible();
        });
    }

    test('the count of a tab is text and elements, and follows new items', async ({ page }) => {
        await write(page, `
            <cape-tabs id="tabs" value="berths" items='[{"key":"berths","label":"Berths","count":3,"free":1},{"key":"boats","label":"Boats","count":8,"free":4}]'>
                <template slot="count">{count} · <b>{free} free</b></template>
            </cape-tabs>`);

        const tabs = page.locator('#tabs').getByRole('tab');

        await expect(tabs.first()).toContainText('3 · 1 free');
        await expect(tabs.last()).toContainText('8 · 4 free');
        await tabs.last().click();
        await page.locator('#tabs').evaluate((element) => {
            element.items = [{ key: 'berths', label: 'Berths', count: 2, free: 0 }, { key: 'boats', label: 'Boats', count: 9, free: 5 }];
        });
        await expect(tabs.first()).toContainText('2 · 0 free');
        await expect(tabs.last().locator('b')).toHaveText('5 free');
    });

    test('the quiet line of a choice follows the pattern', async ({ page }) => {
        await write(page, `
            <cape-choice-segment id="stay" label="Stay">
                <option value="night" data-hint="Until noon" data-price="32" selected>One night</option>
                <option value="week" data-hint="Seven nights" data-price="180">One week</option>
                <template slot="hint">{hint} <b>€ {price}</b></template>
            </cape-choice-segment>`);
        await expect(page.locator('#stay')).toContainText('One night');
        await page.locator('#stay .cape-choice-segment').click();

        await expect(page.locator('.cape-choice-segment__hint')).toHaveText(['Until noon € 32', 'Seven nights € 180']);
    });

    test('the chosen icon follows the pattern', async ({ page }) => {
        await page.evaluate(() => {
            const picker = document.createElement('cape-icon-picker');

            picker.id = 'icon';
            picker.innerHTML = '<template slot="selected"><cape-icon name="{value}" class="own h-5 w-5"></cape-icon></template>';
            picker.value = 'cape:solid:star';
            picker.sets = [{ value: 'interface', label: 'Interface', load: async () => [], owns: () => true }];
            document.body.append(picker);
        });

        await expect(page.locator('#icon svg.own')).toBeVisible();
    });

    test('an icon picker takes the names of its icons from an attribute', async ({ page }) => {
        await write(page, `<cape-icon-picker id="mark" value="cape:solid:star" sets='[{"value":"marks","label":"Marks","icons":["cape:solid:star","cape:solid:x-mark"]}]'></cape-icon-picker>`);

        const trigger = page.locator('#mark .cape-icon-picker__trigger');

        await expect(trigger.locator('svg')).toHaveAttribute('data-icon', 'cape:solid:star');
        await expect(trigger).toHaveText('star');
        await trigger.click();
        await expect(page.locator('.cape-icon-picker__option svg')).toHaveCount(2);
        await page.getByPlaceholder('Search icons').fill('x mark');
        await expect(page.locator('.cape-icon-picker__option')).toHaveCount(1);
        await page.getByRole('button', { name: 'x mark', exact: true }).click();
        await expect(trigger.locator('svg')).toHaveAttribute('data-icon', 'cape:solid:x-mark');
        expect(await page.locator('#mark').evaluate((element) => element.value)).toBe('cape:solid:x-mark');
    });

    test('values go in as text, and an address that runs a script is left out', async ({ page }) => {
        await page.evaluate(() => {
            const select = document.createElement('cape-combobox');

            select.id = 'unsafe';
            select.innerHTML = '<template slot="option"><a class="own" href="{url}">{label}</a></template>';
            select.options = [{ value: 'a', label: '<img src=x onerror="window.ran = true">', url: 'javascript:window.ran = true' }];
            select.value = 'a';
            document.body.append(select);
        });

        const link = page.locator('#unsafe a.own');

        await expect(link).toHaveText('<img src=x onerror="window.ran = true">');
        expect(await link.getAttribute('href')).toBeNull();
        expect(await page.evaluate(() => window.ran)).toBeUndefined();
    });

    test('entries drawn after a pattern stay in place while the list is walked with the arrow keys', async ({ page }) => {
        await write(page, `<cape-combobox id="skipper" empty-value="">${SKIPPERS}${CARD}</cape-combobox>`);
        await page.locator('#skipper [role=combobox]').first().click();
        await expect(page.getByRole('option', { name: /Ines Varga/ })).toBeVisible();
        await page.evaluate(() => document.querySelectorAll('[role=option] .name').forEach((node) => {
            node.seen = true;
        }));
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('ArrowUp');

        expect(await page.evaluate(() => [...document.querySelectorAll('[role=option] .name')].every((node) => node.seen))).toBe(true);
    });

    test('a template without a placeholder stays content, and one where nothing is handed out keeps its text', async ({ page }) => {
        await write(page, `
            <cape-card id="plain"><p>Berth</p><template slot="footer"><span id="kept">Free</span></template></cape-card>
            <cape-card id="braces"><p>Mail</p><template slot="footer"><span>Dear {name}</span></template></cape-card>`);

        await expect(page.locator('#plain #kept')).toHaveText('Free');
        await expect(page.locator('#braces')).toContainText('Dear {name}');
    });

    test('a select inside the row of a table keeps its own pattern', async ({ page }) => {
        const loaded = [];

        page.on('request', (request) => loaded.push(decodeURIComponent(new URL(request.url()).pathname)));
        await page.route('**/api/berths?*', (route) => route.fulfill({ json: { data: { rows: [{ id: 1, berth: 'North 4' }], meta: { paginated: true, total: 1, page: 1, perPage: 5, lastPage: 1, from: 1, to: 1 } } } }));
        await page.route('**/berths/*.png', (route) => route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg"/>' }));
        await write(page, `
            <cape-data-table id="berths" src="/api/berths">
                <table><thead><tr><th>Berth</th><th>Skipper</th></tr></thead><tbody><template><tr>
                    <td><img src="/berths/{id}.png" alt=""> {berth}</td>
                    <td><cape-combobox empty-value="">${SKIPPERS}<template slot="option"><i title="{boat}">{label} at {berth}</i></template></cape-combobox></td>
                </tr></template></tbody></table>
            </cape-data-table>`);

        await expect(page.locator('#berths i').first()).toHaveText('Odd Bakken at North 4');
        await expect(page.locator('#berths i').first()).toHaveAttribute('title', 'Petrel');
        expect(loaded).toContain('/berths/1.png');
        expect(loaded).not.toContain('/berths/{id}.png');
    });
});
