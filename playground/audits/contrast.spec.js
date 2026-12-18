import { expect, test } from '@playwright/test';
import { componentPages, everyPage, walk, walkUnfolded } from './docs.js';

/*
 * Contrast is the WCAG ratio. Grey text on a neutral background reaches the 4.5 of level AA.
 * Anything coloured only has to reach 3, because the application sets the brand colour itself.
 * The background is composed from the element and its ancestors; text over a picture or a
 * gradient has no single background and is left out, as is anything disabled.
 */
function weakSpots({ scope, dark }) {
    const context = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
    const known = new Map();
    const found = [];

    function rgba(color) {
        if (!known.has(color)) {
            context.clearRect(0, 0, 1, 1);
            context.fillStyle = color;
            context.fillRect(0, 0, 1, 1);

            const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data;

            known.set(color, [red, green, blue, alpha / 255]);
        }

        return known.get(color);
    }

    const grey = (color) => Math.max(...color.slice(0, 3)) - Math.min(...color.slice(0, 3)) <= 36;
    const over = (top, below, alpha = top[3]) => [0, 1, 2].map((channel) => top[channel] * alpha + below[channel] * (1 - alpha));

    function luminance(color) {
        const [red, green, blue] = color.map((channel) => {
            const value = channel / 255;

            return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
        });

        return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    }

    function backgroundOf(node) {
        const layers = [];

        for (let current = node; current; current = current.parentElement) {
            const style = getComputedStyle(current);

            if (style.backgroundImage !== 'none') {
                return null;
            }

            const layer = rgba(style.backgroundColor);

            layers.push(layer);

            if (layer[3] === 1) {
                break;
            }
        }

        return layers.reverse().reduce((below, layer) => over(layer, below), [0, 0, 0]);
    }

    function opacityOf(node) {
        let opacity = 1;

        for (let current = node; current; current = current.parentElement) {
            opacity *= parseFloat(getComputedStyle(current).opacity);
        }

        return opacity;
    }

    const name = (node) => {
        let part = null;

        for (let current = node; current && !part; current = current.parentElement) {
            part = current.className.toString().match(/(?<![\w:-])cape-[a-z_-]+/);
        }

        return `${node.tagName.toLowerCase()} in ${part?.[0] ?? 'the page'}`;
    };
    const hex = (color) => `#${color.map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`;
    // The theme toggle shows the light look inside a dark page on purpose.
    const deliberate = '.doc-example__stage .preview, .doc-example__stage .preview *';
    const exempt = ':disabled, [aria-disabled=true], [aria-disabled=true] *, fieldset:disabled *, :disabled *, .sr-only, [aria-hidden=true], [aria-hidden=true] *';

    document.querySelectorAll('body *').forEach((node) => {
        if (scope === 'unfolded' && node.closest('#app') && !node.closest('[role=dialog], [role=listbox], [role=menu], [role=grid], [role=tabpanel]')) {
            return;
        }

        const style = getComputedStyle(node);
        const box = node.getBoundingClientRect();

        if (node.matches(deliberate) || box.width < 2 || box.height < 2 || !node.checkVisibility({ visibilityProperty: true, opacityProperty: true })) {
            return;
        }

        const surface = rgba(style.backgroundColor);

        if (dark && surface[3] > 0.9 && luminance(surface) > 0.6 && box.width >= 40 && box.height >= 20) {
            found.push(`light surface ${hex(surface.slice(0, 3))} ${Math.round(box.width)}x${Math.round(box.height)}: ${name(node)}`);
        }

        const value = node.matches('input, textarea') ? node.value || node.placeholder : [...node.childNodes].filter((child) => child.nodeType === Node.TEXT_NODE).map((child) => child.textContent).join('').trim();

        if (!value || node.matches(exempt) || node.matches('input[type=range], input[type=checkbox], input[type=radio], input[type=file], input[type=color]')) {
            return;
        }

        const background = backgroundOf(node);

        if (!background) {
            return;
        }

        const ink = rgba(node.matches('input, textarea') && !node.value ? getComputedStyle(node, '::placeholder').color : style.color);
        const drawn = over(ink, background, ink[3] * opacityOf(node));
        const [bright, dim] = [luminance(drawn), luminance(background)].sort((a, b) => b - a);
        const ratio = (bright + 0.05) / (dim + 0.05);

        const needed = grey(ink) && grey(background) ? 4.5 : 3;

        if (ratio < needed) {
            found.push(`contrast ${ratio.toFixed(1)} of ${needed}, ${hex(drawn)} on ${hex(background)}: "${value.slice(0, 24)}" ${name(node)}`);
        }
    });

    return [...new Set(found)];
}

for (const mode of ['light', 'dark']) {
    test.describe(`${mode} mode`, () => {
        test.beforeEach(async ({ page }) => {
            await page.addInitScript((appearance) => window.localStorage.setItem('vitepress-theme-appearance', appearance), mode);
        });

        test('keeps text readable on every page', async ({ page }) => {
            expect(await walk(page, everyPage, weakSpots, { scope: 'page', dark: mode === 'dark' })).toEqual({});
        });

        test('keeps text readable in opened menus, lists, dialogs and calendars', async ({ page }) => {
            expect(await walkUnfolded(page, componentPages, weakSpots, { scope: 'unfolded', dark: mode === 'dark' })).toEqual({});
        });
    });
}
