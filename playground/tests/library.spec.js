import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

const source = fileURLToPath(new URL('../../src', import.meta.url));

function filesUnder(directory) {
    return readdirSync(directory).flatMap((entry) => {
        const path = join(directory, entry);

        return statSync(path).isDirectory() ? filesUnder(path) : [path];
    });
}

test.describe('package boundaries', () => {
    test('the core imports no framework and no component', () => {
        const offenders = filesUnder(join(source, 'core')).filter((file) => /from\s+['"](vue|react)['"]|\.vue['"]/.test(readFileSync(file, 'utf8')));

        expect(offenders).toEqual([]);
    });

    test('nothing appears only under a pointer', () => {
        const offenders = ['vue', 'core', 'blocks']
            .flatMap((folder) => filesUnder(join(source, folder)))
            .filter((file) => readFileSync(file, 'utf8')
                .split('\n')
                .some((line) => /group-hover(\/\w+)?:opacity-100/.test(line) && !line.includes('[@media(hover:none)]:opacity-100')));

        expect(offenders).toEqual([]);
    });

    test('no component names a grey outside the neutral tokens', () => {
        const offenders = ['vue', 'core', 'blocks']
            .flatMap((folder) => filesUnder(join(source, folder)))
            .filter((file) => /[a-z]-(slate|zinc|stone|gray)-\d{2,3}\b/.test(readFileSync(file, 'utf8')));

        expect(offenders).toEqual([]);
    });

    test('no component names a colour outside the tokens', () => {
        const offenders = ['vue', 'core', 'blocks']
            .flatMap((folder) => filesUnder(join(source, folder)))
            .filter((file) => /(?<!cape)-(red|rose|orange|amber|yellow|green|emerald|blue|sky|violet|purple|indigo)-\d{2,3}\b/.test(readFileSync(file, 'utf8')));

        expect(offenders).toEqual([]);
    });

    test('no component draws a glyph of its own', () => {
        // Checkbox and Switch animate their marks stroke by stroke; those are anatomy of the control.
        const allowed = ['icons/Icon.vue', 'forms/Checkbox.vue', 'forms/Switch.vue'];
        const offenders = filesUnder(join(source, 'vue'))
            .filter((file) => file.endsWith('.vue') && !allowed.some((name) => file.endsWith(name)))
            .filter((file) => /<svg\b/.test(readFileSync(file, 'utf8')));

        expect(offenders).toEqual([]);
    });

    test('every built-in glyph a component names exists', async () => {
        const { BUILTIN_ICONS } = await import(join(source, 'core/icons/builtin.js'));
        const named = filesUnder(join(source, 'vue'))
            .flatMap((file) => [...readFileSync(file, 'utf8').matchAll(/['"]cape:([a-z0-9:-]+)['"]/g)].map((match) => match[1]));

        expect(named.length).toBeGreaterThan(50);
        expect(Object.keys(BUILTIN_ICONS).filter((name) => !/^(solid|outline):[a-z0-9]+(-[a-z0-9]+)*$/.test(name))).toEqual([]);
        expect(Object.entries(BUILTIN_ICONS).filter(([name, glyph]) => name.startsWith('outline:') !== Boolean(glyph.stroke))).toEqual([]);
        expect([...new Set(named)].filter((name) => !BUILTIN_ICONS[name])).toEqual([]);
    });

    test('a component stylesheet in a layer states the order of the layers first', () => {
        const offenders = filesUnder(join(source, 'vue'))
            .filter((file) => file.endsWith('.vue'))
            .filter((file) => {
                const text = readFileSync(file, 'utf8');
                const block = text.indexOf('@layer components {');

                return block !== -1 && !text.slice(0, block).includes('@layer theme, base, components, utilities;');
            });

        expect(offenders).toEqual([]);
    });

    test('only SelectField draws a native select', () => {
        const offenders = filesUnder(join(source, 'vue'))
            .filter((file) => file.endsWith('.vue') && !file.endsWith('selects/SelectField.vue'))
            .filter((file) => /<select\b/.test(readFileSync(file, 'utf8')));

        expect(offenders).toEqual([]);
    });

    test('nothing in the library names a backend', () => {
        const offenders = filesUnder(source)
            .filter((file) => /laravel|@aaix\/(?!cape-ui)|csrf|livewire|filament|\bislands?\b/i.test(readFileSync(file, 'utf8')));

        expect(offenders).toEqual([]);
    });

    test('no token carries the former prefix', () => {
        const offenders = filesUnder(source).filter((file) => /(^|[^a-z])il-[a-z]/.test(readFileSync(file, 'utf8')));

        expect(offenders).toEqual([]);
    });

    test('colours come from the library\'s own tokens, not from a host palette', () => {
        const offenders = filesUnder(source)
            .filter((file) => !file.includes('/css/'))
            .filter((file) => /(?<![\w])(bg|text|ring|border|divide|fill|stroke)-(primary|gray)-\d{2,3}\b/.test(readFileSync(file, 'utf8')));

        expect(offenders).toEqual([]);
    });

    test('the core entry loads without a framework installed', async () => {
        const core = await import(join(source, 'core/index.js'));

        expect(Object.keys(core.BUTTON_VARIANTS)).toContain('cta');
        expect(core.resolveTheme({ button: { size: 'lg' } }).button.size).toBe('lg');
    });
});

test.describe('preview page', () => {
    let problems;

    test.beforeEach(async ({ page }) => {
        problems = [];
        page.on('console', (message) => {
            if (['error', 'warning'].includes(message.type())) {
                problems.push(message.text());
            }
        });
        page.on('pageerror', (error) => problems.push(error.message));
    });

    test('renders every area without errors', async ({ page }) => {
        await page.goto('/');

        for (const id of ['actions', 'forms', 'selects', 'display', 'overlays', 'blocks']) {
            await expect(page.locator(`#${id}`)).toBeVisible();
        }

        await expect(page.getByRole('button', { name: 'Save changes' })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
        expect(problems).toEqual([]);
    });

    test('tokens resolve to real colours', async ({ page }) => {
        await page.goto('/');

        const background = await page.getByRole('button', { name: 'Save changes' }).evaluate((el) => getComputedStyle(el).backgroundColor);

        expect(background).not.toBe('rgba(0, 0, 0, 0)');
    });

    test('a toast appears after saving', async ({ page }) => {
        await page.goto('/');
        await page.getByRole('button', { name: 'Save changes' }).click();

        await expect(page.getByText('Your changes are stored.')).toBeVisible();
    });

    test('a confirmation resolves through its dialog', async ({ page }) => {
        await page.goto('/');
        await page.getByRole('button', { name: 'Delete', exact: true }).click();
        await expect(page.getByText('Delete invoice?')).toBeVisible();

        await page.keyboard.press('Escape');

        await expect(page.locator('#confirm-result')).toHaveText('declined');
    });

    test('a modal opens and closes on Escape', async ({ page }) => {
        await page.goto('/');
        await page.getByRole('button', { name: 'Open modal' }).click();
        await expect(page.getByRole('dialog')).toBeVisible();

        await page.keyboard.press('Escape');

        await expect(page.getByRole('dialog')).toBeHidden();
    });

    test('a menu lists its actions', async ({ page }) => {
        await page.goto('/');
        await page.getByRole('button', { name: 'Actions' }).click();

        await expect(page.getByRole('menuitem', { name: 'Duplicate' })).toBeVisible();
    });

    test('wording follows the translator the application hands over', async ({ page }) => {
        await page.goto('/?locale=de');
        await page.locator('#forms').scrollIntoViewIfNeeded();

        await page.locator('#selects').getByRole('combobox').nth(3).click();
        await page.keyboard.type('g');

        await expect(page.getByText('Lädt…')).toBeVisible();
    });

    test('an empty date field opens inside its allowed period', async ({ page }) => {
        await page.goto('/');

        const field = page.locator('.cape-form-field', { hasText: 'Archive day' });

        await field.locator('.cape-date-time-field__open').click();

        await expect(page.getByRole('gridcell', { name: '31 May 2019' })).toBeEnabled();
    });

    test('an empty range field opens inside its allowed period', async ({ page }) => {
        await page.goto('/');

        const field = page.locator('.cape-form-field', { hasText: 'Archive period' });

        await field.locator('.cape-date-range-field__open').click();

        await expect(page.getByRole('gridcell', { name: '31 May 2019' })).toBeEnabled();
    });

    test('a combobox turns red inside a form field with an error', async ({ page }) => {
        await page.goto('/');

        const select = page.locator('#region-choice .cape-combobox__trigger');
        const border = (locator) => locator.evaluate((node) => getComputedStyle(node).borderTopColor);

        await expect(page.locator('#region-choice [role="combobox"]')).toHaveAttribute('aria-invalid', 'true');
        expect(await border(select)).toBe(await border(page.locator('#states .cape-number-field')));
        expect(await border(select)).not.toBe(await border(page.locator('#forms input').first()));
    });

    test('shape rounds one component, a region and the menu opened from it', async ({ page }) => {
        await page.goto('/');

        const radius = (selector) => page.locator(selector).first().evaluate((node) => getComputedStyle(node).borderTopLeftRadius);

        expect(parseFloat(await radius('#pill-button'))).toBeGreaterThan(100);
        expect(await radius('#sharp-field')).toBe('0px');
        expect(await radius('#sharp-stepper')).toBe('0px');
        expect(await radius('#sharp-choice .cape-combobox__trigger')).toBe('0px');
        expect(await radius('#sharp-badge')).toBe('0px');
        expect(await radius('#plain-badge')).toBe('12px');
        expect(await radius('#sharp-tabs .cape-tabs__pill')).toBe('0px');
        expect(await radius('#pill-tabs .cape-tabs__pill')).toBe('12px');
        expect(await radius('#forms input')).toBe('12px');

        await page.locator('#sharp-choice [role="combobox"]').click();
        await expect(page.locator('.cape-popover')).toBeVisible();
        expect(await radius('.cape-popover')).toBe('0px');
    });

    test('a surface taller than a control stays a rounded rectangle when controls are fully round', async ({ page }) => {
        await page.goto('/');

        const corner = (shape) => page.locator('#forms textarea').first().evaluate((node, level) => {
            node.setAttribute('shape', level);

            return getComputedStyle(node).borderTopLeftRadius;
        }, shape);

        expect(await corner('pill')).toBe('12px');
        expect(await corner('compact')).toBe('6px');
        expect(await corner('sharp')).toBe('0px');
    });

    test('a select takes its height from size and nothing else from it', async ({ page }) => {
        await page.goto('/');

        const box = (selector) => page.locator(selector).evaluate((node) => ({ height: node.offsetHeight, radius: getComputedStyle(node).borderTopLeftRadius, fill: getComputedStyle(node).backgroundColor }));
        const small = await box('#small-filter .cape-combobox__trigger');
        const regular = await box('#depot .cape-combobox__trigger');

        expect(small.height).toBe(32);
        expect(regular.height).toBe(36);
        expect(small.radius).toBe(regular.radius);
        expect((await box('#small-multi .cape-multi-combobox__trigger')).height).toBe(32);
        expect((await box('#old-look .cape-combobox__trigger')).fill).toBe(regular.fill);
    });

    test('badge, switch, checkbox, radio and alert take a size', async ({ page }) => {
        await page.goto('/');

        const height = (selector) => page.locator(selector).first().evaluate((node) => node.offsetHeight);

        expect(await height('#small-badge')).toBeLessThan(await height('#plain-badge'));
        expect(await height('#small-switch')).toBe(20);
        expect(await height('#small-checkbox')).toBe(14);
        expect(await height('#large-radios .cape-radio')).toBe(22);
        expect(await height('#small-alert')).toBeLessThan(40);

        await page.locator('#small-switch input').click();

        const handle = page.locator('#small-switch .cape-switch__handle');
        const track = page.locator('#small-switch');
        const inside = async () => {
            const [a, b] = [await handle.boundingBox(), await track.boundingBox()];

            return a.x >= b.x && a.x + a.width <= b.x + b.width;
        };

        await page.waitForTimeout(300);
        expect(await inside()).toBe(true);
    });

    test('every picker turns red inside a form field with an error and names the error', async ({ page }) => {
        await page.goto('/');

        const border = (locator) => locator.evaluate((node) => getComputedStyle(node).borderTopColor);
        const red = await border(page.locator('#region-choice .cape-combobox__trigger'));
        const pickers = [
            ['.cape-multi-combobox__trigger', '.cape-multi-combobox__trigger button'],
            ['.cape-multi-select__trigger', '.cape-multi-select__trigger button'],
            ['.cape-tree-select__trigger', '.cape-tree-select__trigger button'],
            ['.cape-date-time-field', '.cape-date-time-field input'],
            ['.cape-date-range-field', '.cape-date-range-field input'],
        ];

        for (const [frame, control] of pickers) {
            const scope = page.locator('#picker-errors');

            expect(await border(scope.locator(frame).first()), frame).toBe(red);
            await expect(scope.locator(control).first(), control).toHaveAttribute('aria-invalid', 'true');
            await expect(scope.locator(control).first(), control).toHaveAttribute('aria-describedby', /.+/);
        }

        await page.locator('#picker-errors label', { hasText: 'Tags' }).click();
        await expect(page.locator('#picker-errors .cape-multi-combobox__trigger button')).toHaveAttribute('aria-expanded', 'true');
    });

    test('tree selects on one address load its list once between them', async ({ page }) => {
        let requests = 0;

        await page.route('**/tree-options.json', (route) => {
            requests += 1;

            return route.fulfill({ json: { data: [{ id: 'tools', name: 'Tools', path: 'Tools', depth: 0, selectable: true }] } });
        });
        await page.goto('/');

        await page.locator('#tree-one .cape-tree-select__trigger').click();
        await expect(page.getByText('Tools', { exact: true }).last()).toBeVisible();
        await page.keyboard.press('Escape');
        await page.locator('#tree-two .cape-tree-select__trigger').click();
        await expect(page.getByText('Tools', { exact: true }).last()).toBeVisible();

        expect(requests).toBe(1);
    });

    test('the rich text editor writes html, formats a selection and follows its model', async ({ page }) => {
        await page.goto('/');

        const text = page.locator('#editor .ProseMirror');
        const html = page.locator('#editor-html');

        await text.click();
        await page.keyboard.press('ControlOrMeta+A');
        await page.keyboard.type('Welcome aboard');
        await expect(html).toHaveText('<p>Welcome aboard</p>');

        await page.keyboard.press('ControlOrMeta+A');
        await page.locator('#editor').getByRole('button', { name: 'Bold' }).click();
        await expect(html).toHaveText('<p><strong>Welcome aboard</strong></p>');
        await expect(page.locator('#editor').getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'true');

        await page.locator('#editor').getByRole('button', { name: 'Bullet list' }).click();
        await expect(html).toContainText('<ul>');

        await page.locator('#editor-reset').click();
        await expect(text).toHaveText('Start over');
        await expect(html).toHaveText('<p>Start over</p>');

        await text.click();
        await page.keyboard.press('ControlOrMeta+A');
        await page.keyboard.press('Backspace');
        await expect(html).toHaveText('');
    });

    test('a number field with a stepper shows its focus ring', async ({ page }) => {
        await page.goto('/');

        const frame = page.locator('#states .cape-number-field');

        await frame.locator('input').focus();

        await expect.poll(() => frame.evaluate((node) => getComputedStyle(node).boxShadow)).not.toBe('none');
    });

    test('closed select and date fields dim alike', async ({ page }) => {
        await page.goto('/');

        const opacity = (selector) => page.locator(selector).evaluate((node) => getComputedStyle(node).opacity);

        expect(await opacity('#states .cape-combobox[data-disabled] .cape-combobox__trigger')).toBe(await opacity('#states .cape-date-time-field[data-disabled]'));
    });

    test('an icon written into a button label sits beside the words', async ({ page }) => {
        await page.goto('/');

        const button = page.locator('#glyph-button');
        const icon = await button.locator('svg').boundingBox();
        const frame = await button.boundingBox();

        expect(icon.width).toBeLessThanOrEqual(20);
        expect(icon.y).toBeGreaterThanOrEqual(frame.y);
        expect(icon.y + icon.height).toBeLessThanOrEqual(frame.y + frame.height);
        await expect(button).toContainText('Add depot');
    });

    test('a list in a card starts where the card header starts', async ({ page }) => {
        await page.goto('/');

        const card = page.locator('#display .cape-card').first();
        const header = await card.locator('.cape-card__header > *').first().boundingBox();
        const row = await card.locator('.cape-list-item').first().boundingBox();

        expect(row.x).toBe(header.x);
    });

    test('a combobox indents its options by depth', async ({ page }) => {
        await page.goto('/');
        await page.locator('#depot').click();

        const indents = await page.locator('.cape-combobox__menu .cape-combobox__option').evaluateAll((nodes) => nodes.slice(-5).map((node) => parseFloat(getComputedStyle(node).paddingLeft)));

        expect(indents[1]).toBeGreaterThan(indents[0]);
        expect(indents[2]).toBeGreaterThan(indents[1]);
        expect(indents[3]).toBe(indents[0]);
    });

    test('an option strip shows the hint of an option as a tooltip', async ({ page }) => {
        await page.goto('/');

        const express = page.locator('#states').getByRole('radio', { name: 'Express' });

        await express.hover();

        await expect(page.getByRole('tooltip')).toHaveText('Arrives the next working day');
        await expect(express).toHaveAttribute('aria-description', 'Arrives the next working day');
    });

    test('a closed combobox offers no way to clear it', async ({ page }) => {
        await page.goto('/');

        await expect(page.locator('#states .cape-combobox[data-disabled] button')).toHaveCount(1);
    });

    test('a date field is as wide as a text field in the same grid', async ({ page }) => {
        await page.goto('/');

        const width = async (locator) => Math.round((await locator.boundingBox()).width);

        expect(await width(page.locator('#states .cape-date-time-field'))).toBe(await width(page.locator('#states input[type=text][disabled]').last()));
        expect(await width(page.locator('#selects .cape-date-range-field').first())).toBe(await width(page.locator('#selects .cape-combobox').first()));
    });

    test('an inline edit opens a field wide enough to type in', async ({ page }) => {
        await page.goto('/');
        await page.locator('#display').getByRole('button', { name: 'Edit price' }).click();

        const field = await page.locator('#display .cape-inline-edit__input').boundingBox();

        expect(field.width).toBeGreaterThanOrEqual(128);
    });

    test('a day range reads the same on the server and in the browser', async ({ page }) => {
        const file = join(source, 'core/format/dateTime.js');
        const { formatDayRange } = await import(file);
        const spans = [['2027-02-15', '2027-02-19'], ['2027-02-15', '2027-03-02'], ['2027-12-30', '2028-01-02']];
        const locales = ['en-GB', 'en-US', 'de-DE', 'fr-FR'];
        const onServer = locales.flatMap((locale) => spans.map(([from, to]) => formatDayRange(new Date(from), new Date(to), locale)));

        await page.goto('/');

        const inBrowser = await page.evaluate(async ([path, localeList, spanList]) => {
            const module = await import(/* @vite-ignore */ `/@fs${path}`);

            return localeList.flatMap((locale) => spanList.map(([from, to]) => module.formatDayRange(new Date(from), new Date(to), locale)));
        }, [file, locales, spans]);

        expect(inBrowser).toEqual(onServer);
        expect(onServer[0]).toBe('15 – 19 Feb 2027');
    });

    test('a combobox shows the chosen entry the way the list showed it', async ({ page }) => {
        await page.goto('/');
        await page.locator('#carrier').click();
        await page.getByRole('option', { name: 'Gull Express' }).click();

        const dot = page.locator('#carrier .cape-combobox__trigger .carrier-dot');

        await expect(dot).toHaveClass(/bg-amber-500/);
    });

    test('the sign-in block moves to its second step', async ({ page }) => {
        await page.goto('/');
        const block = page.locator('#blocks');

        await block.getByLabel('Email address').fill('coral@example.com');
        await block.getByLabel('Password', { exact: true }).fill('secret-password');
        await block.getByRole('button', { name: 'Sign in' }).click();

        await expect(block.getByRole('heading', { name: 'Two-factor authentication' })).toBeVisible();
    });
});

test('tinted tabs keep the line and fill the active tab only', async ({ page }) => {
    await page.goto('/');

    const strip = page.locator('#tinted-tabs');
    const look = (state) => strip.locator(`[data-state="${state}"]`).first().evaluate((node) => {
        const style = getComputedStyle(node);

        return { fill: style.backgroundColor, line: style.borderBottomColor, corner: style.borderTopLeftRadius };
    });

    const active = await look('active');
    const inactive = await look('inactive');

    expect(active.fill).not.toBe('rgba(0, 0, 0, 0)');
    expect(inactive.fill).toBe('rgba(0, 0, 0, 0)');
    expect(parseFloat(active.corner)).toBeGreaterThan(0);
    expect(active.line).not.toBe(inactive.line);
});

test('faded tabs keep the line and fade a fill up the active tab only', async ({ page }) => {
    await page.goto('/');

    const strip = page.locator('#faded-tabs');
    const look = (state) => strip.locator(`[data-state="${state}"]`).first().evaluate((node) => {
        const style = getComputedStyle(node);

        return { fill: style.backgroundImage, line: style.borderBottomColor };
    });

    const active = await look('active');
    const inactive = await look('inactive');

    expect(active.fill).toContain('linear-gradient(to top');
    expect(inactive.fill).toBe('none');
    expect(active.line).not.toBe(inactive.line);
});

test('a tinted tab under the pointer takes a neutral fill', async ({ page }) => {
    await page.goto('/');

    const tab = page.locator('#tinted-tabs [data-state="inactive"]').first();
    const fill = () => tab.evaluate((node) => getComputedStyle(node).backgroundColor);

    expect(await fill()).toBe('rgba(0, 0, 0, 0)');

    await tab.hover();
    await expect.poll(fill).not.toBe('rgba(0, 0, 0, 0)');
});

test('tabs grow with their size and keep today\'s look at the default', async ({ page }) => {
    await page.goto('/');

    const height = (id) => page.locator(`${id} .cape-tabs__tab`).first().evaluate((node) => node.getBoundingClientRect().height);
    const font = (id) => page.locator(`${id} .cape-tabs__tab`).first().evaluate((node) => getComputedStyle(node).fontSize);

    const small = await height('#small-tabs');
    const medium = await height('#tinted-tabs');
    const large = await height('#large-tabs');

    expect(small).toBeLessThan(medium);
    expect(medium).toBeLessThan(large);
    expect(await font('#tinted-tabs')).toBe('14px');
    await expect(page.locator('#tinted-tabs')).toHaveAttribute('data-size', 'md');
});

test('a faded tab under the pointer takes a neutral fade', async ({ page }) => {
    await page.goto('/');

    const tab = page.locator('#faded-tabs [data-state="inactive"]').first();
    const fill = () => tab.evaluate((node) => getComputedStyle(node).backgroundImage);

    expect(await fill()).toBe('none');

    await tab.hover();
    await expect.poll(fill).toContain('linear-gradient(to top');
    expect(await tab.evaluate((node) => getComputedStyle(node).backgroundOrigin)).toBe('border-box');
});

test('a field fills its place unless the caller gives it a width', async ({ page }) => {
    await page.goto('/');

    const width = (locator) => locator.evaluate((node) => Math.round(node.getBoundingClientRect().width));
    const placeWidth = (locator) =>
        locator.evaluate((node) => {
            let place = node.parentElement;

            while (getComputedStyle(place).display === 'contents') {
                place = place.parentElement;
            }

            return Math.round(place.getBoundingClientRect().width);
        });
    const narrow = page.locator('#narrow-field');

    expect(await width(narrow)).toBe(256);
    expect(await placeWidth(narrow)).toBeGreaterThan(256);

    const plain = page.locator('#forms input.cape-text-field, input.cape-text-field').first();

    expect(await width(plain)).toBe(await placeWidth(plain));
});

test('an application replaces built-in glyphs by name, everywhere below', async ({ page }) => {
    await page.goto('/');

    const scope = page.locator('#icon-override');

    await expect(scope.locator('svg[data-icon="cape:solid:x-mark"] [data-own="x-mark"]')).toHaveCount(1);
    await expect(scope.locator('.cape-number-field [data-own="plus"], [data-own="plus"]')).toHaveCount(1);
    await expect(scope.locator('svg[data-icon="cape:solid:minus"] [data-own]')).toHaveCount(0);
    expect(await scope.locator('svg[data-icon="cape:solid:minus"]').first().evaluate((node) => node.innerHTML.length)).toBeGreaterThan(10);

    const outside = page.locator('svg[data-icon="cape:solid:x-mark"]').filter({ hasNot: page.locator('[data-own]') });

    expect(await outside.count()).toBeGreaterThan(0);
});

test('an icon name nobody knows is named once in the console during development', async ({ page }) => {
    const warnings = [];

    page.on('console', (message) => message.type() === 'warning' && message.text().includes('<Icon name=') && warnings.push(message.text()));
    await page.goto('/?unknown-icons');
    await expect(page.locator('#icon-override')).toBeVisible();

    expect(warnings.filter((text) => text.includes('cape:solid:no-such-glyph') && text.includes('BUILTIN_ICONS'))).toHaveLength(1);
    expect(warnings.filter((text) => text.includes('"no-such-icon"') && text.includes('provideIcons()'))).toHaveLength(1);
    expect(warnings).toHaveLength(2);
});

test('icon tabs are as wide as they are tall and keep their label for the tooltip', async ({ page }) => {
    await page.goto('/');

    const tab = page.locator('#icon-tabs .cape-tabs__tab').first();
    const box = await tab.boundingBox();

    expect(Math.abs(box.width - (box.height - 2))).toBeLessThanOrEqual(1);
    await expect(tab).toHaveAttribute('aria-label', /.+/);
    expect((await tab.innerText()).trim()).toBe('');
    await expect(tab.locator('svg.cape-icon')).toHaveCount(1);
});

test('pill tabs that show only icons are round icon buttons that underline and tint the chosen one', async ({ page }) => {
    await page.goto('/');

    const strip = page.locator('#button-tabs');
    const second = strip.locator('.cape-tabs__tab').nth(1);

    await expect(strip.locator('.cape-icon-button')).toHaveCount(3);
    await expect(second).toHaveAttribute('data-state', 'inactive');
    await second.locator('.cape-icon-button').click();
    await expect(second).toHaveAttribute('data-state', 'active');
    await expect(second.locator('.cape-icon-button')).toHaveAttribute('data-variant', 'active');
    await expect(second.locator('.cape-icon-button')).toHaveAttribute('aria-selected', 'true');
    expect(await second.locator('.cape-icon-button').evaluate((node) => getComputedStyle(node).borderRadius)).not.toBe('0px');
    await expect.poll(() => second.evaluate((node) => getComputedStyle(node).borderBottomColor)).not.toBe('rgba(0, 0, 0, 0)');
    await expect(strip.locator('.cape-tabs__tab').first()).toHaveAttribute('data-state', 'inactive');
});

test('the count of an icon tab is a badge on the icon and adds no width', async ({ page }) => {
    await page.goto('/');

    for (const id of ['#icon-count-tabs', '#button-count-tabs']) {
        const tabs = page.locator(`${id} .cape-tabs__tab`);
        const plain = await tabs.nth(0).boundingBox();
        const counted = await tabs.nth(1).boundingBox();
        const badge = await tabs.nth(1).locator('.cape-tabs__count').boundingBox();

        expect(Math.round(counted.width)).toBe(Math.round(plain.width));
        expect(badge.x + badge.width).toBeLessThanOrEqual(counted.x + counted.width + 5);
        expect(badge.y).toBeLessThan(counted.y + counted.height / 2);
        await expect(tabs.nth(1).locator('.cape-tabs__count')).toHaveText('7');
    }
});

test('pill tabs with a label are buttons on the line with the control radius, the chosen one tinted', async ({ page }) => {
    await page.goto('/');

    const strip = page.locator('#pill-tabs');
    const third = strip.locator('.cape-tabs__tab').nth(2);
    const pill = third.locator('.cape-tabs__pill');
    const look = () => pill.evaluate((node) => {
        const style = getComputedStyle(node);

        return { fill: style.backgroundColor, radius: parseFloat(style.borderRadius), height: node.getBoundingClientRect().height };
    });

    await expect(strip.locator('.cape-tabs__pill')).toHaveCount(3);
    await expect(pill).toHaveText('Settings');
    expect((await look()).radius).toBe(12);

    await pill.click();
    await expect(third).toHaveAttribute('data-state', 'active');
    await expect(pill).toHaveAttribute('aria-selected', 'true');
    await page.mouse.move(0, 0);
    await expect.poll(async () => (await look()).fill).not.toBe('rgba(0, 0, 0, 0)');
    await expect.poll(() => third.evaluate((node) => getComputedStyle(node).borderBottomColor)).not.toBe('rgba(0, 0, 0, 0)');
    expect(Math.round((await third.boundingBox()).width)).toBe(Math.round((await pill.boundingBox()).width));
});

test.describe('tabs by keyboard', () => {
    for (const id of ['#tinted-tabs', '#pill-tabs', '#button-tabs']) {
        test(`${id} take one stop of the Tab key and move with the arrows`, async ({ page }) => {
            await page.goto('/');

            const tabs = page.locator(`${id} [role="tab"]`);
            const stops = () => tabs.evaluateAll((nodes) => nodes.map((node) => node.tabIndex));
            const chosen = () => tabs.evaluateAll((nodes) => nodes.findIndex((node) => node.getAttribute('aria-selected') === 'true'));

            await tabs.nth(0).click();
            expect(await stops()).toEqual([0, -1, -1]);

            await page.keyboard.press('ArrowRight');
            expect(await chosen()).toBe(1);
            await expect(tabs.nth(1)).toBeFocused();
            expect(await stops()).toEqual([-1, 0, -1]);

            await page.keyboard.press('End');
            expect(await chosen()).toBe(2);
            await page.keyboard.press('ArrowRight');
            expect(await chosen()).toBe(0);
            await page.keyboard.press('ArrowLeft');
            expect(await chosen()).toBe(2);
            await page.keyboard.press('Home');
            expect(await chosen()).toBe(0);
            await expect(tabs.nth(0)).toBeFocused();
        });
    }

    test('the arrows skip a disabled tab', async ({ page }) => {
        await page.goto('/');

        const tabs = page.locator('#disabled-tabs [role="tab"]');

        await tabs.nth(0).click();
        await page.keyboard.press('ArrowRight');
        await expect(tabs.nth(2)).toBeFocused();
        await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
        await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'false');
    });
});

test('an option strip for one answer takes one stop of the Tab key and moves with the arrows', async ({ page }) => {
    await page.goto('/');

    const strip = page.getByRole('radiogroup', { name: 'Density' });
    const options = strip.getByRole('radio');
    const stops = () => options.evaluateAll((nodes) => nodes.map((node) => node.tabIndex));
    const chosen = () => options.evaluateAll((nodes) => nodes.findIndex((node) => node.getAttribute('aria-checked') === 'true'));
    const count = await options.count();

    await options.nth(0).click();
    expect((await stops()).filter((value) => value === 0)).toHaveLength(1);
    expect((await stops())[0]).toBe(0);

    await page.keyboard.press('ArrowRight');
    expect(await chosen()).toBe(1);
    await expect(options.nth(1)).toBeFocused();
    expect((await stops())[1]).toBe(0);

    await page.keyboard.press('End');
    expect(await chosen()).toBe(count - 1);
    await page.keyboard.press('ArrowDown');
    expect(await chosen()).toBe(0);
    await page.keyboard.press('ArrowUp');
    expect(await chosen()).toBe(count - 1);
    await page.keyboard.press('Home');
    expect(await chosen()).toBe(0);
});

test('a pagination on its own turns the page without moving the reader', async ({ page }) => {
    await page.goto('/');

    const bar = page.locator('#bare-pagination');

    await bar.scrollIntoViewIfNeeded();

    const before = await page.evaluate(() => window.scrollY);

    expect(before).toBeGreaterThan(0);
    await bar.getByRole('button', { name: '3', exact: true }).click();
    await expect(bar).toContainText('21 – 30');
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
});

test('a pagination lays itself out by its own width, not by that of the window', async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.goto('/');

    const bar = page.locator('#bare-pagination .cape-pagination');

    for (const [width, rows] of [[1000, 1], [700, 2], [420, 2], [320, 2]]) {
        await page.evaluate((room) => {
            document.querySelector('#bare-pagination').style.width = `${room}px`;
        }, width);

        const parts = await bar.locator('> div > div').evaluateAll((nodes) => nodes.map((node) => {
            const { left, right, top, bottom } = node.getBoundingClientRect();

            return { left, right, top, bottom };
        }));
        const meets = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;

        expect(parts).toHaveLength(3);
        expect(parts.some((a, at) => parts.slice(at + 1).some((b) => meets(a, b))), `parts meet at ${width}`).toBe(false);
        expect(await bar.evaluate((node) => node.scrollWidth > node.clientWidth), `spills at ${width}`).toBe(false);
        expect(parts[1].top > parts[0].bottom ? 2 : 1, `rows at ${width}`).toBe(rows);
    }
});

test('components without wording from the application still name and mark themselves', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('#fallbacks');

    await expect(section.locator('#mark-ok svg path').first()).toBeAttached();
    await expect(section.locator('#mark-warning svg path').first()).toBeAttached();
    await expect(section.locator('#mark-edit svg path').first()).toBeAttached();
    await expect(section.locator('#stock-level')).toContainText('Sold out');
    await expect(section.locator('#tree-bare')).toContainText('Select…');

    await section.locator('#tree-bare .cape-tree-select__trigger').click();
    await expect(page.getByPlaceholder('Search…')).toBeVisible();
    await expect(page.getByText('Could not load')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
});

test('a cut tree says so, a failed inline write shows on the value, the table search has three heights', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('#long-tree');

    await expect(section.locator('#failed-write')).toContainText('Could not save');

    const heights = await section.locator('.cape-search-input input').evaluateAll((inputs) => inputs.map((input) => input.offsetHeight));

    expect(heights).toEqual([32, 36, 40]);

    await section.locator('#tree-long .cape-tree-select__trigger').click();
    await expect(page.locator('.cape-tree-select__footer')).toHaveText('Showing 200 of 340. Search to narrow.');
    await page.getByPlaceholder('Search…').fill('Shelf 33');
    await expect(page.locator('.cape-tree-select__footer')).toHaveCount(0);
});

test('in the dark a field turns darker while it has the focus, on a card and in a popover', async ({ page }) => {
    await page.goto('/?dark=1');
    await page.locator('#surface-toggle').click();

    for (const root of ['#fields-on-card', '#fields-in-popover']) {
        const field = page.locator(`${root} input`).first();
        const fill = () => field.evaluate((element) => getComputedStyle(element).backgroundColor);
        const resting = await fill();

        await field.focus();
        await expect.poll(fill).not.toBe(resting);
    }
});

test('the glyphs beside the value of a field share one tone', async ({ page }) => {
    await page.goto('/?dark=1');

    const tones = await page.locator('#fields-on-card').evaluate((element) => [...element.querySelectorAll('svg')].filter((glyph) => !glyph.closest('[data-quiet-row]')).map((glyph) => {
        const style = getComputedStyle(glyph);

        return `${style.color} ${style.opacity}`;
    }));

    expect(tones.length).toBeGreaterThan(1);
    expect(new Set(tones).size).toBe(1);
});

test('a tree select is searched, stepped through and picked from with the keyboard', async ({ page }) => {
    await page.goto('/');
    const tree = page.locator('#tree-long');

    await tree.locator('.cape-tree-select__trigger').click();
    await page.keyboard.type('Shelf 33');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');

    await expect(tree).toHaveAttribute('data-state', 'closed');
    await expect(tree).toContainText('Shelf 133');

    await tree.locator('.cape-tree-select__trigger').click();
    await page.keyboard.press('Escape');
    await expect(tree).toHaveAttribute('data-state', 'closed');
});

test('a tree that failed to load offers a library button to try again', async ({ page }) => {
    await page.goto('/');
    await page.locator('#tree-bare .cape-tree-select__trigger').click();

    await expect(page.getByRole('button', { name: 'Retry' })).toHaveClass(/cape-button/);
});

test('in the dark every field stands out from a popover as it does from a card', async ({ page }) => {
    await page.goto('/?dark=1');
    await page.locator('#surface-toggle').click();
    await page.locator('#surface-toggle').focus();

    const fills = (root) => page.locator(root).evaluate((element) => [...element.querySelectorAll('input:not([type=hidden]), textarea, .cape-combobox__trigger')]
        .map((field) => {
            let node = field;

            while (getComputedStyle(node).backgroundColor === 'rgba(0, 0, 0, 0)') {
                node = node.parentElement;
            }

            return getComputedStyle(node).backgroundColor;
        }));

    const onCard = await fills('#fields-on-card');
    const inPopover = await fills('#fields-in-popover');
    const surface = await page.locator('#fields-in-popover').evaluate((element) => getComputedStyle(element.closest('[class*="shadow"]')).backgroundColor);

    expect(new Set(onCard).size).toBe(1);
    expect(new Set(inPopover).size).toBe(1);
    expect(onCard[0]).toBe(surface);
    expect(inPopover[0]).not.toBe(surface);
});

test('in the dark a grey button, icon button and badge stand out from a popover as they do from a card', async ({ page }) => {
    await page.goto('/?dark=1');
    await page.locator('#surface-toggle').click();

    const fill = (locator) => locator.evaluate((element) => getComputedStyle(element).backgroundColor);
    const card = page.locator('#fields-on-card');
    const popover = page.locator('#fields-in-popover');
    const surface = await popover.evaluate((element) => getComputedStyle(element.closest('[class*="shadow"]')).backgroundColor);

    for (const quiet of [(root) => root.getByRole('button', { name: 'Cancel' }), (root) => root.getByRole('button', { name: 'More' }), (root) => root.getByText('Draft')]) {
        expect(await fill(quiet(card))).toBe(surface);
        expect(await fill(quiet(popover))).not.toBe(surface);
    }
});

for (const scheme of ['', '?dark=1']) {
    test(`the grey text of an empty field has one tone in typed fields and selects ${scheme}`, async ({ page }) => {
        await page.goto(`/${scheme}`);

        const card = page.locator('#fields-on-card');
        const typed = await card.locator('input[placeholder="Text"]').evaluate((element) => getComputedStyle(element, '::placeholder').color);
        const area = await card.locator('textarea').evaluate((element) => getComputedStyle(element, '::placeholder').color);
        const select = await card.getByText('Region', { exact: true }).evaluate((element) => getComputedStyle(element).color);

        expect(area).toBe(typed);
        expect(select).toBe(typed);
    });
}

test('the search box of a select is a text field that stays out of the form field around the select', async ({ page }) => {
    await page.goto('/');
    await page.locator('#region-choice').click();

    const search = page.getByPlaceholder('Search…');

    await expect(search).toBeFocused();
    await expect(search).toHaveClass(/cape-text-field/);
    await expect(search).not.toHaveAttribute('aria-invalid');
    expect(await page.evaluate(() => new Set([...document.querySelectorAll('[id]')].map((element) => element.id)).size === document.querySelectorAll('[id]').length)).toBe(true);
});
