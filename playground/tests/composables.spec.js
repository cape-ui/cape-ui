import { expect, test } from '@playwright/test';

const BOATS = `async () => ({ data: { rows: [], meta: { total: 0, page: 1 } } })`;

test.describe('table helpers outside a component', () => {
    let warnings;

    test.beforeEach(async ({ page }) => {
        warnings = [];
        page.on('pageerror', (error) => warnings.push(error.message));
        page.on('console', (message) => ['warning', 'error'].includes(message.type()) && warnings.push(message.text()));
    });

    test('a table made in a scope lets go of the address once the scope ends', async ({ page }) => {
        await page.goto('/composables.html');
        await page.waitForFunction(() => window.Composables);

        const listening = await page.evaluate(async (boats) => {
            const { vue, useDataTable } = window.Composables;
            const get = new Function(`return ${boats}`)();
            let count = 0;
            const add = window.addEventListener;
            const remove = window.removeEventListener;

            window.addEventListener = function (type, ...rest) {
                count += type === 'popstate' ? 1 : 0;

                return add.call(this, type, ...rest);
            };
            window.removeEventListener = function (type, ...rest) {
                count -= type === 'popstate' ? 1 : 0;

                return remove.call(this, type, ...rest);
            };

            const scope = vue.effectScope();

            scope.run(() => useDataTable('/boats', { defaults: { q: '' }, http: { get } }));

            const during = count;

            scope.stop();

            return [during, count];
        }, BOATS);

        expect(listening).toEqual([1, 0]);
        expect(warnings).toEqual([]);
    });

    test('the narrow mode outside a component applies at once', async ({ page }) => {
        await page.setViewportSize({ width: 600, height: 800 });
        await page.goto('/composables.html');
        await page.waitForFunction(() => window.Composables);

        const mode = await page.evaluate(() => {
            const { vue, useAutoMobileMode } = window.Composables;
            const state = vue.reactive({ mode: 'table' });

            sessionStorage.clear();
            useAutoMobileMode({ state, key: 'moorings' });

            return state.mode;
        });

        expect(mode).toBe('list');
        expect(warnings).toEqual([]);
    });

    test('columns chosen by link take over markup from the server without a mismatch', async ({ page }) => {
        await page.goto('/composables.html?cols=berth');
        await page.waitForFunction(() => window.Composables);

        await page.evaluate(async (boats) => {
            const { vue, useColumnPicker, useDataTable } = window.Composables;
            const get = new Function(`return ${boats}`)();
            const place = document.getElementById('place');

            place.innerHTML = '<p id="shown">name,berth</p>';
            vue.createSSRApp({
                setup() {
                    const columns = useColumnPicker([{ key: 'name', default: true }, { key: 'berth', default: true }]);
                    const table = useDataTable('/boats', { defaults: { q: '', cols: columns.keys.value.join(',') }, clientOnly: ['cols'], http: { get } });

                    columns.connect(table);

                    return () => vue.h('p', { id: 'shown' }, columns.keys.value.join(','));
                },
            }).mount(place);
        }, BOATS);

        await expect(page.locator('#shown')).toHaveText('berth');
        expect(warnings.filter((warning) => /hydration/i.test(warning))).toEqual([]);
    });

    test('a named table reads only its own mode and columns from the address', async ({ page }) => {
        await page.setViewportSize({ width: 600, height: 800 });
        await page.goto('/composables.html?mode=table&cols=name&moorings.cols=berth');
        await page.waitForFunction(() => window.Composables);

        const read = await page.evaluate(() => {
            const { vue, useAutoMobileMode, useColumnPicker } = window.Composables;
            const columns = [{ key: 'name', default: true }, { key: 'berth', default: true }];
            const named = vue.reactive({ mode: 'table' });
            const bare = vue.reactive({ mode: 'table' });

            sessionStorage.clear();
            useAutoMobileMode({ state: named, key: 'moorings', url: 'moorings' });
            useAutoMobileMode({ state: bare, key: 'harbours' });

            return [named.mode, bare.mode, useColumnPicker(columns, { url: 'moorings' }).startValue, useColumnPicker(columns).startValue];
        });

        expect(read).toEqual(['list', 'table', 'berth', 'name']);
        expect(warnings).toEqual([]);
    });
});
