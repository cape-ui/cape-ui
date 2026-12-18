import { expect, test } from '@playwright/test';

const FACTS = `
    <button id="before">Before</button>
    <cape-field-group label="Heron">
        <cape-field-segment label="Berth" value="N-4" copy></cape-field-segment>
        <cape-field-segment label="Quay" value="North"></cape-field-segment>
        <cape-edit-segment label="Length" value="12"></cape-edit-segment>
        <cape-choice-segment label="Mooring" value="pontoon" options='[{ "value": "buoy", "label": "Buoy" }, { "value": "pontoon", "label": "Pontoon" }, { "value": "pile", "label": "Pile" }]'></cape-choice-segment>
    </cape-field-group>
    <cape-inline-edit label="Boat name" value="Heron"></cape-inline-edit>
    <button id="after">After</button>`;

test.describe('what is edited in place works without a pointer', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/elements-blank.html');
        await page.waitForFunction(() => window.Cape && customElements.get('cape-choice-segment'));
        await page.evaluate((html) => {
            document.body.insertAdjacentHTML('beforeend', html);
            window.saved = [];
            document.querySelectorAll('cape-edit-segment, cape-choice-segment, cape-inline-edit').forEach((field) => field.addEventListener('save', ({ detail }) => {
                window.saved.push(detail);
                field.saving = true;
                setTimeout(() => {
                    field.value = detail;
                    field.saving = false;
                }, 50);
            }));
        }, FACTS);
        await expect(page.getByRole('button', { name: 'Mooring Pontoon' })).toBeVisible();
        await page.locator('#before').focus();
    });

    const saved = (page) => page.evaluate(() => window.saved);

    test('Tab reaches every segment that answers a click, and only those', async ({ page }) => {
        for (const name of ['Berth N-4', 'Length 12', 'Mooring Pontoon', 'Boat name']) {
            await page.keyboard.press('Tab');
            await expect(page.getByRole('button', { name, exact: true })).toBeFocused();
        }

        const ring = await page.evaluate(() => {
            document.querySelector('cape-edit-segment button').focus();

            return getComputedStyle(document.querySelector('cape-edit-segment .cape-field-segment')).boxShadow;
        });

        expect(ring).toContain('inset');
    });

    test('a list opens on the chosen option, the arrows walk it, and the segment has the focus again', async ({ page }) => {
        const mooring = page.getByRole('button', { name: /^Mooring/ });

        await mooring.focus();
        await expect(mooring).toHaveAttribute('aria-expanded', 'false');
        await page.keyboard.press('Enter');
        await expect(page.getByRole('menuitemradio', { name: 'Pontoon' })).toBeFocused();
        await expect(mooring).toHaveAttribute('aria-expanded', 'true');
        await page.keyboard.press('Escape');
        await expect(page.getByRole('menu')).toHaveCount(0);
        await expect(mooring).toBeFocused();

        await page.keyboard.press('Space');
        await expect(page.getByRole('menuitemradio', { name: 'Pontoon' })).toBeFocused();
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');
        await expect(mooring).toBeFocused();
        await expect(mooring).toHaveText(/Pile/);
        expect(await saved(page)).toEqual(['pile']);
    });

    test('Tab leaves the list for the next control', async ({ page }) => {
        await page.getByRole('button', { name: /^Mooring/ }).focus();
        await page.keyboard.press('Enter');
        await expect(page.getByRole('menuitemradio', { name: 'Pontoon' })).toBeFocused();
        await page.keyboard.press('Tab');

        await expect(page.getByRole('menu')).toHaveCount(0);
        await expect(page.getByRole('button', { name: 'Boat name' })).toBeFocused();
    });

    test('an editor saves with Enter and hands the focus back, as it does on Escape', async ({ page }) => {
        const length = page.getByRole('button', { name: /^Length/ });
        const input = page.getByRole('textbox', { name: 'Length' });

        await length.focus();
        await page.keyboard.press('Enter');
        await expect(input).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(input).toHaveCount(0);
        await expect(length).toBeFocused();

        await page.keyboard.press('Enter');
        await input.fill('14');
        await page.keyboard.press('Enter');
        await expect(input).toHaveCount(0);
        await expect(length).toBeFocused();
        expect(await saved(page)).toEqual([14]);
    });

    test('a value edited on the spot hands the focus back to its pencil', async ({ page }) => {
        const pencil = page.getByRole('button', { name: 'Boat name' });

        await pencil.focus();
        await page.keyboard.press('Enter');
        await page.getByRole('textbox', { name: 'Boat name' }).fill('Petrel');
        await page.keyboard.press('Enter');
        await expect(page.getByText('Petrel')).toBeVisible();
        await expect(pencil).toBeFocused();

        await page.keyboard.press('Enter');
        await page.keyboard.press('Escape');
        await expect(pencil).toBeFocused();
    });

    test('closing the message of a failed write with the keyboard leads to the value', async ({ page }) => {
        await page.evaluate(() => {
            document.querySelector('cape-choice-segment').error = 'Could not save';
        });
        await expect(page.getByRole('button', { name: 'Mooring Could not save' })).toBeVisible();
        await page.locator('cape-choice-segment').getByRole('button', { name: 'Close' }).focus();
        await page.keyboard.press('Enter');

        await expect(page.getByRole('button', { name: 'Mooring Pontoon' })).toBeFocused();
        await expect(page.getByRole('menu')).toHaveCount(0);
    });
});

