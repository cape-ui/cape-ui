import { expect, test } from '@playwright/test';
import { clippedValues } from './clippedValues.js';
import { everyPage, walk, walkUnfolded } from './docs.js';
import { SURROUNDINGS, clearSnippet, drawSnippet, snippets } from '../support/htmlSnippets.js';

test.use({ viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true });

function beyondTheEdge(scope) {
    const found = new Set();
    const shown = (node) => node.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && node.getBoundingClientRect().width > 0;
    const part = (node) => {
        for (let place = node; place; place = place.parentElement) {
            const name = (place.getAttribute('class') ?? '').match(/(?<![\w-])cape-[a-z_-]+/)?.[0];

            if (name) {
                return name;
            }
        }

        return 'the example itself';
    };
    const named = (node) => `${node.tagName.toLowerCase()} “${(node.getAttribute('aria-label') ?? node.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 30)}” in ${part(node)}`;
    const width = window.innerWidth;
    const inScope = (node) => scope === 'page' || (scope === 'stage' ? Boolean(node.closest('.doc-example__stage')) : !node.closest('#app'));

    document.querySelectorAll('body *').forEach((node) => {
        if (!inScope(node) || !shown(node) || node.closest('svg svg, [aria-hidden=true], .sr-only')) {
            return;
        }

        const box = node.getBoundingClientRect();
        const speaks = node.matches('button, a, input, select, textarea, img, [role=button]') || [...node.childNodes].some((child) => child.nodeType === Node.TEXT_NODE && child.textContent.trim());

        if (!speaks) {
            return;
        }

        for (let place = node.parentElement; place && place !== document.documentElement; place = place.parentElement) {
            const style = getComputedStyle(place);

            if (['auto', 'scroll'].includes(style.overflowX) && place.scrollWidth > place.clientWidth) {
                return;
            }

            if (style.overflowX === 'hidden' || style.overflowX === 'clip') {
                const frame = place.getBoundingClientRect();

                if ((box.right > frame.right + 1 && box.left < frame.right) || (box.left < frame.left - 1 && box.right > frame.left)) {
                    if (style.textOverflow !== 'ellipsis') {
                        found.add(`${named(node)} is cut by ${Math.round(Math.max(box.right - frame.right, frame.left - box.left))}px`);
                    }
                }

                return;
            }
        }

        if (box.right > width + 1 || box.left < -1) {
            found.add(`${named(node)} leaves the screen by ${Math.round(Math.max(box.right - width, -box.left))}px`);
        }
    });

    return [...found];
}

function hardToHit([scope, size]) {
    const found = new Set();
    const inScope = (node) => scope === 'page' || (scope === 'stage' ? Boolean(node.closest('.doc-example__stage')) : !node.closest('#app'));
    const targets = 'button, a[href], summary, select, input:not([type=hidden]), textarea, [role=button], [role=tab], [role=option], [role=menuitem], [role=menuitemradio], [role=menuitemcheckbox], [role=switch], [role=slider], [role=gridcell][tabindex]';
    const inSentence = (node) => (node.matches('p a') || (node.matches('li a') && getComputedStyle(node).display.startsWith('inline'))) && node.closest('p, li').textContent.trim() !== node.textContent.trim();

    document.querySelectorAll(targets).forEach((node) => {
        if (!inScope(node) || !node.checkVisibility({ visibilityProperty: true }) || node.disabled || node.closest('[aria-disabled=true], [aria-hidden=true], [inert]') || inSentence(node) || getComputedStyle(node).pointerEvents === 'none') {
            return;
        }

        node.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });

        const box = node.getBoundingClientRect();
        const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
        const reaches = (dx, dy) => {
            const hit = document.elementFromPoint(x + dx, y + dy);

            return Boolean(hit) && (node.contains(hit) || hit.contains(node) && getComputedStyle(hit).cursor === 'pointer' || hit.closest('label')?.control === node || node.closest('[class*=__trigger]')?.contains(hit) || node.closest('label')?.contains(hit));
        };

        if (box.width === 0 || !reaches(0, 0)) {
            return;
        }

        let [wide, tall] = [0, 0];

        for (let step = 1; step <= 22; step += 1) {
            if (reaches(-step, 0)) wide += 1;
            if (reaches(step, 0)) wide += 1;
            if (reaches(0, -step)) tall += 1;
            if (reaches(0, step)) tall += 1;
        }

        if (wide < size - 2 || tall < size - 2) {
            const part = [...(function* () { for (let place = node; place; place = place.parentElement) yield place; })()].map((place) => (place.getAttribute('class') ?? '').match(/(?<![\w-])cape-[a-z_-]+/)?.[0]).find(Boolean) ?? 'the example itself';

            found.add(`${node.tagName.toLowerCase()} “${(node.getAttribute('aria-label') ?? node.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 24)}” in ${part} can be hit on ${wide} × ${tall}px`);
        }
    });

    return [...found];
}

// The smallest target WCAG 2.2 allows (2.5.8), in pixels.
const SMALLEST = 24;

test('nothing leaves the screen of a phone', async ({ page }) => {
    expect(await walk(page, everyPage, beyondTheEdge, 'stage')).toEqual({});
});

test('nothing leaves the screen of a phone in opened menus and dialogs', async ({ page }) => {
    expect(await walkUnfolded(page, everyPage, beyondTheEdge, 'unfolded')).toEqual({});
});

test('cuts no value off on a phone', async ({ page }) => {
    expect(await walk(page, everyPage, clippedValues)).toEqual({});
});

test('everything a finger acts on is large enough', async ({ page }) => {
    expect(await walk(page, everyPage, hardToHit, ['stage', SMALLEST])).toEqual({});
});

test('everything in opened menus and dialogs is large enough for a finger', async ({ page }) => {
    expect(await walkUnfolded(page, everyPage, hardToHit, ['unfolded', SMALLEST])).toEqual({});
});

test('nothing leaves the screen of a phone in the HTML of the examples', async ({ page }) => {
    const findings = {};

    await page.route('**/api/**', (route) => route.fulfill({ json: { data: { rows: [{ id: 1 }], meta: { paginated: false } } } }));
    await page.goto('http://localhost:5192/elements-blank.html');
    await page.waitForFunction(() => window.Cape && customElements.get('cape-button'));
    await page.evaluate((surroundings) => Object.assign(window, surroundings), SURROUNDINGS);

    for (const snippet of snippets) {
        await page.evaluate(drawSnippet, snippet.html);

        const found = await page.evaluate(beyondTheEdge, 'page');

        if (found.length) {
            findings[snippet.name] = found;
        }

        await page.evaluate(clearSnippet);
    }

    expect(findings).toEqual({});
});
