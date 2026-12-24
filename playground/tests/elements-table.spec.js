import { expect, test } from '@playwright/test';

const STATES = [{ state: 'open', state_label: 'Open', tone: 'warning' }, { state: 'paid', state_label: 'Paid', tone: 'success' }];

const BOOKINGS = Array.from({ length: 23 }, (_, at) => ({
    id: at + 1,
    number: `B-${101 + at}`,
    boat: ['Heron', 'Kittiwake', 'Petrel', 'Curlew'][at % 4],
    skipper: { name: ['Ines Varga', 'Odd Bakken', 'Lea Holm'][at % 3] },
    price: (at * 37) % 200,
    url: `/bookings/${at + 1}`,
    locked: at % 2 === 1,
    ...STATES[at % 2],
}));

function answerTo(params) {
    const q = (params.get('q') ?? '').toLowerCase();
    const perPage = Number(params.get('perPage'));
    const sort = params.get('sort');
    const turn = params.get('dir') === 'desc' ? -1 : 1;
    const found = BOOKINGS
        .filter((row) => `${row.number} ${row.boat}`.toLowerCase().includes(q))
        .filter((row) => !params.get('state') || params.get('state').split(',').includes(row.state))
        .filter((row) => !params.get('locked') || row.locked)
        .sort((a, b) => turn * (a[sort] > b[sort] ? 1 : a[sort] < b[sort] ? -1 : 0));
    const page = Number(params.get('page'));
    const rows = found.slice((page - 1) * perPage, page * perPage);

    return { data: { rows, meta: { paginated: true, total: found.length, page, perPage, lastPage: Math.max(1, Math.ceil(found.length / perPage)), from: (page - 1) * perPage + 1, to: (page - 1) * perPage + rows.length }, counts: { open: 12 } } };
}

const ROW = `
    <tr data-number="{number}">
        <td><a href="{url}">{number}</a></td>
        <td>{boat} · {skipper.name}</td>
        <td><cape-badge variant="{tone}">{state_label}</cape-badge></td>
        <td><button type="button" disabled="{locked}">Cancel</button></td>
        <td>{price} €</td>
    </tr>`;

const HEAD = `
    <tr><th sort="number">Number</th><th sort="boat">Boat</th><th>State</th><th></th><th sort="price" numeric>Price</th></tr>`;

const FILTERS = `
    <cape-combobox slot="toolbar" name="state" placeholder="State" variant="filter">
        <option value="open">Open</option>
        <option value="paid">Paid</option>
    </cape-combobox>
    <label slot="toolbar"><input type="checkbox" name="locked"> Locked</label>`;

const table = ({ attributes = '', head = HEAD, row = ROW, filters = FILTERS, more = '' } = {}) => `
    <cape-data-table id="bookings" src="/api/bookings" sort="number" search-placeholder="Search bookings" empty-label="No booking found" ${attributes}>
        ${filters}
        <table><thead>${head}</thead><tbody><template>${row}</template></tbody></table>
        ${more}
    </cape-data-table>`;

