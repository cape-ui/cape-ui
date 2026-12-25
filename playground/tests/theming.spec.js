import { expect, test } from '@playwright/test';

const ICON = 'cape:outline:information-circle';
const GLYPH = [['Icon', { name: ICON }]];

const each = (names, build) => names.map(build);
const draw = (page, pieces, options = {}) => page.evaluate(([list, settings]) => window.theming.draw(list, settings), [pieces, options]);
const style = (locator, property) => locator.evaluate((node, name) => getComputedStyle(node).getPropertyValue(name), property);
const height = (locator) => locator.evaluate((node) => node.offsetHeight);

const BUTTON_VARIANTS = ['cta', 'primary', 'secondary', 'outlined', 'ghost', 'danger'];
const STATUS = ['neutral', 'info', 'success', 'warning', 'danger'];
const SELECTS = ['Combobox', 'MultiCombobox', 'MultiSelect'];
const BOATS = { 1: 'Dinghy', 2: 'Keelboat' };

const NAVIGATION = [{ label: 'Port', icon: ICON, items: [{ label: 'Berths', href: '/a' }, { label: 'Boats', href: '/b', description: 'Moored', badge: '3' }] }];

const tabItems = (icon) => [
    { key: 'a', label: 'Berths', count: 3, icon },
    { key: 'b', label: 'Boats', count: 4, icon },
    { key: 'c', label: 'Fees', disabled: true, icon },
];

