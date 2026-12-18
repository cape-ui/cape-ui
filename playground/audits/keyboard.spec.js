import { expect, test } from '@playwright/test';
import { everyPage, walk, walkUnfolded } from './docs.js';
import { SURROUNDINGS, clearSnippet, drawSnippet, snippets } from '../support/htmlSnippets.js';

function rememberListeners() {
    const add = EventTarget.prototype.addEventListener;

    EventTarget.prototype.addEventListener = function (type, ...rest) {
        if (this instanceof Element) {
            (this.heardEvents ??= new Set()).add(type);
        }

        return add.call(this, type, ...rest);
    };
}

function outOfReach(scope) {
    const native = 'button, a[href], summary, select, textarea, input:not([type=hidden])';
    const widgets = ['button', 'link', 'tab', 'radio', 'checkbox', 'switch', 'option', 'menuitem', 'menuitemradio', 'menuitemcheckbox', 'treeitem', 'slider', 'gridcell', 'combobox'].map((role) => `[role=${role}]`).concat('[role=separator][tabindex]').join(', ');
    const groups = '[role=tablist], [role=radiogroup], [role=menu], [role=listbox], [role=tree]';
    // The whole surface acts like the one control inside it, which is what the keyboard reaches.
    const surfaces = '[class*=__trigger], .cape-field-segment, .cape-edit-segment, .cape-choice-segment, .cape-selection-box, .cape-card:has(> .cape-card__control)';
    // The file list is one stop of the Tab key; the arrows walk its entries, as in a desktop file browser.
    const walkedByArrows = '.cape-file-manager [data-item-key], .cape-file-manager [data-item-key] *';
    const shown = (node) => node.checkVisibility({ visibilityProperty: true }) && node.getBoundingClientRect().width > 0;
    const locked = (node) => node.matches(':disabled') || Boolean(node.closest('[aria-disabled=true], [inert], fieldset:disabled, [data-disabled]'));
    const stops = (node) => node.tabIndex >= 0 && !locked(node) && (node.matches(`${native}, video, audio`) || node.hasAttribute('tabindex') || node.isContentEditable) && node.checkVisibility({ visibilityProperty: true });
    // An element of the library has no box of its own, so its cursor says nothing about what stands around it.
    const boxAround = (node) => (getComputedStyle(node.parentElement).display === 'contents' ? boxAround(node.parentElement) : node.parentElement);
    const stopInside = (node) => [...node.querySelectorAll('*')].some(stops);
    const ancestors = (node) => {
        const chain = [];

        for (let place = node; place && !place.matches('.doc-example__stage, body'); place = place.parentElement) {
            chain.push(place);
        }

        return chain;
    };
    const steered = (node) => {
        const calendar = node.closest('[role=grid]') && (node.closest('[class*=__picker]') ?? node.closest('[role=grid]'));
        const days = calendar && [...calendar.querySelectorAll('[role=gridcell]')];

        if (days?.length) {
            return days.some(stops);
        }

        const group = node.closest(groups);

        return Boolean(group) && (stops(group) || stopInside(group) || group.contains(document.activeElement) || Boolean(group.id && [...document.querySelectorAll(`[aria-controls~="${CSS.escape(group.id)}"]`)].some(stops)));
    };
    const named = (node) => {
        const role = node.getAttribute('role') ? `[role=${node.getAttribute('role')}]` : '';
        const part = ancestors(node).map((place) => (place.getAttribute('class') ?? '').match(/(?<![\w-])cape-[a-z_-]+/)?.[0]).find(Boolean) ?? 'the example itself';

        return `${node.tagName.toLowerCase()}${role} “${(node.getAttribute('aria-label') ?? node.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 30)}” in ${part}`;
    };
    const inScope = (node) => {
        if (scope === 'page') {
            return true;
        }

        const inStage = Boolean(node.closest('.doc-example__stage'));

        return scope === 'stage' ? inStage : !node.closest('#app') || (inStage && Boolean(node.closest('[role=dialog], [role=listbox], [role=menu], [role=grid], [role=tabpanel]')));
    };
    const found = new Set();

    document.querySelectorAll('body *').forEach((node) => {
        if (!inScope(node) || !shown(node) || locked(node) || node.closest('[aria-hidden=true]') || node.matches(walkedByArrows)) {
            return;
        }

        const pointer = getComputedStyle(node).cursor === 'pointer' && getComputedStyle(boxAround(node)).cursor !== 'pointer';

        if (!node.matches(`${native}, ${widgets}`) && !pointer && !node.heardEvents?.has('dblclick')) {
            return;
        }

        const stop = ancestors(node).find((place) => stops(place) && place.matches(`${native}, ${widgets}, video, audio, [contenteditable]`));

        if (stop && !stop.matches(`${native}, video, audio, [contenteditable]`) && !ancestors(stop).some((place) => place.heardEvents?.has('keydown'))) {
            found.add(`${named(node)} takes the focus but answers no key`);
        }

        if (stop || (node.matches('label') && node.control && stops(node.control)) || (node.matches(surfaces) && stopInside(node)) || steered(node)) {
            return;
        }

        found.add(`${named(node)} is out of reach`);
    });

    return [...found];
}