test.describe('a table in HTML that loads from a server', () => {
    let asked;
    let answer;
    let problems;

    test.beforeEach(async ({ page }) => {
        asked = [];
        answer = (params) => ({ json: answerTo(params) });
        problems = [];
        page.on('pageerror', (error) => problems.push(error.message));
        page.on('console', (message) => ['error', 'warning'].includes(message.type()) && problems.push(message.text()));
        await page.route('**/api/bookings?*', (route) => {
            const params = new URL(route.request().url()).searchParams;

            asked.push(Object.fromEntries(params));

            return route.fulfill(answer(params));
        });
    });

    async function open(page, html, query = '') {
        await page.goto(`/elements-blank.html${query}`);
        await page.waitForFunction(() => window.Cape && customElements.get('cape-data-table'));
        await page.evaluate((written) => document.body.insertAdjacentHTML('beforeend', written), html);
    }

    const rows = (page) => page.locator('#bookings tbody tr');

    test('draws every row after the pattern, elements and yes-or-no attributes included', async ({ page }) => {
        await open(page, table());
        await expect(rows(page)).toHaveCount(5);

        const first = rows(page).first();

        await expect(first).toHaveAttribute('data-number', 'B-101');
        await expect(first.getByRole('link', { name: 'B-101' })).toHaveAttribute('href', '/bookings/1');
        await expect(first).toContainText('Heron · Ines Varga');
        await expect(first.locator('cape-badge .cape-badge')).toHaveText('Open');
        await expect(first.getByRole('button', { name: 'Cancel' })).toBeEnabled();
        await expect(rows(page).nth(1).getByRole('button', { name: 'Cancel' })).toBeDisabled();
        expect(await first.locator('td').last().evaluate((cell) => getComputedStyle(cell).textAlign)).toBe('right');
        expect(asked).toEqual([{ q: '', state: '', locked: '', sort: 'number', dir: 'asc', page: '1', perPage: '5' }]);
        expect(problems).toEqual([]);
    });

    test('searches, sorts and pages on the server and says so in the address', async ({ page }) => {
        await open(page, table());
        await page.getByRole('button', { name: 'Price' }).click();
        await expect(rows(page).first()).toContainText('192 €');
        await page.getByRole('button', { name: '2', exact: true }).click();
        await expect.poll(() => new URL(page.url()).search).toBe('?sort=price&dir=desc&page=2');

        await page.getByPlaceholder('Search bookings').fill('petrel');
        await expect(rows(page).first()).toContainText('Petrel');
        await expect.poll(() => new URL(page.url()).searchParams.get('q')).toBe('petrel');
        expect(asked.at(-1)).toMatchObject({ q: 'petrel', sort: 'price', page: '1' });
        expect(problems).toEqual([]);
    });

    test('a named field filters, and a step back puts its former value into it', async ({ page }) => {
        await open(page, table());
        await page.locator('cape-combobox [role=combobox]').click();
        await page.getByRole('option', { name: 'Paid' }).click();
        await expect(rows(page).first()).toContainText('B-102');
        await page.getByLabel('Locked').check();
        await expect.poll(() => asked.at(-1)).toMatchObject({ state: 'paid', locked: '1' });

        await page.goBack();
        await expect(page.getByLabel('Locked')).not.toBeChecked();
        await page.goBack();
        await expect(page.locator('cape-combobox')).toContainText('State');
        await expect(rows(page).first()).toContainText('B-101');
        expect(asked.at(-1)).toMatchObject({ state: '', locked: '' });
        expect(problems).toEqual([]);
    });

    test('a link brings its search, filter and page along', async ({ page }) => {
        await open(page, table(), '?state=paid&locked=1&page=2');
        await expect(page.locator('cape-combobox')).toContainText('Paid');
        await expect(page.getByLabel('Locked')).toBeChecked();
        await expect(rows(page).first()).toContainText('B-112');
        expect(asked).toHaveLength(1);
    });

    test('a field that starts with a value filters from the start and keeps the address clean', async ({ page }) => {
        await open(page, table({ filters: FILTERS.replace('value="open"', 'value="open" selected') }));
        await expect(rows(page).nth(1)).toContainText('B-103');
        expect(asked).toEqual([expect.objectContaining({ state: 'open' })]);
        expect(new URL(page.url()).search).toBe('');
    });

    test('two tables on a page keep their state apart by name', async ({ page }) => {
        await open(page, table({ attributes: 'url="berths"' }) + table({ attributes: 'url="false"' }).replace('id="bookings"', 'id="quiet"'));
        await page.locator('#quiet').getByRole('button', { name: '3', exact: true }).click();
        await page.locator('#bookings').getByRole('button', { name: '2', exact: true }).click();
        await expect(rows(page).first()).toContainText('B-106');
        expect(new URL(page.url()).search).toBe('?berths.page=2');
    });

    test('nothing found names the reason and offers the way out', async ({ page }) => {
        await open(page, table());
        await page.getByPlaceholder('Search bookings').fill('zzz');
        await expect(page.getByText('No booking found')).toBeVisible();
        await page.getByRole('button', { name: 'Reset filters' }).click();
        await expect(rows(page)).toHaveCount(5);
        await expect(page.getByPlaceholder('Search bookings')).toHaveValue('');
    });

    test('a failed request says so and tries again', async ({ page }) => {
        answer = () => ({ status: 500, json: {} });
        await open(page, table({ attributes: 'error-message="Bookings are out of reach"' }));
        await expect(page.getByText('Bookings are out of reach')).toBeVisible();
        answer = (params) => ({ json: answerTo(params) });
        await page.getByRole('button', { name: 'Retry' }).click();
        await expect(rows(page)).toHaveCount(5);
    });

    test('what a server sends stays text: no markup, no script, no address that runs one', async ({ page }) => {
        const evil = { id: 1, text: '<img src=x onerror="window.hit = 1">', link: 'javascript:window.hit = 1', spaced: ' java\tscript:window.hit = 1', data: 'data:text/html,<script>1</script>', picture: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=' };

        answer = () => ({ json: { data: { rows: [evil], meta: { paginated: false } } } });
        await open(page, table({
            head: '<tr><th>Text</th></tr>',
            row: '<tr onclick="{link}"><td title="{text}">{text} <a class="a" href="{link}">a</a><a class="b" href="{spaced}">b</a><a class="c" href="{data}">c</a><iframe srcdoc="{text}"></iframe><img src="{picture}" alt=""><script>window.hit = 2</script></td></tr>',
        }));

        const row = rows(page).first();

        await expect(row).toContainText('<img src=x onerror="window.hit = 1">');
        await expect(row.locator('img')).toHaveCount(1);
        await expect(row.locator('script')).toHaveCount(0);

        for (const link of ['a', 'b', 'c']) {
            await expect(row.locator(`a.${link}`)).not.toHaveAttribute('href', /./);
        }

        expect(await row.evaluate((node) => [node.hasAttribute('onclick'), node.querySelector('iframe').hasAttribute('srcdoc')])).toEqual([false, false]);
        expect(await page.evaluate(() => window.hit)).toBeUndefined();
    });

    test('ticked rows bring up a bar with the actions of the page, every match included', async ({ page }) => {
        await open(page, table({ attributes: 'selectable', more: '<cape-button slot="selection" id="cancel" variant="danger">Cancel bookings</cape-button>' }));
        await page.evaluate(() => {
            window.told = [];
            document.getElementById('bookings').addEventListener('selection-change', (event) => window.told.push(event.detail.count));
            document.getElementById('cancel').addEventListener('click', () => {
                window.sent = JSON.parse(JSON.stringify(document.getElementById('bookings').selection));
            });
        });

        await page.locator('cape-combobox [role=combobox]').click();
        await page.getByRole('option', { name: 'Open' }).click();
        await expect(rows(page).nth(1)).toContainText('B-103');
        await rows(page).nth(1).getByRole('checkbox').check({ force: true });
        await expect(page.getByText('1 selected')).toBeVisible();
        await expect(page.getByPlaceholder('Search bookings')).toBeVisible();

        await page.getByRole('button', { name: 'Cancel bookings' }).click();
        expect(await page.evaluate(() => window.sent)).toEqual({ count: 1, scope: 'page', ids: [3], excludedIds: [], filter: { q: '', state: 'open', locked: '' } });

        await page.getByRole('checkbox', { name: 'Select page' }).check({ force: true });
        await page.getByRole('button', { name: 'Select all 12' }).click();
        await rows(page).first().getByRole('checkbox').uncheck({ force: true });
        await page.getByRole('button', { name: 'Cancel bookings' }).click();
        expect(await page.evaluate(() => window.sent)).toMatchObject({ count: 11, scope: 'matching', ids: [], excludedIds: [1] });

        await page.getByRole('button', { name: 'Clear selection' }).click();
        await expect(page.getByText('selected')).toHaveCount(0);
        await expect(page.locator('cape-combobox')).toContainText('Open');
        expect(await page.evaluate(() => window.told)).toEqual([1, 5, 12, 11, 0]);
        expect(problems).toEqual([]);
    });

    test('a choice is put together from several searches, and only "all" is let go of', async ({ page }) => {
        await open(page, table({ attributes: 'selectable' }));

        const search = page.getByPlaceholder('Search bookings');
        const chosen = () => page.evaluate(() => JSON.parse(JSON.stringify(document.getElementById('bookings').selection)));

        await rows(page).first().getByRole('checkbox').check({ force: true });
        await search.fill('Petrel');
        await expect(rows(page).first()).toContainText('B-103');
        await rows(page).first().getByRole('checkbox').check({ force: true });
        await expect(page.getByText('2 selected')).toBeVisible();
        expect((await chosen()).ids).toEqual([1, 3]);

        await search.fill('');
        await expect(rows(page).first()).toContainText('B-101');
        await expect(rows(page).first().getByRole('checkbox')).toBeChecked();

        await page.getByRole('checkbox', { name: 'Select page' }).check({ force: true });
        await expect(page.getByText('5 selected')).toBeVisible();
        await expect(page.getByRole('button', { name: /Select all/ })).toHaveCount(0);

        await page.getByRole('button', { name: 'Clear selection' }).click();
        await page.getByRole('checkbox', { name: 'Select page' }).check({ force: true });
        await page.getByRole('button', { name: 'Select all 23' }).click();
        await search.fill('Heron');
        await expect(rows(page).nth(1)).toContainText('B-105');
        expect((await chosen()).count).toBe(0);
        expect(problems).toEqual([]);
    });

    test('a row answers the pointer and keeps a tint while it is ticked', async ({ page }) => {
        await open(page, table({ attributes: 'selectable' }));

        const surface = (at) => rows(page).nth(at).evaluate((node) => getComputedStyle(node).backgroundColor);
        const still = await surface(0);

        await rows(page).nth(1).hover();
        expect(await surface(1)).not.toBe(still);
        expect(await surface(0)).toBe(still);

        await page.locator('#bookings tbody').evaluate((body) => body.insertAdjacentHTML('beforeend', '<tr id="unfolds"><td>An entry that unfolds</td></tr>'));
        await page.locator('#unfolds td').hover();
        expect(await page.locator('#unfolds').evaluate((node) => getComputedStyle(node).backgroundColor)).toBe(still);

        await rows(page).nth(2).getByRole('checkbox').check({ force: true });
        await rows(page).nth(0).hover();
        expect(await surface(2)).not.toBe(still);
        expect(await surface(1)).toBe(still);
    });

    const CHOICE = `<tr><th sort="number" locked>Number</th><th sort="boat">Boat</th><th name="state" optional>State</th><th name="action">Action</th><th sort="price" numeric>Price</th></tr>`;

    test('columns are shown and hidden, kept in the address and told to the page', async ({ page }) => {
        await open(page, table({ attributes: 'column-picker', head: CHOICE }));
        await page.evaluate(() => {
            window.told = [];
            document.getElementById('bookings').addEventListener('columns-change', (event) => window.told.push(event.detail));
        });
        await expect(rows(page).first().locator('td')).toHaveText(['B-101', 'Heron · Ines Varga', 'Cancel', '0 €']);

        await page.getByRole('button', { name: 'Columns' }).click();
        await page.getByRole('menuitemcheckbox', { name: 'State' }).or(page.getByRole('menuitem', { name: 'State' })).first().click();
        await page.getByRole('menuitemcheckbox', { name: 'Boat' }).or(page.getByRole('menuitem', { name: 'Boat' })).first().click();
        await expect(rows(page).first().locator('td')).toHaveText(['B-101', 'Open', 'Cancel', '0 €']);
        expect(await page.evaluate(() => window.told)).toEqual(['state', '-boat,state']);
        expect(new URL(page.url()).searchParams.get('cols')).toBe('number,state,action,price');
        expect(asked).toHaveLength(1);
        expect(problems).toEqual([]);
    });

    test('a remembered choice of columns applies from the start', async ({ page }) => {
        await open(page, table({ attributes: 'column-picker remembered-columns="-boat,state"', head: CHOICE }));
        await expect(page.locator('#bookings thead th')).toHaveText(['Number', 'State', 'Action', 'Price']);
    });

    const CARDS = `<template slot="cards"><cape-card><cape-selection-box cape-change="select" label="Select {number}"></cape-selection-box> <b>{boat}</b> {number}<span slot="footer">{price} €</span></cape-card></template>`;
    const LIST = `<template slot="list"><div class="entry">{number} · {boat}</div></template>`;

    test('the same rows as cards, with a sort menu and a box of their own', async ({ page }) => {
        await open(page, table({ attributes: 'selectable', more: CARDS + LIST }));
        await page.getByRole('radio', { name: 'Cards' }).click();

        const cards = page.locator('#bookings cape-card');

        await expect(cards).toHaveCount(5);
        await expect(cards.first()).toContainText('Heron B-101');
        await expect(cards.first()).toContainText('0 €');
        expect(new URL(page.url()).searchParams.get('mode')).toBe('cards');
        expect(asked).toHaveLength(1);

        await page.getByRole('button', { name: 'Sort by' }).click();
        await page.getByRole('menuitemradio', { name: 'Price' }).click();
        await expect(cards.first()).toContainText('192 €');

        await cards.nth(1).getByRole('checkbox').check({ force: true });
        await expect(page.getByText('1 selected')).toBeVisible();
        await page.getByRole('button', { name: 'Clear selection' }).click();
        await expect(cards.nth(1).getByRole('checkbox')).not.toBeChecked();
        expect(problems).toEqual([]);
    });

    test('a small screen gets the list by itself', async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await open(page, table({ more: CARDS + LIST }));
        await expect(page.locator('#bookings .entry').first()).toHaveText('B-101 · Heron');
        await page.setViewportSize({ width: 1200, height: 844 });
        await expect(rows(page)).toHaveCount(5);
    });

    test('more filters wait in a panel, beside the table or over it', async ({ page }) => {
        await page.setViewportSize({ width: 1400, height: 900 });
        await open(page, table({ filters: '', more: '<div slot="filters"><cape-form-field label="Locked only"><cape-switch name="locked"></cape-switch></cape-form-field></div>' }), '?locked=1');
        await expect(rows(page).first()).toContainText('B-102');
        await page.getByRole('button', { name: 'Filters' }).click();

        const panel = page.locator('.cape-filter-panel');
        const card = page.locator('.cape-data-table');

        await expect(panel.getByRole('switch')).toBeChecked();
        expect((await panel.boundingBox()).x).toBeGreaterThan((await card.boundingBox()).x + (await card.boundingBox()).width);

        await page.setViewportSize({ width: 900, height: 900 });
        await expect.poll(async () => (await panel.boundingBox()).x < (await card.boundingBox()).x + (await card.boundingBox()).width).toBe(true);

        await panel.getByRole('button', { name: 'Reset filters' }).click();
        await expect(rows(page).first()).toContainText('B-101');
        await expect(panel.getByRole('switch')).not.toBeChecked();
        expect(new URL(page.url()).search).toBe('');
        expect(problems).toEqual([]);
    });

    async function keepViews(page, saved) {
        const sent = [];
        let profiles = saved;

        await page.route('**/api/bookings/views**', (route) => {
            const method = route.request().method();
            const ref = new URL(route.request().url()).pathname.split('/').pop();
            const body = method === 'DELETE' ? null : route.request().postDataJSON();

            sent.push([method, ref, body]);

            if (body?.name === 'Taken') {
                return route.fulfill({ status: 422, json: { message: 'This name is taken.', errors: { name: ['This name is taken.'] } } });
            }

            const profile = { ref: 'v9', is_default: false, ...body };

            profiles = method === 'DELETE' ? profiles.filter((view) => view.ref !== ref) : [...profiles, profile];

            return route.fulfill({ json: { data: { profiles, profile } } });
        });

        return sent;
    }

    const SAVED = [{ ref: 'v1', name: 'Paid, dearest first', is_default: true, payload: { state: 'paid', sort: 'price', dir: 'desc' } }];

    const withViews = (views) => `${table({ attributes: `views-url="/api/bookings/views" views='${JSON.stringify(views)}'` })}<cape-toast-host></cape-toast-host>`;

    test('the default view opens with the page and fills the filters', async ({ page }) => {
        const sent = await keepViews(page, SAVED);

        await open(page, withViews(SAVED));
        await expect(page.getByRole('button', { name: 'Paid, dearest first' })).toBeVisible();
        await expect(page.locator('cape-combobox')).toContainText('Paid');
        expect(asked).toHaveLength(1);
        expect(asked[0]).toMatchObject({ state: 'paid', sort: 'price', dir: 'desc' });
        expect(asked[0]).not.toHaveProperty('view');
        expect(new URL(page.url()).searchParams.get('view')).toBe('v1');

        await page.getByRole('button', { name: 'Paid, dearest first' }).click();
        await page.getByRole('menuitem', { name: 'Delete' }).click();
        await expect.poll(() => sent).toEqual([['DELETE', 'v1', null]]);
        await expect(page.getByRole('button', { name: 'Views' })).toBeVisible();
        expect(new URL(page.url()).searchParams.has('view')).toBe(false);
        expect(problems).toEqual([]);
    });

    test('what is on screen is saved under a name, a refusal is said', async ({ page }) => {
        const sent = await keepViews(page, []);

        await open(page, withViews([]));
        await expect(rows(page)).toHaveCount(5);
        await page.locator('cape-combobox [role=combobox]').click();
        await page.getByRole('option', { name: 'Open' }).click();
        await expect(rows(page).nth(1)).toContainText('B-103');

        const save = async (name) => {
            await page.getByRole('button', { name: 'Views' }).click();
            await page.getByRole('menuitem', { name: 'Save view' }).click();
            await page.getByPlaceholder('Name this view').fill(name);
            await page.getByPlaceholder('Name this view').press('Enter');
        };

        await save('Taken');
        await expect(page.getByText('This name is taken.')).toBeVisible();
        await page.keyboard.press('Escape');
        await save('Still open');
        await expect(page.getByRole('button', { name: 'Still open' })).toBeVisible();
        expect(sent.at(-1)).toEqual(['POST', 'views', { name: 'Still open', payload: { state: 'open' } }]);
        await expect.poll(() => new URL(page.url()).searchParams.get('view')).toBe('v9');
        expect(asked).toHaveLength(2);
    });

    test('a span of days filters as both its ends, and a link puts them back', async ({ page }) => {
        const span = { filters: '<cape-date-range-field slot="toolbar" name="arrival"></cape-date-range-field>' };

        await open(page, table(span), '?arrival=2026-12-01,2026-12-16');
        expect(await page.evaluate(() => document.querySelector('cape-date-range-field').value)).toEqual({ from: '2026-12-01', to: '2026-12-16' });
        expect(asked[0].arrival).toBe('2026-12-01,2026-12-16');

        await page.evaluate(() => document.getElementById('bookings').resetFilters());
        await expect.poll(() => asked.length).toBe(2);
        expect(asked[1].arrival ?? '').toBe('');
        expect(await page.evaluate(() => document.querySelector('cape-date-range-field').value)).toEqual({ from: null, to: null });
        expect(problems).toEqual([]);
    });

    test('a script learns of an answer, reads the row of a node and loads again', async ({ page }) => {
        await open(page, table());
        await expect(rows(page)).toHaveCount(5);

        const read = await page.evaluate(async () => {
            const element = document.getElementById('bookings');
            const told = new Promise((resolve) => element.addEventListener('loaded', (event) => resolve(event.detail.counts), { once: true }));
            const before = document.querySelector('#bookings tbody tr');

            element.reload();

            return { counts: await told, row: element.rowOf(document.querySelectorAll('#bookings tbody button')[2]).number, outside: element.rowOf(document.body), kept: before.isConnected };
        });

        expect(read).toEqual({ counts: { open: 12 }, row: 'B-103', outside: null, kept: true });
        expect(asked).toHaveLength(2);
    });
});
