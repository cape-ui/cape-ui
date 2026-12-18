import { expect, test } from '@playwright/test';
import { componentPages, walk } from './docs.js';

/*
 * A corner is covered when something painted sits in the corner of a rounded frame with a
 * squarer corner of its own, and the frame does not clip it. A backdrop filter counts as not
 * clipped: the browser paints it past the rounded clip of its parent.
 */
function coveredCorners() {
    const found = [];
    const painted = (style) => style.backgroundColor !== 'rgba(0, 0, 0, 0)' || style.backdropFilter !== 'none' || style.backgroundImage !== 'none';
    const edged = (style) => parseFloat(style.borderTopWidth) > 0 || /\d+px \d+px \d+px [1-9]/.test(style.boxShadow) || style.boxShadow.includes('0px 0px 0px 1px');

    document.querySelectorAll('.doc-example__stage *').forEach((frame) => {
        const style = getComputedStyle(frame);
        const radius = parseFloat(style.borderTopLeftRadius);
        const box = frame.getBoundingClientRect();

        if (!(radius >= 4) || box.width < 24 || box.height < 24 || !edged(style) || radius >= Math.min(box.width, box.height) / 2) {
            return;
        }

        const clips = style.overflow !== 'visible';

        frame.querySelectorAll('*').forEach((inner) => {
            const innerStyle = getComputedStyle(inner);
            const innerBox = inner.getBoundingClientRect();

            if (innerBox.width === 0 || innerStyle.visibility === 'hidden' || !painted(innerStyle) || innerStyle.position === 'fixed') {
                return;
            }

            if (clips && innerStyle.backdropFilter === 'none') {
                return;
            }

            const corners = [
                ['top left', innerBox.left - box.left, innerBox.top - box.top, innerStyle.borderTopLeftRadius],
                ['top right', box.right - innerBox.right, innerBox.top - box.top, innerStyle.borderTopRightRadius],
                ['bottom left', innerBox.left - box.left, box.bottom - innerBox.bottom, innerStyle.borderBottomLeftRadius],
                ['bottom right', box.right - innerBox.right, box.bottom - innerBox.bottom, innerStyle.borderBottomRightRadius],
            ];

            corners.forEach(([name, dx, dy, own]) => {
                const reach = radius * 0.29;

                if (dx >= -1 && dy >= -1 && dx < reach && dy < reach && parseFloat(own) + Math.max(dx, dy) < radius - 1.5) {
                    found.push(`${name} of ${frame.tagName.toLowerCase()}.${(frame.className.toString().match(/cape-[a-z_-]+/) ?? [frame.className.toString().slice(0, 40)])[0]} covered by ${inner.tagName.toLowerCase()}.${(inner.className.toString().match(/cape-[a-z_-]+/) ?? [inner.className.toString().slice(0, 40)])[0]}`);
                }
            });
        });
    });

    return [...new Set(found)];
}

/* Under `radius-sharp` nothing is rounded but what is round by nature: circles and pills. */
function roundedLeftovers() {
    const found = [];
    // Pictures, key caps, inline code, skeleton bars and scroll thumbs keep a small radius of their own.
    const deliberate = 'img, video, kbd, code, pre, .cape-skeleton, .cape-skeleton *, [class*="cape-gallery"], [class*="cape-gallery"] *, .cape-lightbox *, .cape-thumbnails *, [class*="animate-pulse"]';

    document.querySelectorAll('.doc-example__stage *').forEach((node) => {
        const style = getComputedStyle(node);
        const box = node.getBoundingClientRect();
        const radius = Math.max(parseFloat(style.borderTopLeftRadius), parseFloat(style.borderBottomRightRadius));

        if (!(radius > 0) || box.width < 12 || box.height < 12 || style.visibility === 'hidden' || node.matches(deliberate)) {
            return;
        }

        // A page that shows the shapes side by side sets them on purpose.
        if (node.closest('[shape]:not([shape="sharp"])')) {
            return;
        }

        if (radius >= Math.min(box.width, box.height) / 2 - 0.5) {
            return;
        }

        const drawn = style.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(style.borderTopWidth) > 0 || style.boxShadow !== 'none' || style.overflow !== 'visible';

        if (drawn) {
            found.push(`${node.tagName.toLowerCase()}.${(node.className.toString().match(/cape-[a-z_-]+/) ?? [node.className.toString().slice(0, 60)])[0]} keeps ${radius}px`);
        }
    });

    return [...new Set(found)];
}

async function walkAt(page, level, measure) {
    await page.addInitScript((radius) => window.localStorage.setItem('cape-docs-design', JSON.stringify({ radius, accent: 'teal' })), level);

    return walk(page, componentPages, measure);
}

for (const level of ['compact', 'rounded', 'pill']) {
    test(`leaves the corners of every frame free under ${level}`, async ({ page }) => {
        expect(await walkAt(page, level, coveredCorners)).toEqual({});
    });
}

test('rounds nothing under sharp but circles and pills', async ({ page }) => {
    expect(await walkAt(page, 'sharp', roundedLeftovers)).toEqual({});
});