async function withoutRing() {
    const parts = ['outlineStyle', 'outlineColor', 'outlineWidth', 'boxShadow', 'borderColor', 'backgroundColor', 'opacity'];
    const look = (node) => parts.map((part) => getComputedStyle(node)[part]).join('|');
    const pause = (time) => new Promise((resolve) => setTimeout(resolve, time));
    const clips = (node, reach) => {
        const box = node.getBoundingClientRect();

        for (let place = node.parentElement; place && place !== document.body; place = place.parentElement) {
            if (getComputedStyle(place).overflowX === 'visible' && getComputedStyle(place).overflowY === 'visible') {
                continue;
            }

            const frame = place.getBoundingClientRect();
            const inside = box.left >= frame.left - 1 && box.right <= frame.right + 1 && box.top >= frame.top - 1 && box.bottom <= frame.bottom + 1;

            if (inside && (box.left - reach < frame.left - 1 || box.right + reach > frame.right + 1 || box.top - reach < frame.top - 1 || box.bottom + reach > frame.bottom + 1)) {
                return true;
            }
        }

        return false;
    };
    const found = new Set();
    const still = document.head.appendChild(document.createElement('style'));

    still.textContent = '*, *::before, *::after { transition: none !important; }';

    for (const node of document.querySelectorAll('.doc-example__stage :is(a[href], button, input, select, textarea, summary, [tabindex])')) {
        if (node.tabIndex < 0 || node.disabled || node.type === 'hidden' || !node.checkVisibility({ visibilityProperty: true })) {
            continue;
        }

        const around = [node.parentElement, node.parentElement?.parentElement, node.parentElement?.parentElement?.parentElement];
        const chain = [...new Set([node, ...around, ...(node.parentElement?.children ?? []), ...node.querySelectorAll('*')])].filter(Boolean);

        document.activeElement?.blur();
        await pause(0);

        const before = chain.map(look);

        node.focus({ focusVisible: true });
        await pause(40);

        const style = getComputedStyle(node);
        const part = [node, ...around].filter(Boolean).map((place) => (place.getAttribute('class') ?? '').match(/(?<![\w-])cape-[a-z_-]+/)?.[0]).find(Boolean) ?? 'the example itself';
        const name = `${node.tagName.toLowerCase()} “${(node.getAttribute('aria-label') ?? node.textContent ?? '').trim().slice(0, 20)}” in ${part}`;
        const seen = Number(style.opacity) > 0;

        if (document.activeElement !== node) {
            continue;
        }

        if (chain.map(look).every((value, index) => value === before[index])) {
            found.add(`${name} shows no focus`);
        } else if (seen && style.outlineStyle === 'auto') {
            found.add(`${name} shows the ring of the browser`);
        } else if (seen && style.outlineStyle === 'solid' && clips(node, Number.parseFloat(style.outlineOffset) + Number.parseFloat(style.outlineWidth))) {
            found.add(`${name} has its ring cut off`);
        }
    }

    return [...found];
}

test.beforeEach(async ({ page }) => {
    await page.addInitScript(rememberListeners);
});

test('reaches everything a click acts on', async ({ page }) => {
    expect(await walk(page, everyPage, outOfReach, 'stage')).toEqual({});
});

test('shows where the keyboard stands', async ({ page }) => {
    expect(await walk(page, everyPage, withoutRing)).toEqual({});
});

test('reaches everything inside opened menus, lists, dialogs and calendars', async ({ page }) => {
    expect(await walkUnfolded(page, everyPage, outOfReach, 'unfolded')).toEqual({});
});

test('reaches everything a click acts on in the HTML of the examples', async ({ page }) => {
    const findings = {};

    await page.route('**/api/**', (route) => route.fulfill({ json: { data: { rows: [{ id: 1 }], meta: { paginated: false } } } }));
    await page.goto('http://localhost:5192/elements-blank.html');
    await page.waitForFunction(() => window.Cape && customElements.get('cape-button'));
    await page.evaluate((surroundings) => Object.assign(window, surroundings), SURROUNDINGS);

    for (const snippet of snippets) {
        await page.evaluate(drawSnippet, snippet.html);

        const found = await page.evaluate(outOfReach, 'page');

        if (found.length) {
            findings[snippet.name] = found;
        }

        await page.evaluate(clearSnippet);
    }

    expect(findings).toEqual({});
});