/** What has to be on screen for every class table of the theme to be in use, with the gesture a state needs. */
const SCENES = {
    button: {
        pieces: [
            ...each(['xs', 'sm', 'md', 'lg'], (size) => ['Button', { size, label: 'Save' }, { icon: GLYPH }]),
            ...each(['xs', 'sm', 'md', 'lg'], (size) => ['Button', { size, label: 'Save' }, { icon: GLYPH, menu: 'Menu' }]),
            ...each(BUTTON_VARIANTS, (variant) => ['Button', { variant, label: 'Save' }]),
            ...each(BUTTON_VARIANTS, (variant) => ['Button', { variant, label: 'Save' }, { menu: 'Menu' }]),
        ],
    },
    iconButton: {
        pieces: [
            ...each(['xs', 'sm', 'md', 'lg', 'xl'], (size) => ['IconButton', { size, label: 'Open' }, GLYPH]),
            ...each(['quiet', 'secondary', 'primary', 'outlined', 'danger', 'active', 'plain'], (variant) => ['IconButton', { variant, label: 'Open' }, GLYPH]),
        ],
    },
    field: {
        pieces: [
            ...each(['sm', 'md', 'lg'], (size) => ['TextField', { size }]),
            ...each(['sm', 'md', 'lg'], (size) => ['TextArea', { size }]),
            ['TextField', { invalid: true }],
            ['DateTimeField', {}],
            ['DateTimeField', { invalid: true }],
        ],
    },
    select: {
        pieces: ['field', 'filter'].flatMap((variant) => [
            ['Combobox', { variant, options: BOATS, modelValue: 0, clearable: true }],
            ['Combobox', { variant, options: BOATS, modelValue: 1, clearable: true }],
            ['DateRangeField', { variant, modelValue: { from: '2026-05-01', to: '2026-05-04' } }],
        ]),
    },
    popover: {
        pieces: [['Combobox', { options: BOATS }]],
        act: (page) => page.locator('.cape-combobox__trigger').click(),
    },
    badge: {
        pieces: [
            ...each(['sm', 'md', 'lg'], (size) => ['Badge', { size, icon: ICON }, 'Paid']),
            ...each(['primary', 'filled', ...STATUS], (variant) => ['Badge', { variant }, 'Paid']),
            ['Badge', { color: '#0ea5e9' }, 'Dinghy'],
        ],
    },
    choice: {
        pieces: [
            ['Checkbox', { modelValue: true }],
            ['Checkbox', {}],
            ...each(['sm', 'md', 'lg'], (size) => ['Radio', { size, value: 1, modelValue: 1 }]),
        ],
    },
    'choice as a ring': {
        pieces: each(['sm', 'md', 'lg'], (size) => ['Radio', { size, value: 1, modelValue: 1 }]),
        theme: { choice: { radio: 'ring' } },
    },
    fileField: { pieces: [['FileField', {}]] },
    'fileField under a file': {
        pieces: [['FileField', {}]],
        act: (page) => page.locator('.cape-file-field__zone').evaluate((node) => {
            node.dispatchEvent(new DragEvent('dragenter', { bubbles: true, dataTransfer: new DataTransfer() }));
            node.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: new DataTransfer() }));
        }),
    },
    skeleton: { pieces: [['Skeleton', {}]] },
    alert: {
        pieces: [
            ...each(STATUS, (variant) => ['Alert', { variant, icon: ICON, title: 'Storm', description: 'Stay in port.', closeLabel: 'Close' }]),
            ['Alert', { size: 'sm', title: 'Storm' }],
            ['Alert', { color: '#0ea5e9', icon: ICON, title: 'Storm', description: 'Stay in port.', closeLabel: 'Close' }],
        ],
    },
    formField: {
        pieces: each(['caption', 'label'], (variant) => ['FormField', { variant, label: 'Name', hint: 'optional', description: 'As on the papers.', error: 'Missing.' }, [['TextField', {}]]]),
    },
    tooltip: {
        pieces: [['IconButton', { label: 'Open' }, GLYPH]],
        act: (page) => page.locator('.cape-icon-button').hover(),
    },
    ...Object.fromEntries(['sm', 'md', 'lg', 'xl', 'full'].map((size) => [`modal ${size}`, {
        pieces: [['Modal', { open: true, size, title: 'Book a berth' }, { default: 'Text', footer: 'Actions' }]],
    }])),
    chatPrompt: { pieces: [['ChatPrompt', {}]] },
    sheet: { pieces: [['Sheet', { open: true, title: 'Filters' }, 'Text']] },
    toast: {
        pieces: [],
        toasts: [...each(STATUS, (variant) => ({ variant, title: variant, duration: 0 })), { color: '#0ea5e9', title: 'own', duration: 0 }],
    },
    optionStrip: {
        pieces: ['segmented', 'pills'].flatMap((variant) => ['sm', 'md'].flatMap((size) => [
            ['OptionStrip', { variant, size, modelValue: 'a', options: [{ value: 'a', label: 'List', icon: ICON, count: 4 }, { value: 'b', label: 'Cards', icon: ICON, count: 2 }] }],
            ['OptionStrip', { variant, size, modelValue: 'a', options: [{ value: 'a', label: 'List', icon: ICON, hideLabel: true }, { value: 'b', label: 'Cards', icon: ICON, hideLabel: true }] }],
        ])),
    },
    switch: {
        pieces: ['sm', 'md'].flatMap((size) => [
            ...each(['primary', 'success', 'danger'], (variant) => ['Switch', { size, variant, modelValue: true }]),
            ['Switch', { size, modelValue: false }],
            ['Switch', { size, color: '#0ea5e9', modelValue: true }],
        ]),
    },
    tabs: {
        pieces: ['underline', 'tinted', 'pill', 'faded'].flatMap((variant) => ['sm', 'md', 'lg'].flatMap((size) => [
            ['Tabs', { variant, size, modelValue: 'a', items: tabItems(ICON) }],
            ['Tabs', { variant, size, modelValue: 'a', items: tabItems(ICON), iconOnly: true }],
        ])),
    },
    fieldGroup: {
        pieces: [
            ['FieldGroup', { label: 'Berth' }],
            ['FieldGroup', { label: 'Berth', muted: true }],
            ...each(['neutral', 'success', 'warning', 'danger'], (variant) => ['FieldGroup', { variant, label: 'Berth' }]),
            ['FieldGroup', { color: '#0ea5e9', label: 'Berth' }],
        ],
    },
    listItem: { pieces: each(['muted', 'danger'], (descriptionVariant) => ['ListItem', { label: 'Berth', description: 'Due', descriptionVariant }]) },
    menuItem: {
        pieces: [['Menu', { open: true }, { trigger: 'Menu', default: [['MenuItem', {}, 'Edit'], ['MenuItem', { variant: 'danger' }, 'Delete']] }]],
    },
    editButton: { pieces: each(['sm', 'md'], (size) => ['EditButton', { size, label: 'Edit' }]) },
    progress: {
        pieces: [
            ...each(['neutral', 'primary', 'success', 'warning', 'danger'], (variant) => ['Progress', { variant, value: 40 }]),
            ...each(['xs', 'sm', 'md'], (size) => ['Progress', { size, value: 40 }]),
            ['Progress', { color: '#0ea5e9', value: 40 }],
        ],
    },
    avatar: { pieces: each(['2xs', 'xs', 'sm', 'md', 'lg'], (size) => ['Avatar', { size, name: 'Mara Voss' }]) },
    navTree: {
        pieces: [
            ...each(['sm', 'md', 'lg'], (size) => ['NavTree', { size, current: '/a', groups: NAVIGATION }]),
            ...each(['dots', 'line', 'branches', 'rings', 'bullets'], (listStyle) => ['NavTree', { listStyle, current: '/b', groups: NAVIGATION }]),
            ...each(['none', 'soft', 'solid'], (highlight) => ['NavTree', { highlight, highlightColor: 'neutral', textColor: 'neutral', current: '/a', groups: NAVIGATION }]),
            ...each(['none', 'filled', 'bordered'], (groupSurface) => ['NavTree', { groupSurface, headings: 'muted', current: '/a', groups: NAVIGATION }]),
            ['NavTree', { highlightColor: '#0ea5e9', textColor: '#0ea5e9', current: '/a', groups: NAVIGATION }],
        ],
    },
};

