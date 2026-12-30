import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
    await page.route('https://interactive-examples.mdn.mozilla.net/**', (route) => route.fulfill({ path: 'public/videos/flower.webm', contentType: 'video/webm' }));
    await page.route('https://picsum.photos/**', (route) => {
        const [, , id, width, height] = new URL(route.request().url()).pathname.split('/');

        return route.fulfill({
            contentType: 'image/svg+xml',
            headers: { 'access-control-allow-origin': '*' },
            body: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="hsl(${id % 360} 60% 50%)"/></svg>`,
        });
    });

    await page.goto('/gallery.html');
});

const gallery = (page) => page.locator('#gallery');
const counter = (page) => gallery(page).locator('span.tabular-nums');
const caption = (page) => gallery(page).locator('span.truncate');
const lightbox = (page) => page.getByRole('dialog');

async function openLightbox(page) {
    await gallery(page).locator('[style*="transition: none"]').first().waitFor();
    await gallery(page).click({ position: { x: 200, y: 150 } });
    await expect(lightbox(page)).toBeVisible();
}

/* Whether each bar of a slide has been drawn; a bar drawn from another server cannot be read back and names the refusal. */
function painted(slide, canvas = 'canvas.cape-gallery-ambient-edge') {
    return slide.locator(canvas).evaluateAll((bars) => bars.map((bar) => {
        try {
            return bar.getContext('2d').getImageData(Math.floor(bar.width / 2), Math.floor(bar.height / 2), 1, 1).data[3] > 0;
        } catch (error) {
            return error.name;
        }
    }));
}

async function closeLightbox(page) {
    await page.keyboard.press('Escape');
    await expect(lightbox(page)).toBeHidden();
}

test('the lightbox covers the page without blurring it', async ({ page }) => {
    await openLightbox(page);
    const backdrop = lightbox(page).locator('> div').first();

    await expect(backdrop).toHaveCSS('backdrop-filter', 'none');
    await expect(backdrop).toHaveCSS('opacity', '1');
    expect(await backdrop.evaluate((node) => getComputedStyle(node).backgroundColor)).not.toContain('/');
});

test('a gallery of 120 pictures loads those in sight only, as small copies, and its strip follows from the first to the last', async ({ page }) => {
    const many = page.locator('#many');
    const requested = new Set();

    page.on('request', (request) => request.url().includes('many=') && requested.add(request.url()));
    await page.reload();
    await many.scrollIntoViewIfNeeded();

    const strip = many.locator('.cape-gallery-thumbnails');

    await expect(strip.locator('button')).toHaveCount(25);
    await expect.poll(() => painted(strip.locator('[data-position="0"]'), 'canvas')).toEqual(['SecurityError']);
    await expect(strip.locator('img')).toHaveCount(0);
    expect(requested.size).toBeLessThanOrEqual(27);

    await many.hover();
    await page.keyboard.press('ArrowLeft');
    await expect(many.locator('span.tabular-nums')).toHaveText('120 / 120');
    await expect(strip.locator('[data-position="119"]')).toBeInViewport({ ratio: 1 });
    await expect.poll(() => painted(strip.locator('[data-position="119"]'), 'canvas')).toEqual(['SecurityError']);
    expect(requested.size).toBeLessThan(70);
});

test.describe('trackpad', () => {
    /* A swipe as a trackpad sends it: the fingers push, then the system adds momentum that decays. Returns how far the stage has moved at the last event. */
    const stream = (page, pushes, momentum = true) => page.evaluate(async ([list, tail]) => {
        const target = document.querySelector('.cape-gallery-lightbox .touch-none') ?? document.querySelector('#gallery .group');
        const send = (deltaX, deltaY) => target.dispatchEvent(new WheelEvent('wheel', { deltaX, deltaY, bubbles: true, cancelable: true }));
        const frame = () => new Promise((resolve) => setTimeout(resolve, 16));

        for (const [deltaX, deltaY] of list) {
            send(deltaX, deltaY);
            await frame();
        }

        if (tail) {
            let [deltaX, deltaY] = list.at(-1);

            while (Math.abs(deltaX) > 1 || Math.abs(deltaY) > 1) {
                deltaX *= 0.8;
                deltaY *= 0.8;
                send(deltaX, deltaY);
                await frame();
            }
        }

        const track = document.querySelector('#gallery .group > div');

        return track ? new DOMMatrix(getComputedStyle(track).transform).m41 : 0;
    }, [pushes, momentum]);

    const push = (deltaX, deltaY, count) => Array.from({ length: count }, () => [deltaX, deltaY]);
    const shift = (page) => gallery(page).locator('.group > div').first().evaluate((track) => new DOMMatrix(getComputedStyle(track).transform).m41);

    test('a sideways swipe steps the gallery once, momentum included', async ({ page }) => {
        await stream(page, push(40, 0, 8));

        await expect(counter(page)).toHaveText('2 / 8');
        await page.waitForTimeout(500);
        await expect(counter(page)).toHaveText('2 / 8');

        await stream(page, push(-40, 0, 8));

        await expect(counter(page)).toHaveText('1 / 8');
    });

    test('a slanted swipe still counts as sideways', async ({ page }) => {
        await stream(page, push(24, 36, 10));

        await expect(counter(page)).toHaveText('2 / 8');
    });

    test('scrolling down the page leaves the gallery alone', async ({ page }) => {
        await stream(page, push(4, 40, 10));

        await expect(counter(page)).toHaveText('1 / 8');
        expect(await shift(page)).toBe(0);
    });

    test('the picture follows the fingers and a short nudge snaps back', async ({ page }) => {
        const underTheFingers = await stream(page, push(10, 0, 6), false);

        expect(underTheFingers).toBeLessThan(-30);

        await expect.poll(() => shift(page)).toBe(0);
        await expect(counter(page)).toHaveText('1 / 8');
    });

    test('a second swipe during the momentum of the first steps again', async ({ page }) => {
        await page.evaluate(async () => {
            const target = document.querySelector('#gallery .group');
            const send = (deltaX) => target.dispatchEvent(new WheelEvent('wheel', { deltaX, deltaY: 0, bubbles: true, cancelable: true }));
            const frame = () => new Promise((resolve) => setTimeout(resolve, 16));
            const gesture = async (decayTo) => {
                for (let step = 0; step < 8; step++) {
                    send(40);
                    await frame();
                }

                for (let delta = 32; delta > decayTo; delta *= 0.85) {
                    send(delta);
                    await frame();
                }
            };

            await gesture(8);
            await gesture(1);
        });

        await expect(counter(page)).toHaveText('3 / 8');
    });

    test('a sideways swipe steps the lightbox', async ({ page }) => {
        await openLightbox(page);
        await page.waitForTimeout(500);
        await stream(page, push(40, 6, 10));

        await expect(lightbox(page).getByText('2 / 8')).toBeVisible();
        await expect(lightbox(page).getByRole('button', { name: 'Zoom in' })).toBeVisible();
    });
});

test.describe('preview', () => {
    test('a preview opens at the size of the full picture and never shrinks', async ({ page }) => {
        await gallery(page).locator('[style*="transition: none"]').first().waitFor();

        const stage = await gallery(page).locator('.group').boundingBox();

        await page.evaluate(() => {
            window.__narrowest = Infinity;

            const sample = () => {
                const image = document.querySelector('.cape-gallery-lightbox .cape-gallery-image');

                if (image?.naturalWidth) {
                    window.__narrowest = Math.min(window.__narrowest, image.getBoundingClientRect().width);
                }

                requestAnimationFrame(sample);
            };

            requestAnimationFrame(sample);
        });

        await gallery(page).click({ position: { x: 200, y: 150 } });
        await expect(lightbox(page)).toBeVisible();
        await page.waitForTimeout(1200);

        expect(await page.evaluate(() => window.__narrowest)).toBeGreaterThanOrEqual(Math.floor(stage.width) - 1);
    });
});

test.describe('gallery', () => {
    test('steps with the arrows and shows the current caption', async ({ page }) => {
        await expect(counter(page)).toHaveText('1 / 8');
        await expect(caption(page)).toHaveText('Fjord from above');

        await gallery(page).hover();
        await gallery(page).getByRole('button', { name: 'Next image' }).click();

        await expect(counter(page)).toHaveText('2 / 8');
        await expect(caption(page)).toHaveText('Green ridge');
    });

    test('wraps from the first image to the last', async ({ page }) => {
        await gallery(page).hover();
        await gallery(page).getByRole('button', { name: 'Previous image' }).click();

        await expect(counter(page)).toHaveText('8 / 8');
    });

    test('swipes to the next image', async ({ page }) => {
        const box = await gallery(page).boundingBox();
        const y = box.y + box.height / 2;

        await page.mouse.move(box.x + box.width * 0.8, y);
        await page.mouse.down();
        await page.mouse.move(box.x + box.width * 0.5, y, { steps: 8 });
        await page.mouse.move(box.x + box.width * 0.2, y, { steps: 8 });
        await page.mouse.up();

        await expect(counter(page)).toHaveText('2 / 8');
        await expect(lightbox(page)).toBeHidden();
    });

    test('jumps to a thumbnail', async ({ page }) => {
        await page.getByRole('button', { name: 'Image 4' }).first().click();

        await expect(counter(page)).toHaveText('4 / 8');
        await expect(caption(page)).toHaveText('Waterfall');
    });
});

test.describe('lightbox', () => {
    test('opens on the image the gallery shows', async ({ page }) => {
        await page.getByRole('button', { name: 'Image 3' }).first().click();
        await openLightbox(page);

        await expect(lightbox(page)).toContainText('3 / 8');
        await expect(lightbox(page)).toContainText('Snowfield');
    });

    test('opens with the open button on the image the gallery is still moving to', async ({ page }) => {
        await page.getByRole('button', { name: 'Image 3' }).first().click();
        await gallery(page).getByRole('button', { name: 'Open image' }).click();

        await expect(lightbox(page)).toContainText('3 / 8');
        await expect(lightbox(page)).toContainText('Snowfield');
    });

    test('keeps its bars readable over a white picture and the picture above the shadows of its neighbours', async ({ page }) => {
        await openLightbox(page);

        const surfaces = await lightbox(page).evaluate((node) => [...node.querySelectorAll('.cape-gallery-pill, .cape-gallery-arrow')].map((surface) => getComputedStyle(surface).backgroundColor));

        expect(surfaces.length).toBeGreaterThan(2);

        for (const colour of surfaces) {
            const [red, green, blue, alpha = 1] = colour.match(/[\d.]+/g).map(Number);

            expect(Math.max(red, green, blue)).toBeLessThan(96);
            expect(alpha).toBeGreaterThanOrEqual(0.6);
        }

        const layers = await lightbox(page).evaluate((node) => [...node.querySelectorAll('.cape-gallery-image')].map((image) => getComputedStyle(image.parentElement).zIndex));

        expect(layers).toEqual(['10']);
    });

    test('steps with the keyboard', async ({ page }) => {
        await openLightbox(page);
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('ArrowRight');

        await expect(lightbox(page)).toContainText('3 / 8');
    });

    test('leaves the gallery on the image it closed on', async ({ page }) => {
        await openLightbox(page);
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('ArrowRight');
        await expect(lightbox(page)).toContainText('4 / 8');

        await closeLightbox(page);

        await expect(counter(page)).toHaveText('4 / 8');
        await expect(caption(page)).toHaveText('Waterfall');
    });

    test('keeps the page from shifting sideways when it has a scrollbar', async ({ page }) => {
        await page.addStyleTag({ content: 'body { min-height: 3000px; }' });
        const before = (await gallery(page).boundingBox()).x;

        await openLightbox(page);

        expect((await gallery(page).boundingBox()).x).toBe(before);
        expect(await page.evaluate(() => document.documentElement.style.scrollbarGutter)).toBe('stable');

        await closeLightbox(page);
        expect(await page.evaluate(() => document.documentElement.style.scrollbarGutter)).toBe('');
    });

    test('reserves no gutter when the page has no scrollbar', async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 3400 });
        await openLightbox(page);

        expect(await page.evaluate(() => document.documentElement.style.scrollbarGutter)).toBe('');
    });

    test('opens again after closing', async ({ page }) => {
        await openLightbox(page);
        await lightbox(page).getByRole('button', { name: 'Close' }).click();
        await expect(lightbox(page)).toBeHidden();

        await openLightbox(page);
    });

    test('zooms out first and closes on the second Escape', async ({ page }) => {
        await openLightbox(page);
        await lightbox(page).getByRole('button', { name: 'Zoom in' }).click();
        await expect(lightbox(page).getByRole('button', { name: 'Zoom out' })).toBeVisible();

        await page.keyboard.press('Escape');
        await expect(lightbox(page).getByRole('button', { name: 'Zoom in' })).toBeVisible();

        await closeLightbox(page);
    });

    test('a click beside a zoomed picture closes at once', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 620 });
        await openLightbox(page);
        await page.waitForTimeout(500);
        await page.keyboard.press('+');
        await expect(lightbox(page).getByRole('button', { name: 'Zoom out' })).toBeVisible();
        await page.waitForTimeout(400);

        const image = await lightbox(page).locator('.cape-gallery-image').boundingBox();

        expect(image.x).toBeGreaterThan(200);
        await page.mouse.click(image.x - 80, 400);

        await expect(lightbox(page)).toBeHidden();
    });
});

test.describe('preloading', () => {
    test('the gallery and a preloading thumbnail carry the lightbox mark', async ({ page }) => {
        await expect(gallery(page)).toHaveAttribute('data-cape-lightbox', '');
        await expect(page.locator('#thumb-list img').first()).toHaveAttribute('data-cape-lightbox', '');
    });

    test('a thumbnail on screen has its full picture ready, so the lightbox opens with it', async ({ page }) => {
        await page.locator('#thumb-list').scrollIntoViewIfNeeded();
        await page.waitForTimeout(800);

        await page.evaluate(() => {
            window.__sources = new Set();

            const sample = () => {
                const image = document.querySelector('.cape-gallery-lightbox .cape-gallery-image');

                if (image) {
                    window.__sources.add(image.getAttribute('src'));
                }

                requestAnimationFrame(sample);
            };

            requestAnimationFrame(sample);
        });

        await page.getByRole('button', { name: 'Open Waterfall' }).click();
        await expect(lightbox(page)).toBeVisible();
        await page.waitForTimeout(600);

        expect(await page.evaluate(() => [...window.__sources])).toEqual(['https://picsum.photos/id/1039/1500/1000']);
    });
});

test.describe('openLightbox', () => {
    test('opens the shared lightbox from a list and leaves the gallery alone', async ({ page }) => {
        await page.getByRole('button', { name: 'Open Snowfield' }).click();

        await expect(lightbox(page)).toBeVisible();
        await expect(lightbox(page)).toContainText('3 / 8');

        await closeLightbox(page);
        await expect(counter(page)).toHaveText('1 / 8');
    });

    test('opens again on another picture', async ({ page }) => {
        await page.getByRole('button', { name: 'Open Waterfall' }).click();
        await expect(lightbox(page)).toContainText('4 / 8');
        await closeLightbox(page);

        await page.getByRole('button', { name: 'Open Coastline' }).click();
        await expect(lightbox(page)).toContainText('7 / 8');
    });
});

test.describe('download', () => {
    test('offers every size and saves the chosen one under its file name', async ({ page }) => {
        await openLightbox(page);
        await lightbox(page).getByRole('button', { name: 'Download' }).click();

        const menu = lightbox(page).getByRole('menu');
        await expect(menu.getByRole('menuitem')).toHaveText(['Original (5000 × 3333)', 'Large (1500 × 1000)', 'Small (750 × 500)']);

        const [file] = await Promise.all([
            page.waitForEvent('download'),
            menu.getByRole('menuitem', { name: 'Small (750 × 500)' }).click(),
        ]);

        expect(file.suggestedFilename()).toBe('fjord-from-above-small.jpg');
        await expect(menu).toBeHidden();
    });

    test('shows a spinner on the button while the file loads', async ({ page }) => {
        let release;
        const held = new Promise((resolve) => (release = resolve));

        await page.route('https://picsum.photos/id/1015/5000/3333', async (route) => {
            await held;

            return route.fulfill({ contentType: 'image/jpeg', headers: { 'access-control-allow-origin': '*' }, body: 'jpeg' });
        });

        await openLightbox(page);
        const button = lightbox(page).getByRole('button', { name: 'Download' });
        await button.click();
        await lightbox(page).getByRole('menuitem', { name: 'Original (5000 × 3333)' }).click();

        await expect(button).toHaveAttribute('aria-busy', 'true');
        await expect(button.locator('.animate-spin')).toBeVisible();

        const download = page.waitForEvent('download');
        release();
        expect((await download).suggestedFilename()).toBe('fjord-from-above.jpg');

        await expect(button).toHaveAttribute('aria-busy', 'false');
        await expect(button.locator('.animate-spin')).toHaveCount(0);
    });

    test('closes the menu on Escape and keeps the lightbox open', async ({ page }) => {
        await openLightbox(page);
        await lightbox(page).getByRole('button', { name: 'Download' }).click();
        await expect(lightbox(page).getByRole('menu')).toBeVisible();

        await page.keyboard.press('Escape');

        await expect(lightbox(page).getByRole('menu')).toBeHidden();
        await expect(lightbox(page)).toBeVisible();
    });

    test('closes the menu on a click beside it', async ({ page }) => {
        await openLightbox(page);
        await lightbox(page).getByRole('button', { name: 'Download' }).click();
        await expect(lightbox(page).getByRole('menu')).toBeVisible();

        await lightbox(page).getByRole('button', { name: 'Next image' }).click();

        await expect(lightbox(page).getByRole('menu')).toBeHidden();
    });
});

test.describe('video', () => {
    const media = (page) => page.locator('#media');
    const inline = (page) => page.locator('#inline');

    async function openVideo(page) {
        await media(page).getByRole('button', { name: 'Video 2' }).click();
        await expect(media(page).locator('span.tabular-nums')).toHaveText('2 / 3');
        await media(page).locator('[style*="transition: none"]').first().waitFor();
        await media(page).click({ position: { x: 120, y: 80 } });
        await expect(lightbox(page)).toBeVisible();
    }

    test('fills the bars beside a video from its poster, before and while it plays on the stage', async ({ page }) => {
        await media(page).getByRole('button', { name: 'Video 2' }).click();
        await media(page).locator('[style*="transition: none"]').first().waitFor();
        const still = media(page).locator('[style*="translate3d(0%"]');

        await expect(still).toHaveAttribute('data-ambient', 'y');
        await expect.poll(() => painted(still)).toEqual([true, true]);

        await inline(page).scrollIntoViewIfNeeded();
        const playing = inline(page).locator('[style*="translate3d(0%"]');

        await expect(playing).toHaveAttribute('data-ambient', 'y');
        await expect(playing).toHaveAttribute('style', /--cape-gallery-ambient-bar: 7\.813%/);
        await expect.poll(() => painted(playing)).toEqual([true, true]);
        await expect(inline(page).getByLabel('Bee on a flower')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    });

    test('names a video in the thumbnail strip', async ({ page }) => {
        const thumbnails = media(page).locator('.cape-gallery-thumbnails button');

        await expect(thumbnails.nth(0)).toHaveAttribute('aria-label', 'Image 1');
        await expect(thumbnails.nth(1)).toHaveAttribute('aria-label', 'Video 2');
    });

    test('opens a video playing in the lightbox, without zoom', async ({ page }) => {
        await openVideo(page);

        await expect(lightbox(page).locator('video.cape-gallery-video')).toHaveJSProperty('paused', false);
        await expect(lightbox(page).getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
        await expect(lightbox(page).getByRole('button', { name: 'Zoom in' })).toHaveCount(0);
    });

    test('pauses with Space and mutes with M', async ({ page }) => {
        await openVideo(page);
        await expect(lightbox(page).locator('video.cape-gallery-video')).toHaveJSProperty('paused', false);

        await page.keyboard.press('Space');
        await expect(lightbox(page).locator('video.cape-gallery-video')).toHaveJSProperty('paused', true);

        await page.keyboard.press('m');
        await expect(lightbox(page).locator('video.cape-gallery-video')).toHaveJSProperty('muted', true);
        await expect(lightbox(page).getByRole('button', { name: 'Unmute' })).toBeVisible();
    });

    test('seeks where the seek bar is clicked', async ({ page }) => {
        await openVideo(page);
        await expect(lightbox(page).locator('video.cape-gallery-video')).toHaveJSProperty('paused', false);
        await page.keyboard.press('Space');
        await expect(lightbox(page).locator('video.cape-gallery-video')).toHaveJSProperty('paused', true);

        const seek = lightbox(page).getByRole('slider', { name: 'Seek' });
        await seek.click();

        await expect.poll(async () => Number(await seek.getAttribute('aria-valuenow'))).toBeGreaterThan(40);
        expect(Number(await seek.getAttribute('aria-valuenow'))).toBeLessThan(60);
    });

    test('steps frame by frame with comma and period, pausing first', async ({ page }) => {
        await openVideo(page);
        const element = lightbox(page).locator('video.cape-gallery-video');
        const time = () => element.evaluate((video) => video.currentTime);
        await expect.poll(time).toBeGreaterThan(1);

        await page.keyboard.press('.');
        await expect(element).toHaveJSProperty('paused', true);
        const first = await time();

        await page.keyboard.press('.');
        const second = await time();
        expect(second - first).toBeGreaterThan(0.005);
        expect(second - first).toBeLessThan(0.1);

        await page.keyboard.press(',');
        expect(await time()).toBeCloseTo(first, 3);
    });

    test('keeps the arrow keys for stepping and stops the video on leaving it', async ({ page }) => {
        await openVideo(page);
        await expect(lightbox(page).locator('video.cape-gallery-video')).toHaveJSProperty('paused', false);

        await page.keyboard.press('ArrowRight');

        await expect(lightbox(page)).toContainText('3 / 3');
        await expect(lightbox(page).locator('video.cape-gallery-video')).toHaveCount(0);
    });

    test('plays in place when the lightbox is off', async ({ page }) => {
        await inline(page).click({ position: { x: 120, y: 80 } });

        await expect(inline(page).getByLabel('Bee on a flower')).toHaveJSProperty('paused', false);
        await expect(lightbox(page)).toHaveCount(0);
    });
});

test.describe('embedded player', () => {
    const embeds = (page) => page.locator('#embeds');
    const inline = (page) => page.locator('#embeds-inline');

    async function openEmbed(page) {
        await embeds(page).scrollIntoViewIfNeeded();
        await embeds(page).locator('[style*="transition: none"]').first().waitFor();
        await embeds(page).click({ position: { x: 120, y: 80 } });
        await expect(lightbox(page)).toBeVisible();
    }

    test('shows the poster with a play badge on the stage and in the strip', async ({ page }) => {
        await expect(embeds(page).locator('iframe')).toHaveCount(0);
        await expect(embeds(page).locator('.cape-gallery-play-badge')).toBeVisible();
        await expect(embeds(page).locator('.cape-gallery-thumbnails button').first()).toHaveAttribute('aria-label', 'Video 1');
        await expect.poll(() => painted(embeds(page).locator('.cape-gallery-thumbnails button').first(), 'canvas')).toEqual(['SecurityError']);
    });

    test('plays in the lightbox in a 16:9 frame, without zoom or download, and unloads on stepping away', async ({ page }) => {
        await openEmbed(page);
        const player = lightbox(page).locator('iframe.cape-gallery-embed');

        await expect(player).toHaveAttribute('src', './player.html?autoplay=1');
        await expect(player).toHaveAttribute('title', 'Harbour tour');
        await expect(player).toHaveAttribute('allow', /autoplay/);
        await expect(lightbox(page).getByRole('button', { name: 'Zoom in' })).toHaveCount(0);
        await expect(lightbox(page).getByRole('button', { name: 'Download' })).toHaveCount(0);

        const box = await lightbox(page).locator('.cape-gallery-embed-frame').filter({ has: page.locator('iframe') }).boundingBox();
        expect(box.width / box.height).toBeCloseTo(16 / 9, 1);
        expect(box.width).toBeGreaterThan(900);

        await lightbox(page).getByRole('button', { name: 'Next image' }).click();
        await expect(lightbox(page)).toContainText('2 / 4');
        await expect(player).toHaveCount(0);
    });

    test('stands on the stage in a frame of its own shape, the stage keeping its size and filling the sides from the poster', async ({ page }) => {
        await inline(page).scrollIntoViewIfNeeded();
        await inline(page).locator('[style*="transition: none"]').first().waitFor();
        const stage = inline(page).locator('.group');
        const before = await stage.boundingBox();
        const frameOf = () => stage.locator('.cape-gallery-embed-frame:visible');

        const wide = await frameOf().boundingBox();
        expect(wide.width).toBeCloseTo(before.width, 0);
        expect(wide.width / wide.height).toBeCloseTo(16 / 9, 1);

        await inline(page).locator('.cape-gallery-thumbnails button').nth(3).click();
        await expect(inline(page).locator('span.tabular-nums')).toHaveText('4 / 4');
        await inline(page).locator('[style*="transition: none"]').first().waitFor();

        const upright = await frameOf().boundingBox();
        expect(upright.height).toBeCloseTo(before.height, 0);
        expect(upright.width / upright.height).toBeCloseTo(9 / 16, 1);
        await expect(stage.locator('[data-ambient="x"]')).toHaveCount(1);

        await stage.click({ position: { x: 20, y: 30 } });
        const player = stage.locator('iframe');
        await expect(player).toHaveAttribute('src', './player.html?autoplay=1');
        const playing = await player.boundingBox();
        expect(playing.width).toBeCloseTo(upright.width, 0);
        expect(await stage.boundingBox()).toEqual(before);
    });

    test('takes its own shape in the lightbox', async ({ page }) => {
        await embeds(page).scrollIntoViewIfNeeded();
        await embeds(page).locator('.cape-gallery-thumbnails button').nth(3).click();
        await expect(embeds(page).locator('span.tabular-nums')).toHaveText('4 / 4');
        await embeds(page).locator('[style*="transition: none"]').first().waitFor();
        await embeds(page).click({ position: { x: 120, y: 80 } });
        await expect(lightbox(page).locator('iframe')).toHaveCount(1);

        const box = await lightbox(page).locator('.cape-gallery-embed-frame').filter({ has: page.locator('iframe') }).boundingBox();
        expect(box.width / box.height).toBeCloseTo(9 / 16, 1);
        expect(box.height).toBeGreaterThan(600);
    });

    test('closes with Escape and unloads the player', async ({ page }) => {
        await openEmbed(page);
        await expect(lightbox(page).locator('iframe')).toHaveCount(1);

        await page.keyboard.press('Escape');

        await expect(lightbox(page)).toBeHidden();
        await expect(page.locator('iframe')).toHaveCount(0);
    });

    test('plays in place when the lightbox is off and unloads on stepping away', async ({ page }) => {
        await inline(page).scrollIntoViewIfNeeded();
        await inline(page).locator('[style*="transition: none"]').first().waitFor();
        await expect(inline(page)).toContainText('Harbour tour');

        await inline(page).click({ position: { x: 120, y: 80 } });

        await expect(inline(page).locator('iframe')).toHaveAttribute('src', './player.html?autoplay=1');
        await expect(inline(page).locator('.cape-gallery-play-badge')).toHaveCount(0);
        await expect(inline(page).locator('span.tabular-nums')).toHaveCount(0);
        await expect(lightbox(page)).toHaveCount(0);

        await inline(page).hover();
        await inline(page).getByRole('button', { name: 'Next image' }).click();
        await expect(inline(page).locator('iframe')).toHaveCount(0);
        await expect(inline(page).locator('span.tabular-nums')).toHaveText('2 / 4');
    });
});

test.describe('stage edge', () => {
    test('a neighbour is out of sight at rest and back while the stage moves', async ({ page }) => {
        const slides = gallery(page).locator('.group > div').first().locator('> div');

        await gallery(page).locator('[style*="transition: none"]').first().waitFor();

        await expect(slides.nth(0)).toBeHidden();
        await expect(slides.nth(1)).toBeVisible();
        await expect(slides.nth(2)).toBeHidden();

        await gallery(page).hover();
        await gallery(page).getByRole('button', { name: 'Next image' }).click();

        await expect(slides.nth(2)).toBeVisible();
        await expect(counter(page)).toHaveText('2 / 8');
        await expect(slides.nth(2)).toBeHidden();
    });
});

test.describe('arrow keys on the page', () => {
    const media = (page) => page.locator('#media');

    test('step the gallery under the pointer while nothing has the focus', async ({ page }) => {
        await gallery(page).locator('.group').hover();
        await page.keyboard.press('ArrowRight');
        await expect(counter(page)).toHaveText('2 / 8');

        await page.keyboard.press('ArrowLeft');
        await expect(counter(page)).toHaveText('1 / 8');
        await expect(lightbox(page)).toHaveCount(0);
    });

    test('step the gallery holding the focus, not the one under the pointer', async ({ page }) => {
        await gallery(page).locator('.cape-gallery-thumbnails button').first().focus();
        await media(page).hover();

        await page.keyboard.press('ArrowRight');

        await expect(counter(page)).toHaveText('2 / 8');
        await expect(media(page).locator('span.tabular-nums')).toHaveText('1 / 3');
    });

    test('leave the gallery alone while a field elsewhere has the focus or a modifier is held', async ({ page }) => {
        await page.evaluate(() => document.querySelector('main').prepend(Object.assign(document.createElement('input'), { id: 'note' })));
        await page.locator('#note').focus();
        await gallery(page).locator('.group').hover();

        await page.keyboard.press('ArrowRight');
        await page.locator('#note').blur();
        await page.keyboard.press('Shift+ArrowRight');
        await page.waitForTimeout(500);

        await expect(counter(page)).toHaveText('1 / 8');
    });
});

test.describe('ambient bars', () => {
    const ambient = (page) => page.locator('#ambient');
    const current = (page) => ambient(page).locator('[style*="translate3d(0%"]');

    async function step(page) {
        await ambient(page).locator('.group').first().hover();
        await ambient(page).getByRole('button', { name: 'Next image' }).click();
    }

    test('fills the bars beside a portrait from its own edge, also where its server refuses to be read', async ({ page }) => {
        const refused = [];

        page.on('requestfailed', (request) => request.url().includes('picsum') && refused.push(request.url()));
        await page.route('https://picsum.photos/**', (route) => {
            const [, , , width, height] = new URL(route.request().url()).pathname.split('/');

            return route.fulfill({
                contentType: 'image/svg+xml',
                body: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="teal"/></svg>`,
            });
        });
        await page.reload();
        await ambient(page).scrollIntoViewIfNeeded();

        await expect(current(page)).toHaveAttribute('data-ambient', 'x');
        await expect(current(page)).toHaveAttribute('style', /--cape-gallery-ambient-bar: 27\.778%/);
        await expect(current(page).locator('img')).toHaveClass(/object-contain/);

        await expect.poll(() => painted(current(page))).toEqual(['SecurityError', 'SecurityError']);
        await expect(current(page).locator('canvas').first()).toHaveCSS('filter', 'none');
        expect(new Set(refused).size, 'the server is asked with one picture').toBeLessThanOrEqual(1);
    });

    test('returns a portrait from the full-screen view to where it stands between its bars', async ({ page }) => {
        const still = current(page).locator('img');

        await still.scrollIntoViewIfNeeded();
        await expect(current(page)).toHaveAttribute('data-ambient', 'x');
        await still.click();
        await expect(lightbox(page)).toBeVisible();
        await page.waitForTimeout(600);
        await page.evaluate(() => {
            const follow = () => {
                const picture = document.querySelector('.cape-gallery-lightbox .cape-gallery-image');

                if (picture) {
                    const { left, top, width, height } = picture.getBoundingClientRect();

                    window.landed = { left, top, width, height };
                    requestAnimationFrame(follow);
                }
            };

            follow();
        });
        await closeLightbox(page);

        const landed = await page.evaluate(() => window.landed);
        const stage = await current(page).boundingBox();
        const width = stage.height * (landed.width / landed.height);

        expect(landed.height).toBeCloseTo(stage.height, 0);
        expect(landed.top).toBeCloseTo(stage.y, 0);
        expect(landed.left).toBeCloseTo(stage.x + (stage.width - width) / 2, 0);
        expect(landed.width).toBeLessThan(stage.width / 2);
    });

    test('puts the bars of a panorama above and below', async ({ page }) => {
        await step(page);
        await step(page);

        await expect(current(page)).toHaveAttribute('data-ambient', 'y');
    });

    test('crops a picture close to the stage ratio instead', async ({ page }) => {
        await ambient(page).locator('img').nth(1).waitFor();
        for (let index = 0; index < 3; index++) {
            await step(page);
        }

        await expect(current(page).locator('img')).toHaveClass(/object-cover/);
        await expect(current(page)).not.toHaveClass(/cape-gallery-ambient/);
    });

    test('fills the bars beside a video without a poster from its first frame', async ({ page }) => {
        const bare = page.locator('#ambient-video');
        const slide = bare.locator('[style*="translate3d(0%"]');

        await bare.scrollIntoViewIfNeeded();
        await expect(slide).toHaveAttribute('data-ambient', 'y');
        await expect(slide.locator('canvas.cape-gallery-ambient-edge')).toHaveCount(2);
        await expect(slide.locator('video')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');

        await expect.poll(() => painted(slide)).toEqual([true, true]);
    });

    test('fills them from a video of another server without CORS headers, drawing and never reading it', async ({ page }) => {
        const errors = [];
        const foreign = page.locator('#ambient-foreign');
        const slide = foreign.locator('[style*="translate3d(0%"]');

        page.on('pageerror', (error) => errors.push(error.message));
        await foreign.scrollIntoViewIfNeeded();
        await expect(slide).toHaveAttribute('data-ambient', 'y');

        await expect.poll(() => painted(slide)).toEqual(['SecurityError', 'SecurityError']);
        expect(errors).toEqual([]);
    });
});
