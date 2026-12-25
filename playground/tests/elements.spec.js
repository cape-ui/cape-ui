import { expect, test } from '@playwright/test';

test.describe('elements in a plain HTML page', () => {
    let problems;

    test.beforeEach(async ({ page }) => {
        problems = [];
        page.on('pageerror', (error) => problems.push(error.message));
        page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
        await page.goto('/elements.html');
        await expect(page.locator('cape-button#say button')).toBeVisible();
    });

    test.afterEach(() => {
        expect(problems).toEqual([]);
    });

    test('a field inside a form field carries its label and hint', async ({ page }) => {
        const input = page.getByLabel('Boat name');

        await expect(input).toBeVisible();
        await expect(input).toHaveAttribute('placeholder', 'Heron');
        await expect(page.getByText('As painted on the hull')).toBeVisible();
    });

    test('a form receives what the elements hold', async ({ page }) => {
        await page.getByLabel('Boat name').fill('Curlew');
        await page.locator('cape-radio[value="week"] input').check({ force: true });
        await page.locator('#pilot').getByRole('switch').click();
        await page.getByRole('button', { name: 'Book berth' }).click();

        const sent = JSON.parse(await page.locator('#sent').textContent());

        expect(sent).toEqual(expect.arrayContaining([['boat', 'Curlew'], ['quay', 'south'], ['services', 'water'], ['services', 'power'], ['stay', 'week'], ['pilot', '1']]));
    });

    test('options written as HTML fill a select, groups become headings', async ({ page }) => {
        const quay = page.locator('cape-combobox');

        await expect(quay).toContainText('South quay');
        await quay.getByText('South quay').click();
        await expect(page.getByText('Workshops')).toBeVisible();
        await page.getByRole('option', { name: 'Slipway' }).click();

        expect(await quay.evaluate((element) => element.value)).toBe('slipway');
    });

    test('a change is told to the page like one of an input', async ({ page }) => {
        await page.evaluate(() => {
            window.heard = [];
            document.querySelector('cape-combobox').addEventListener('change', (event) => window.heard.push(event.target.value));
        });
        await page.locator('cape-combobox').getByText('South quay').click();
        await page.getByRole('option', { name: 'North quay' }).click();

        expect(await page.evaluate(() => window.heard)).toEqual(['north']);
    });

    test('a trigger deeper inside another element still opens its menu', async ({ page }) => {
        await page.evaluate(() => document.querySelector('main, body').insertAdjacentHTML('beforeend', `
            <cape-menu label="Nested"><cape-card slot="trigger"><button type="button" id="deep" cape-click="toggle">Open</button></cape-card><cape-menu-item>Deep entry</cape-menu-item></cape-menu>`));
        await page.locator('#deep').click();
        await expect(page.getByRole('menuitem', { name: 'Deep entry' })).toBeVisible();
    });

    test('resetting the form brings the first values back', async ({ page }) => {
        await page.locator('cape-combobox').getByText('South quay').click();
        await page.getByRole('option', { name: 'North quay' }).click();
        await page.getByRole('button', { name: 'Reset' }).click();

        await expect(page.locator('cape-combobox')).toContainText('South quay');
    });

    test('a select without a value is empty whatever stands for nothing picked, and sends nothing once cleared', async ({ page }) => {
        await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', `
            <form id="picks">
                <cape-combobox name="text" variant="filter" empty-value="" placeholder="State"><option value="open">Open</option></cape-combobox>
                <cape-combobox name="number" variant="filter" placeholder="State"><option value="open">Open</option></cape-combobox>
            </form>`));

        const picks = page.locator('#picks cape-combobox');
        const sent = () => page.evaluate(() => [...new FormData(document.getElementById('picks'))]);

        for (const [at, name] of ['text', 'number'].entries()) {
            const pick = picks.nth(at);

            await expect(pick.locator('.cape-combobox')).toHaveAttribute('data-state', 'empty');
            await expect(pick).toContainText('State');
            await pick.getByRole('combobox').click();
            await page.getByRole('option', { name: 'Open' }).click();
            await expect.poll(sent).toEqual([[name, 'open']]);
            await pick.getByRole('button', { name: 'All' }).click();
            await expect(pick.locator('.cape-combobox')).toHaveAttribute('data-state', 'empty');
            await expect.poll(sent).toEqual([]);
        }
    });

    test('the message of a failed write closes and the value from before shows again', async ({ page }) => {
        await page.evaluate(() => {
            document.body.insertAdjacentHTML('beforeend', `
                <cape-field-group id="facts" label="Berth 4">
                    <cape-field-segment label="Boat" value="Heron" state="success" indicator="icon" error="Could not save the boat"></cape-field-segment>
                    <cape-edit-segment label="Length" value="12"></cape-edit-segment>
                    <cape-choice-segment label="Mooring" value="buoy" options='[{ "value": "buoy", "label": "Buoy", "state": "success" }, { "value": "pontoon", "label": "Pontoon" }]'></cape-choice-segment>
                </cape-field-group>`);
            window.told = [];
            document.querySelectorAll('cape-field-segment, cape-edit-segment, cape-choice-segment').forEach((segment) => {
                segment.addEventListener('cancel', () => window.told.push(segment.localName));
                segment.addEventListener('save', () => {
                    segment.error = '';
                    segment.saving = true;
                    setTimeout(() => {
                        segment.error = 'Could not save';
                        segment.saving = false;
                    }, 50);
                });
            });
        });

        const boat = page.locator('#facts cape-field-segment');
        const length = page.locator('#facts cape-edit-segment');
        const mooring = page.locator('#facts cape-choice-segment');

        const boatMark = boat.locator('.text-cape-success-500');
        const mooringMark = mooring.locator('.bg-cape-success-500');

        await expect(boat).toContainText('Could not save the boat');
        await expect(boatMark).toHaveCount(0);
        await expect(boat.locator('svg.text-cape-danger-500')).toBeVisible();
        await boat.getByRole('button', { name: 'Close' }).click();
        await expect(boat).toContainText('Heron');
        await expect(boatMark).toHaveCount(1);
        await expect(mooringMark).toHaveCount(1);

        const pick = async (name) => {
            await mooring.locator('.cape-choice-segment').click();
            await page.locator('.cape-choice-segment__option', { hasText: name }).click();
        };

        await pick('Pontoon');
        await expect(mooring).toContainText('Could not save');
        await expect(mooringMark).toHaveCount(0);
        await expect(mooring.locator('svg.text-cape-danger-500')).toBeVisible();
        await mooring.getByRole('button', { name: 'Close' }).click();
        await expect(mooring).toContainText('Buoy');
        await expect(mooringMark).toHaveCount(1);
        await expect(mooring.locator('svg.text-cape-danger-500')).toHaveCount(0);
        await expect(page.locator('.cape-choice-segment__menu')).toHaveCount(0);

        await pick('Pontoon');
        await expect(mooring).toContainText('Could not save');
        await pick('Buoy');
        await expect(mooring).not.toContainText('Could not save');

        await length.locator('.cape-edit-segment').click();
        await page.locator('.cape-edit-segment__editor input').fill('14');
        await page.keyboard.press('Enter');
        await expect(page.locator('.cape-edit-segment__editor')).toContainText('Could not save');
        await page.keyboard.press('Escape');
        await expect(page.locator('.cape-edit-segment__editor')).toHaveCount(0);
        await expect(length).toContainText('12');
        await expect(length).not.toContainText('Could not save');
        expect(await page.evaluate(() => window.told)).toEqual(['cape-field-segment', 'cape-choice-segment', 'cape-choice-segment', 'cape-edit-segment']);
    });

    test('the native select keeps groups, locked options and a first line that asks to choose', async ({ page }) => {
        await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', `
            <form id="berths"><cape-select-field name="berth">
                <option value="" disabled selected>Choose a berth</option>
                <optgroup label="North quay"><option value="n1">Berth 1</option><option value="n2" disabled>Berth 2</option></optgroup>
                <optgroup label="Closed" disabled><option value="c1">Berth 9</option></optgroup>
                <option value="buoy">Buoy</option>
            </cape-select-field></form>`));

        const select = page.locator('#berths select');
        const sent = () => page.evaluate(() => [...new FormData(document.getElementById('berths'))]);

        await expect(select.locator('optgroup')).toHaveCount(2);
        expect(await select.evaluate((node) => [...node.options].map((option) => [option.parentElement.label ?? '', option.value, option.disabled]))).toEqual([
            ['', '', true], ['North quay', 'n1', false], ['North quay', 'n2', true], ['Closed', 'c1', true], ['', 'buoy', false],
        ]);
        await expect(select.locator('option:checked')).toHaveText('Choose a berth');
        expect(await sent()).toEqual([]);

        await select.selectOption('n1');
        expect(await page.locator('#berths cape-select-field').evaluate((element) => element.value)).toBe('n1');
        expect(await sent()).toEqual([['berth', 'n1']]);
    });

    test('a modal opens from the page, shows its content and footer, and closes itself', async ({ page }) => {
        await expect(page.locator('#details-text')).toBeHidden();
        await page.locator('#open-details').click();
        await expect(page.locator('#details-text')).toBeVisible();
        await expect(page.getByRole('button', { name: 'Done' })).toBeVisible();

        await page.keyboard.press('Escape');
        await expect(page.locator('#details-text')).toBeHidden();
        expect(await page.locator('#details').evaluate((element) => element.open)).toBe(false);

        await page.locator('#open-details').click();
        await page.getByRole('button', { name: 'Done' }).click();
        await expect(page.locator('#details-text')).toBeHidden();
    });

    test('a menu lists its items and an item tells the page it was chosen', async ({ page }) => {
        await page.locator('#actions').getByRole('button', { name: 'Actions' }).click();
        await expect(page.getByRole('menuitem', { name: 'Move to another berth' })).toBeVisible();
        await page.getByRole('menuitem', { name: 'Release berth' }).click();

        await expect(page.locator('#answer')).toHaveText('Berth released');
        await expect(page.getByRole('menuitem', { name: 'Release berth' })).toBeHidden();
    });

    test('a trigger of the page\'s own opens the menu', async ({ page }) => {
        await page.locator('#master').click();

        await expect(page.getByRole('menuitem', { name: 'Call' })).toBeVisible();
    });

    test('a badge takes any colour and tints itself from it', async ({ page }) => {
        const badge = page.locator('#class .cape-badge');

        await expect(badge).toHaveCSS('color', /^(rgb|oklab|color)/);
        expect(await badge.evaluate((node) => node.style.getPropertyValue('--cape-color'))).toBe('#db2777');
        await expect(badge).not.toHaveAttribute('data-variant');
        expect(await badge.evaluate((node) => getComputedStyle(node).backgroundColor)).not.toBe(await page.locator('#tide .cape-badge').evaluate((node) => getComputedStyle(node).backgroundColor));
    });

    test('a badge takes a colour by its name in the theme', async ({ page }) => {
        const badge = page.locator('#named-colour .cape-badge');

        expect(await badge.evaluate((node) => node.style.getPropertyValue('--cape-color'))).toBe('#0ea5e9');
    });

    test('a progress takes a gradient and an alert a colour of its own', async ({ page }) => {
        const fill = page.locator('#season .cape-progress__fill');

        expect(await fill.evaluate((node) => getComputedStyle(node).backgroundImage)).toContain('linear-gradient');
        await expect(page.locator('#own-alert .cape-alert')).not.toHaveAttribute('data-variant');
        expect(await page.locator('#own-alert .cape-alert').evaluate((node) => node.style.getPropertyValue('--cape-color'))).toBe('#6366f1');
    });

    test('a notice takes a colour of its own for its rail', async ({ page }) => {
        await page.evaluate(() => window.Cape.toast({ message: 'Regatta at ten', color: '#db2777', duration: 0 }));

        const notice = page.locator('.cape-toast').filter({ hasText: 'Regatta at ten' });

        await expect(notice).toBeVisible();
        expect(await notice.evaluate((node) => node.style.getPropertyValue('--cape-color'))).toBe('#db2777');
        expect(await notice.locator('.cape-toast__rail').evaluate((node) => getComputedStyle(node).backgroundColor)).toBe('rgb(219, 39, 119)');
    });

    test('a tooltip appears over what it wraps', async ({ page }) => {
        await page.locator('#tide').hover();

        await expect(page.getByText('Tide tables are updated at six')).toBeVisible();
    });

    test('the page raises a notice and asks a question', async ({ page }) => {
        await page.locator('#say').click();
        await expect(page.getByText('Berth 4 is free again').first()).toBeVisible();

        await page.locator('#ask').click();
        await expect(page.getByText('Release all berths?')).toBeVisible();
        await page.getByRole('button', { name: 'Release', exact: true }).click();
        await expect(page.locator('#answer')).toHaveText('Released');
    });

    test('tabs take their entries from an attribute and keep the chosen one', async ({ page }) => {
        await page.getByRole('tab', { name: 'Tides' }).click();

        expect(await page.locator('#views').evaluate((element) => element.value)).toBe('tides');
    });

    test('a collapsible opens on its content', async ({ page }) => {
        await expect(page.locator('#rules-text')).toBeHidden();
        await page.getByRole('button', { name: 'Harbour rules' }).click();
        await expect(page.locator('#rules-text')).toBeVisible();
    });

    test('content lands in the named places of a card, rows in a table', async ({ page }) => {
        await expect(page.locator('#card')).toContainText('Berth 4');
        await expect(page.locator('#card-footer')).toBeVisible();
        await expect(page.locator('#plain-table table tbody tr')).toHaveCount(2);
        await expect(page.locator('#storm')).toContainText('Storm warning');
    });

    test('a table written in HTML searches, sorts and pages', async ({ page }) => {
        const boats = page.locator('#boats');

        await expect(boats.locator('tbody tr')).toHaveCount(2);
        await boats.getByPlaceholder('Search boats').fill('quay');
        await expect(boats.locator('tbody tr')).toHaveCount(2);
        await boats.getByPlaceholder('Search boats').fill('petrel');
        await expect(boats.locator('tbody tr')).toHaveCount(1);
        await boats.getByPlaceholder('Search boats').fill('');
        await boats.getByRole('button', { name: /Length/ }).click();
        await boats.getByRole('button', { name: /Length/ }).click();
        await expect(boats.locator('tbody tr').first()).toContainText('Kittiwake');
    });

    test('elements built by a script before they are in the page find each other', async ({ page }) => {
        await page.evaluate(() => {
            const place = document.createElement('div');

            place.id = 'built';
            place.innerHTML = '<cape-card><cape-badge>Paid</cape-badge></cape-card><cape-form-field label="Skipper"><cape-text-field></cape-text-field></cape-form-field>';
            document.body.append(place);
        });

        await expect(page.locator('#built cape-badge')).toContainText('Paid');
        await expect(page.locator('#built cape-badge cape-parked')).toBeEmpty();
        await expect(page.locator('#built').getByLabel('Skipper')).toBeVisible();
    });

    test('two form fields on one page keep their labels apart', async ({ page }) => {
        await page.evaluate(() => {
            document.body.insertAdjacentHTML('beforeend', '<div id="pair"><cape-form-field label="Home port"><cape-text-field id="port"></cape-text-field></cape-form-field><cape-form-field label="Call sign"><cape-text-field id="sign"></cape-text-field></cape-form-field></div>');
        });
        await page.locator('#pair').getByText('Call sign').click();
        await page.keyboard.type('MXT7');

        expect(await page.locator('#sign').evaluate((element) => element.value)).toBe('MXT7');
        expect(await page.locator('#port').evaluate((element) => element.value)).toBe('');
    });

    test('a field tells of typing as an input does: input per key, change on leaving', async ({ page }) => {
        await page.evaluate(() => {
            window.told = { input: 0, change: 0 };
            const field = document.querySelector('cape-text-field[name="boat"]');

            field.addEventListener('input', () => window.told.input++);
            field.addEventListener('change', () => window.told.change++);
        });
        await page.getByLabel('Boat name').pressSequentially('Tern');
        expect(await page.evaluate(() => window.told)).toEqual({ input: 4, change: 0 });

        await page.keyboard.press('Tab');
        expect(await page.evaluate(() => window.told)).toEqual({ input: 4, change: 1 });
    });

    test('a class reaches the component and focus goes to its control', async ({ page }) => {
        await page.evaluate(() => {
            document.body.insertAdjacentHTML('beforeend', '<cape-text-field id="classy" class="w-64"></cape-text-field>');
        });
        await expect(page.locator('#classy input')).toBeVisible();

        expect(await page.locator('#classy').evaluate((element) => Boolean(element.querySelector('.w-64')))).toBe(true);

        await page.locator('#classy').evaluate((element) => element.focus());
        await page.keyboard.type('Dunlin');
        expect(await page.locator('#classy').evaluate((element) => element.value)).toBe('Dunlin');
    });

    test('a checkbox, a radio group, a file field and a number field follow their form field', async ({ page }) => {
        await page.evaluate(() => {
            document.body.insertAdjacentHTML(
                'beforeend',
                `<div id="followers">
                    <cape-form-field label="Insured" hint="Needed for the night berth" error="Tick to go on"><cape-checkbox></cape-checkbox></cape-form-field>
                    <cape-form-field label="Hull" error="Pick a hull"><cape-radio-group><cape-radio value="mono">Monohull</cape-radio><cape-radio value="multi">Multihull</cape-radio></cape-radio-group></cape-form-field>
                    <cape-form-field label="Survey report" error="Add the report"><cape-file-field></cape-file-field></cape-form-field>
                    <cape-form-field label="Draught" error="Too deep for this berth"><cape-number-field></cape-number-field></cape-form-field>
                </div>`,
            );
        });

        const followers = page.locator('#followers');
        const named = async (control, label, error) => {
            await expect(control, label).toHaveAttribute('aria-invalid', 'true');

            const told = await control.evaluate((node) => (node.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id)?.textContent ?? '').join(' '));

            expect(told, label).toContain(error);
        };

        await expect(followers.getByLabel('Insured')).toBeVisible();
        await named(followers.getByLabel('Insured'), 'checkbox', 'Tick to go on');
        await named(followers.getByRole('radiogroup'), 'radio group', 'Pick a hull');
        await named(followers.getByLabel('Survey report'), 'file field', 'Add the report');
        await named(followers.getByLabel('Draught'), 'number field', 'Too deep for this berth');
        await expect(followers.getByRole('radiogroup')).toHaveAccessibleName('Hull');
    });

    test('a split button tells of a click on its action, not on its chevron', async ({ page }) => {
        await page.evaluate(() => {
            document.body.insertAdjacentHTML('beforeend', '<cape-button id="split" menu-label="More ways to book">Book berth<template slot="menu"><cape-menu-item>Book for a week</cape-menu-item></template></cape-button>');
            window.splitClicks = 0;
            window.pageClicks = 0;
            document.getElementById('split').addEventListener('click', () => window.splitClicks++);
            document.addEventListener('click', () => window.pageClicks++);
        });

        const split = page.locator('#split');

        await split.getByRole('button', { name: 'More ways to book' }).click();
        await expect(page.getByText('Book for a week')).toBeVisible();
        expect(await page.evaluate(() => window.splitClicks)).toBe(0);

        await page.keyboard.press('Escape');
        await split.getByRole('button', { name: 'Book berth' }).click();
        expect(await page.evaluate(() => [window.splitClicks, window.pageClicks])).toEqual([1, 1]);
    });

    test('the open drawer of an app shell holds the nodes the page listens to, and hands them back', async ({ page }) => {
        await page.setViewportSize({ width: 600, height: 800 });
        await page.evaluate(() => {
            document.body.insertAdjacentHTML('beforeend', '<cape-app-shell id="harbour"><a id="tides-link" href="#tides" slot="sidebar">Tides</a><p>Berths</p></cape-app-shell>');
            window.tideClicks = 0;
            document.getElementById('tides-link').addEventListener('click', (event) => {
                event.preventDefault();
                window.tideClicks++;
            });
        });

        const shell = page.locator('#harbour');

        await expect(shell.getByText('Berths')).toBeVisible();
        await shell.evaluate((element) => {
            element.navigationOpen = true;
        });

        const drawer = page.locator('.cape-app-shell__drawer');

        await expect(drawer.getByRole('link', { name: 'Tides' })).toBeVisible();
        await drawer.getByRole('link', { name: 'Tides' }).click();
        expect(await page.evaluate(() => window.tideClicks)).toBe(1);
        expect(await page.evaluate(() => document.querySelectorAll('#tides-link').length)).toBe(1);

        await shell.evaluate((element) => {
            element.navigationOpen = false;
        });
        await expect(drawer).toHaveCount(0);
        await expect.poll(() => page.evaluate(() => Boolean(document.getElementById('tides-link').closest('.cape-app-shell__sidebar, aside')))).toBe(true);

        await page.setViewportSize({ width: 1400, height: 800 });
        await shell.getByRole('link', { name: 'Tides' }).click();
        expect(await page.evaluate(() => window.tideClicks)).toBe(2);
    });

    test('a field that starts loading while typing keeps its focus and text', async ({ page }) => {
        await page.evaluate(() => {
            document.body.insertAdjacentHTML('beforeend', '<cape-text-field id="lookup" class="w-64"></cape-text-field>');
        });
        await expect(page.locator('#lookup input')).toBeVisible();

        const field = page.locator('#lookup');

        await field.locator('input').evaluate((input) => {
            window.lookupInput = input;
        });
        await field.locator('input').click();
        await page.keyboard.type('Sand');
        await field.evaluate((element) => {
            element.loading = true;
        });
        await expect(field.locator('.cape-text-field__spinner')).toBeVisible();
        await page.keyboard.type('piper');

        expect(await field.evaluate((element) => [element.value, element.querySelector('input') === window.lookupInput, document.activeElement === window.lookupInput])).toEqual(['Sandpiper', true, true]);
        expect(await field.evaluate((element) => Boolean(element.querySelector('.cape-text-field-frame.w-64')))).toBe(true);

        await field.evaluate((element) => {
            element.loading = false;
        });
        await expect(field.locator('.cape-text-field__spinner')).toHaveCount(0);
        expect(await field.evaluate((element) => [element.querySelector('input') === window.lookupInput, document.activeElement === window.lookupInput, Boolean(element.querySelector('input.w-64'))])).toEqual([true, true, true]);
    });

    test('content nested in a closed dialog is shown once, and the page keeps hold of it', async ({ page }) => {
        await page.evaluate(() => {
            document.body.insertAdjacentHTML('beforeend', '<cape-modal id="nested"><cape-form-field label="Pilot"><cape-text-field id="pilot-name"></cape-text-field></cape-form-field></cape-modal>');
            window.kept = document.getElementById('pilot-name');
            document.getElementById('nested').open = true;
        });
        await page.getByLabel('Pilot', { exact: true }).fill('Ines Varga');

        expect(await page.evaluate(() => document.querySelectorAll('#pilot-name').length)).toBe(1);
        expect(await page.evaluate(() => window.kept.value)).toBe('Ines Varga');
    });

    test('content sits where Vue would put it, without a wrapper around it', async ({ page }) => {
        await page.evaluate(() => {
            document.body.insertAdjacentHTML('beforeend', '<cape-swipe-row id="swipe" always><cape-swipe-slide>Tide</cape-swipe-slide><cape-swipe-slide>Wind</cape-swipe-slide><cape-swipe-slide>Swell</cape-swipe-slide></cape-swipe-row>');
        });
        await expect(page.locator('#swipe cape-swipe-slide').first()).toBeVisible();

        expect(await page.evaluate(() => document.querySelectorAll('cape-slot').length)).toBe(0);
        expect(await page.locator('#swipe').evaluate((element) => element.slides)).toBe(3);
    });

    test('an element waits for an option it cannot do without', async ({ page }) => {
        await page.evaluate(() => {
            document.body.insertAdjacentHTML('beforeend', '<cape-pagination id="late" per-page="10"></cape-pagination>');
        });
        await page.waitForTimeout(100);
        await page.locator('#late').evaluate((element) => {
            element.meta = { paginated: true, page: 2, lastPage: 5, total: 50, from: 11, to: 20 };
        });

        await expect(page.locator('#late')).toContainText('11');
    });

    test('a value written as text stays text, and several chosen options are a list', async ({ page }) => {
        const values = await page.evaluate(async () => {
            document.body.insertAdjacentHTML('beforeend', '<cape-select-field id="empty" value="" placeholder="Choose"><option value="a">A</option></cape-select-field><cape-inline-edit id="code" value="0214"></cape-inline-edit><cape-multi-combobox id="many"><option value="a" selected>A</option><option value="b" selected>B</option></cape-multi-combobox>');
            await new Promise((resolve) => setTimeout(resolve, 100));

            return ['empty', 'code', 'many'].map((id) => document.getElementById(id).value);
        });

        expect(values).toEqual(['', '0214', ['a', 'b']]);
    });

    test('what waits in a closed dialog already knows its value, and an element says where it stands', async ({ page }) => {
        const found = await page.evaluate(async () => {
            document.body.insertAdjacentHTML('beforeend', '<cape-modal><cape-option-strip id="rate"><option value="day">Day</option><option value="week" selected>Week</option></cape-option-strip></cape-modal><cape-button id="anchor">Tide table</cape-button>');
            await new Promise((resolve) => setTimeout(resolve, 100));

            return { rate: document.getElementById('rate').value, width: document.getElementById('anchor').getBoundingClientRect().width };
        });

        expect(found.rate).toBe('week');
        expect(found.width).toBeGreaterThan(40);
    });

    test('a collapsible strip gives its labels way to icons when narrow and takes them back when wide', async ({ page }) => {
        await page.evaluate(() => {
            document.body.insertAdjacentHTML('beforeend', '<div id="dock" style="width:400px"><cape-option-strip id="sails" collapsible value="jib" aria-label="Sail"></cape-option-strip></div>');
            document.getElementById('sails').options = [
                { value: 'jib', label: 'Jib sails', icon: 'cape:outline:document-text', count: 12 },
                { value: 'main', label: 'Mainsails', icon: 'cape:solid:clock', count: 3 },
            ];
        });

        const strip = page.locator('#sails .cape-option-strip');
        const dock = (width) => page.locator('#dock').evaluate((element, to) => { element.style.width = to; }, width);

        await expect(strip.getByText('Jib sails')).toBeVisible();
        await expect(strip.locator('.cape-option-strip__count').first()).toHaveText('12');

        await dock('120px');
        await expect(strip).toHaveAttribute('data-collapsed');
        await expect(strip.getByText('Jib sails')).toHaveCount(0);
        await expect(strip.getByRole('radio', { name: 'Jib sails' })).toBeVisible();
        await expect(strip.locator('.cape-option-strip__count')).toHaveText(['12', '3']);

        await dock('400px');
        await expect(strip).not.toHaveAttribute('data-collapsed');
        await expect(strip.getByText('Jib sails')).toBeVisible();
    });

    test('text between the tags loses the line breaks and indent of the markup', async ({ page }) => {
        await page.evaluate(() => {
            document.body.insertAdjacentHTML('beforeend', '<cape-badge id="spaced">\n        Low\n        tide\n    </cape-badge>');
        });
        await expect(page.locator('#spaced')).toContainText('Low tide');

        expect(await page.locator('#spaced').evaluate((element) => element.textContent)).toBe('Low tide');
    });

    test('every element appears without an error once it has what it requires', async ({ page }) => {
        const report = await page.evaluate(async () => {
            const required = {
                'cape-menu-sub': null,
                'cape-person-chip': { name: 'Marina Tide' },
                'cape-nav-tree': { groups: [] },
                'cape-pagination': { meta: { paginated: true, page: 1, lastPage: 3, total: 30, from: 1, to: 10 }, perPage: 10 },
                'cape-gallery': { images: [] },
                'cape-lightbox': { images: [] },
                'cape-thumbnails': { images: [], modelValue: 0 },
                'cape-file-manager': null,
                'cape-icon': { name: 'cape:outline:x-mark' },
                'cape-icon-picker': { sets: [] },
            };
            const tags = window.Cape.tags();

            for (const tag of tags) {
                if (required[tag] === null) {
                    continue;
                }

                const element = Object.assign(document.createElement(tag), required[tag] ?? {});

                element.textContent = 'Harbour';
                document.body.append(element);
                await new Promise((resolve) => setTimeout(resolve, 20));
                element.remove();
            }

            return { count: tags.length };
        });

        expect(report.count).toBeGreaterThan(80);
    });
});

test.describe('what stands at the end of a text field', () => {
    const distance = (page) => page.locator('#key').evaluate((field) => {
        const input = field.querySelector('input');

        return input.getBoundingClientRect().right - Number.parseFloat(getComputedStyle(input).paddingRight) - field.querySelector('[slot=trailing] button, [slot=trailing] svg').getBoundingClientRect().left;
    });

    const write = (page, trailing) => page.evaluate((written) => document.body.insertAdjacentHTML('beforeend', `<div style="width: 280px"><cape-text-field id="key" value="qb_live_7f3a91c2e84d4b06a5d2">${written}</cape-text-field></div>`), trailing);

    test.beforeEach(async ({ page }) => {
        await page.goto('/elements-blank.html');
        await page.waitForFunction(() => window.Cape && customElements.get('cape-text-field'));
    });

    test('the text ends before a button, also once its label grows', async ({ page }) => {
        await write(page, '<cape-button slot="trailing" size="xs" variant="secondary" label="Show"></cape-button>');
        await expect(page.getByRole('button', { name: 'Show' })).toBeVisible();
        await expect.poll(() => distance(page)).toBeLessThanOrEqual(0);

        await page.evaluate(() => { document.querySelector('#key cape-button').label = 'Show the whole key'; });
        await expect(page.getByRole('button', { name: 'Show the whole key' })).toBeVisible();
        await expect.poll(() => distance(page)).toBeLessThanOrEqual(0);
    });

    test('a glyph keeps the room it always had', async ({ page }) => {
        await write(page, '<cape-icon slot="trailing" name="cape:solid:x-mark" class="h-4 w-4"></cape-icon>');
        await expect(page.locator('#key input')).toHaveCSS('padding-right', '36px');
    });
});

test('the theme switch holds and reports its scheme as text', async ({ page }) => {
    await page.goto('/elements-blank.html');
    await page.waitForFunction(() => window.Cape && customElements.get('cape-theme-switch'));
    await page.evaluate(() => {
        document.body.insertAdjacentHTML('beforeend', '<cape-theme-switch value="dark"></cape-theme-switch>');
        document.querySelector('cape-theme-switch').addEventListener('change', (event) => { document.body.dataset.picked = event.target.value; });
    });

    await expect(page.getByRole('radio', { name: 'Dark' })).toBeChecked();
    await page.getByRole('radio', { name: 'System' }).click();
    await expect(page.getByRole('radio', { name: 'System' })).toBeChecked();
    await expect(page.locator('body')).toHaveAttribute('data-picked', 'system');
});