test.beforeEach(async ({ page }) => {
    await page.goto('/theming.html');
    await page.waitForFunction(() => window.theming);
});

test.describe('class tables', () => {
    test('every entry of the theme reaches a component', async ({ page }) => {
        const reached = new Set();

        for (const { pieces, act, theme = {}, toasts = [] } of Object.values(SCENES)) {
            await draw(page, pieces, { marked: true, theme, toasts });
            await act?.(page);
            await page.waitForTimeout(150);
            (await page.evaluate(() => window.theming.reached())).forEach((entry) => reached.add(entry));
            await page.mouse.move(0, 0);
        }

        const entries = await page.evaluate(() => window.theming.entries());

        expect(entries.length).toBeGreaterThan(300);
        expect(entries.filter((entry) => !reached.has(entry))).toEqual([]);
    });

    test('a variant of your own works on a button, and on one with a menu', async ({ page }) => {
        const theme = { button: { variants: { brand: 'bg-fuchsia-600 text-white font-medium hover:bg-fuchsia-500 focus-visible:ring-fuchsia-500' } } };

        await draw(page, [['Button', { variant: 'brand', label: 'Book' }], ['Button', { variant: 'brand', label: 'Book' }, { menu: 'Menu' }]], { theme });

        const plain = await style(page.locator('button.cape-button'), 'background-color');

        expect(plain).not.toBe('rgba(0, 0, 0, 0)');
        expect(await style(page.locator('.cape-button__action'), 'background-color')).toBe(plain);
        expect(await style(page.locator('.cape-button__menu'), 'background-color')).toBe(plain);
    });

    test('a built-in variant replaced in the theme changes the button with a menu as well', async ({ page }) => {
        await draw(page, [['Button', { variant: 'cta', label: 'Book' }, { menu: 'Menu' }]], { theme: { button: { variants: { cta: 'bg-fuchsia-100 text-fuchsia-900' } } } });

        await expect(page.locator('.cape-button__action')).toHaveClass(/bg-fuchsia-100/);
        await expect(page.locator('.cape-button__action')).not.toHaveClass(/bg-cape-primary-600/);
    });

    for (const select of SELECTS) {
        test(`a trigger look of your own works on ${select}`, async ({ page }) => {
            const toolbar = { base: 'flex items-center rounded-cape-control px-2', on: 'bg-cape-primary-500/10 text-cape-primary-800', off: 'text-cape-neutral-600 hover:bg-cape-neutral-100', clear: 'hover:bg-cape-primary-200/60' };

            await draw(page, [[select, { variant: 'toolbar', options: BOATS, modelValue: select === 'Combobox' ? 1 : [1] }]], { theme: { select: { variants: { toolbar } } } });

            await expect(page.locator('[class*="__trigger"]').first()).toHaveClass(/bg-cape-primary-500\/10/);
        });
    }
});