test.describe('a card that is chosen with a click', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/elements-blank.html');
        await page.waitForFunction(() => window.Cape && customElements.get('cape-card'));
        await page.evaluate(() => {
            document.body.insertAdjacentHTML('beforeend', `
                <cape-card id="oak" label="Oak desk"><p>Oak desk</p><button slot="footer" id="note">Note</button></cape-card>
                <cape-card id="ash" label="Ash desk" active><p>Ash desk</p></cape-card>
                <cape-card id="plain"><p>Only shows something</p></cape-card>`);
            window.chosen = [];
            document.querySelectorAll('cape-card').forEach((card) => card.addEventListener('click', () => window.chosen.push(card.id)));
        });
        await expect(page.getByRole('button', { name: 'Oak desk' })).toBeAttached();
    });

    const chosen = (page) => page.evaluate(() => window.chosen);

    test('Tab reaches it, Enter and space choose it once each, and the chosen one says so', async ({ page }) => {
        await page.keyboard.press('Tab');
        await expect(page.getByRole('button', { name: 'Oak desk' })).toBeFocused();
        await expect(page.locator('#oak .cape-card')).toHaveCSS('outline-style', 'solid');
        await page.keyboard.press('Enter');
        await page.keyboard.press('Space');
        expect(await chosen(page)).toEqual(['oak', 'oak']);
        await expect(page.getByRole('button', { name: 'Ash desk' })).toHaveAttribute('aria-current', 'true');
        await expect(page.locator('#plain button')).toHaveCount(0);
    });

    test('a click anywhere on it counts once and leaves a button inside it clickable', async ({ page }) => {
        await page.locator('#oak p').click();
        expect(await chosen(page)).toEqual(['oak']);
        await page.evaluate(() => document.querySelector('#note').addEventListener('click', (event) => {
            event.stopPropagation();
            window.chosen.push('note');
        }));
        await page.locator('#note').click();
        expect(await chosen(page)).toEqual(['oak', 'note']);
    });
});

test('after turning the month of a calendar, Tab still reaches its days', async ({ page }) => {
    await page.goto('/elements-blank.html');
    await page.waitForFunction(() => window.Cape && customElements.get('cape-date-time-field'));
    await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<cape-date-time-field id="day" mode="date" value="2027-01-31" locale="en-GB"></cape-date-time-field>'));
    await page.locator('#day').getByRole('button').last().click();

    const next = page.getByRole('button', { name: 'Next month' });

    await next.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await expect(page.locator('[role=gridcell]:focus')).toHaveText('28');
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('[role=gridcell]:focus')).toHaveText('27');
});