test.describe('defaults', () => {
    const sized = [
        ['button', 'Button', { label: 'Save' }, '.cape-button', 'sm', 'lg'],
        ['iconButton', 'IconButton', { label: 'Open' }, '.cape-icon-button', 'sm', 'lg'],
        ['field', 'TextField', {}, 'input', 'sm', 'lg'],
        ['field', 'NumberField', { prefix: '€' }, '.cape-number-field', 'sm', 'lg'],
        ['field', 'SelectField', { options: [] }, 'select', 'sm', 'lg'],
        ['field', 'Combobox', { options: BOATS }, '.cape-combobox__trigger', 'sm', 'lg'],
        ['field', 'MultiCombobox', { options: BOATS }, '.cape-multi-combobox__trigger', 'sm', 'lg'],
        ['field', 'MultiSelect', { options: BOATS }, '.cape-multi-select__trigger', 'sm', 'lg'],
        ['field', 'TreeSelect', { options: [] }, '.cape-tree-select__trigger', 'sm', 'lg'],
        ['field', 'DateTimeField', {}, '.cape-date-time-field', 'sm', 'lg'],
        ['field', 'DateRangeField', {}, '.cape-date-range-field', 'sm', 'lg'],
        ['badge', 'Badge', {}, '.cape-badge', 'sm', 'lg'],
        ['choice', 'Checkbox', {}, '.cape-checkbox__box', 'sm', 'lg'],
        ['choice', 'Radio', {}, '.cape-radio__box', 'sm', 'lg'],
        ['alert', 'Alert', { title: 'Storm' }, '.cape-alert', 'sm', 'md'],
        ['optionStrip', 'OptionStrip', { options: [{ value: 'a', label: 'List' }] }, '.cape-option-strip', 'sm', 'md'],
        ['switch', 'Switch', {}, '.cape-switch__track', 'sm', 'md'],
        ['tabs', 'Tabs', { items: tabItems() }, '.cape-tabs', 'sm', 'lg'],
        ['editButton', 'EditButton', { label: 'Edit' }, '.cape-edit-button__glyph', 'sm', 'md'],
        ['progress', 'Progress', { value: 40 }, '.cape-progress', 'xs', 'md'],
        ['avatar', 'Avatar', { name: 'Mara Voss' }, '.cape-avatar', 'sm', 'lg'],
        ['navTree', 'NavTree', { groups: [{ label: 'Port', items: [{ label: 'Berths', href: '/a' }] }] }, '.cape-nav-tree', 'sm', 'lg'],
    ];

    for (const [section, component, props, selector, small, large] of sized) {
        test(`${component} takes its size from ${section}.size, and a prop wins`, async ({ page }) => {
            const measure = async (extra, theme) => {
                await draw(page, [[component, { ...props, ...extra }, component === 'Badge' ? 'Paid' : {}]], { theme });

                return page.locator(`#app ${selector}`).first().evaluate((node) => node.getBoundingClientRect().height);
            };

            const bySmallProp = await measure({ size: small }, {});
            const byLargeProp = await measure({ size: large }, {});

            expect(byLargeProp).toBeGreaterThan(bySmallProp);
            expect(await measure({}, { [section]: { size: small } })).toBe(bySmallProp);
            expect(await measure({ size: large }, { [section]: { size: small } })).toBe(byLargeProp);
        });
    }

    const variants = [
        ['button', 'Button', { label: 'Save' }, '.cape-button', 'danger', 'ghost'],
        ['iconButton', 'IconButton', { label: 'Open' }, '.cape-icon-button', 'danger', 'primary'],
        ['badge', 'Badge', {}, '.cape-badge', 'danger', 'success'],
        ['alert', 'Alert', { title: 'Storm' }, '.cape-alert', 'danger', 'success'],
        ['formField', 'FormField', { label: 'Name' }, '.cape-form-field', 'label', 'caption'],
        ['optionStrip', 'OptionStrip', { options: [{ value: 'a', label: 'List' }] }, '.cape-option-strip', 'pills', 'segmented'],
        ['switch', 'Switch', { modelValue: true }, '.cape-switch', 'danger', 'success'],
        ['tabs', 'Tabs', { items: tabItems() }, '.cape-tabs', 'pill', 'tinted'],
        ['progress', 'Progress', { value: 40 }, '.cape-progress', 'danger', 'success'],
    ];

    for (const [section, component, props, selector, themed, explicit] of variants) {
        test(`${component} takes its variant from ${section}.variant, and a prop wins`, async ({ page }) => {
            const theme = { [section]: { variant: themed } };

            await draw(page, [[component, props], [component, { ...props, variant: explicit }]], { theme });

            await expect(page.locator(selector).nth(0)).toHaveAttribute('data-variant', themed);
            await expect(page.locator(selector).nth(1)).toHaveAttribute('data-variant', explicit);
        });
    }

    test('a menu item takes its variant from menuItem.variant', async ({ page }) => {
        await draw(page, [['Menu', { open: true }, { trigger: 'Menu', default: [['MenuItem', {}, 'Delete'], ['MenuItem', { variant: 'default' }, 'Edit']] }]], { theme: { menuItem: { variant: 'danger' } } });

        await expect(page.locator('.cape-menu-item').nth(0)).toHaveAttribute('data-variant', 'danger');
        await expect(page.locator('.cape-menu-item').nth(1)).toHaveAttribute('data-variant', 'default');
    });

    test('a modal dims the page without blurring it', async ({ page }) => {
        await draw(page, [['Modal', { open: true, title: 'Book' }, 'Text']]);
        expect(await page.locator('.cape-modal').evaluate((node) => getComputedStyle(node).backdropFilter)).toBe('none');
    });

    test('a modal takes its size from modal.size', async ({ page }) => {
        const width = async (props, theme) => {
            await draw(page, [['Modal', { open: true, title: 'Book', ...props }, 'Text']], { theme });

            return page.locator('.cape-modal__panel').evaluate((node) => node.offsetWidth);
        };

        const small = await width({ size: 'sm' }, {});

        expect(await width({}, { modal: { size: 'sm' } })).toBe(small);
        expect(await width({ size: 'lg' }, { modal: { size: 'sm' } })).toBeGreaterThan(small);
    });

    test('card.mediaRatio and button.ripple apply', async ({ page }) => {
        await draw(page, [['CardMedia', {}], ['Button', { label: 'Save' }]], { theme: { card: { mediaRatio: '3 / 2' }, button: { ripple: false } } });

        expect(await style(page.locator('.cape-card-media'), 'aspect-ratio')).toBe('3 / 2');

        await page.locator('.cape-button').dispatchEvent('pointerdown', { button: 0 });
        expect(await page.locator('.cape-button').evaluate((node) => node.children.length)).toBe(1);
    });

    test('a region layers its theme over that of the application', async ({ page }) => {
        await draw(page, [['Button', { label: 'Save' }], ['TextField', {}]], { theme: { button: { variant: 'danger' } }, region: { button: { size: 'sm' } } });

        await expect(page.locator('.cape-button')).toHaveAttribute('data-variant', 'danger');
        await expect(page.locator('.cape-button')).toHaveAttribute('data-size', 'sm');
        expect(await height(page.locator('#app input'))).toBe(36);
    });
});

test.describe('tokens', () => {
    const setToken = (page, tokens) => page.evaluate((values) => Object.entries(values).forEach(([name, value]) => document.documentElement.style.setProperty(name, value)), tokens);

    test('the control heights move everything a pointer aims at', async ({ page }) => {
        await setToken(page, { '--spacing-cape-control': '61px', '--spacing-cape-control-sm': '51px', '--spacing-cape-control-xs': '41px' });

        const controls = [
            [['Button', { label: 'Save' }], '.cape-button'],
            [['Button', { label: 'Save' }, { menu: 'Menu' }], '.cape-button'],
            [['TextField', {}], 'input'],
            [['NumberField', { prefix: '€' }], '.cape-number-field'],
            [['SelectField', { options: [] }], 'select'],
            [['Combobox', { options: BOATS }], '.cape-combobox__trigger'],
            [['MultiCombobox', { options: BOATS }], '.cape-multi-combobox__trigger'],
            [['MultiSelect', { options: BOATS }], '.cape-multi-select__trigger'],
            [['TreeSelect', { options: [] }], '.cape-tree-select__trigger'],
            [['SelectMenu', { options: BOATS }], '.cape-combobox__trigger'],
            [['DateTimeField', {}], '.cape-date-time-field'],
            [['DateRangeField', {}], '.cape-date-range-field'],
            [['SearchTrigger', { label: 'Search' }], '.cape-search-trigger'],
            [['SearchInput', {}], 'input'],
            [['Pagination', { perPage: 10, meta: { paginated: true, total: 90, page: 2, perPage: 10, lastPage: 9, from: 11, to: 20 } }], '.cape-pagination__number'],
        ];

        for (const [piece, selector] of controls) {
            await draw(page, [piece]);
            expect.soft(await height(page.locator(`#app ${selector}`).first()), piece[0]).toBe(61);
        }

        await draw(page, [['TextField', { size: 'sm' }], ['IconButton', { label: 'Open' }], ['Button', { size: 'sm', label: 'Save' }]]);
        expect(await height(page.locator('#app input'))).toBe(51);
        expect(await height(page.locator('.cape-icon-button'))).toBe(51);
        expect(await height(page.locator('.cape-button'))).toBe(41);
    });

    test('the radii move controls, menus and cards', async ({ page }) => {
        await setToken(page, { '--radius-cape-control': '3px', '--radius-cape-menu': '5px', '--radius-cape-card': '7px' });
        await draw(page, [
            ['Button', { label: 'Save' }], ['TextField', {}], ['Combobox', { options: BOATS }], ['Card', {}, 'Text'],
            ['Menu', { open: true }, { trigger: 'Menu', default: [['MenuItem', {}, 'Edit']] }],
        ]);

        expect(await style(page.locator('.cape-button').first(), 'border-top-left-radius')).toBe('3px');
        expect(await style(page.locator('#app input').first(), 'border-top-left-radius')).toBe('3px');
        expect(await style(page.locator('.cape-combobox__trigger'), 'border-top-left-radius')).toBe('3px');
        expect(await style(page.locator('.cape-card'), 'border-top-left-radius')).toBe('7px');
    });

    test('the page numbers follow the control radius until they get one of their own', async ({ page }) => {
        const pages = [['Pagination', { perPage: 10, meta: { paginated: true, total: 90, page: 2, perPage: 10, lastPage: 9, from: 11, to: 20 } }]];

        await setToken(page, { '--radius-cape-control': '3px' });
        await draw(page, pages);
        expect(await style(page.locator('.cape-pagination__number').first(), 'border-top-left-radius')).toBe('3px');

        await setToken(page, { '--radius-cape-pagination': '9px' });
        expect(await style(page.locator('.cape-pagination__number').first(), 'border-top-left-radius')).toBe('9px');
    });

    test('the durations move panels, tooltips and hover affordances', async ({ page }) => {
        await setToken(page, { '--cape-duration-panel': '711ms', '--cape-duration-tooltip': '722ms' });
        await draw(page, [['Collapsible', { open: true, label: 'More' }, 'Text'], ['IconButton', { label: 'Open' }, GLYPH]]);

        const durations = (root) => page.evaluate((selector) => [...document.querySelectorAll(`${selector}, ${selector} *`)].flatMap((node) => {
            const { transitionDuration, animationDuration } = getComputedStyle(node);

            return [...transitionDuration.split(', '), ...animationDuration.split(', ')];
        }), root);

        expect(await durations('.cape-collapsible')).toContain('0.711s');

        await page.locator('.cape-icon-button').hover();
        await expect.poll(() => durations('.cape-tooltip__tip')).toContain('0.722s');

        for (const [piece, selector] of [
            [['Modal', { open: true, title: 'Book' }, 'Text'], '.cape-modal'],
            [['Sheet', { open: true, title: 'Filters' }, 'Text'], '.cape-sheet'],
        ]) {
            const [name, props, slots] = piece;

            await draw(page, [[name, { ...props, open: false }, slots]]);
            await page.evaluate((pieces) => window.theming.change(pieces), [piece]);
            expect.soft(await durations(selector), name).toContain('0.711s');
        }
    });

    test('a colour token moves every shade drawn from it', async ({ page }) => {
        await setToken(page, { '--color-cape-primary-600': 'rgb(1, 2, 3)', '--color-cape-danger-600': 'rgb(4, 5, 6)' });
        await draw(page, [['Button', { variant: 'cta', label: 'Save' }], ['Button', { variant: 'danger', label: 'Delete' }]]);

        expect(await style(page.locator('.cape-button').nth(0), 'background-color')).toBe('rgb(1, 2, 3)');
        expect(await style(page.locator('.cape-button').nth(1), 'background-color')).toBe('rgb(4, 5, 6)');
    });
});

test.describe('class hooks', () => {
    test('a plain rule wins over the look of the package, with and without an attribute', async ({ page }) => {
        await draw(page, [
            ['Button', { variant: 'cta', label: 'Save' }],
            ['Badge', {}, 'Paid'],
            ['Combobox', { options: BOATS, modelValue: 1 }],
        ]);

        expect(await style(page.locator('.cape-button').first(), 'letter-spacing')).toBe('3px');
        expect(await style(page.locator('.cape-badge'), 'padding-left')).toBe('33px');

        await page.locator('.cape-combobox__trigger').click();
        expect(await style(page.locator('.cape-combobox__option[data-state="selected"]'), 'font-weight')).toBe('800');

        await draw(page, [['Modal', { open: true, title: 'Book' }, 'Text']]);
        expect(await style(page.locator('.cape-modal__panel'), 'box-shadow')).toBe('none');

        const picture = (color) => ({ src: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="300" height="200" fill="${color}"/></svg>`)}`, alt: color });

        await draw(page, [['Gallery', { images: [picture('teal'), picture('navy')] }], ['ShimmerText', { text: 'Loading' }]]);
        expect(await style(page.locator('.cape-gallery-inline-arrow').first(), 'background-color')).toBe('rgb(9, 9, 9)');
        expect(await style(page.locator('.cape-shimmer-text__band'), 'animation-duration')).toBe('7s');

        await draw(page, [['Sheet', { open: true, side: 'right', title: 'Filters' }, 'Text']]);
        expect(await style(page.locator('.cape-sheet'), 'transition-duration')).toBe('3s');
    });
});
