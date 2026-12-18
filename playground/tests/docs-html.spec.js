import { expect, test } from '@playwright/test';
import { SURROUNDINGS, clearSnippet, drawSnippet, snippets } from '../support/htmlSnippets.js';

test('the docs offer HTML for their looks and for every example that is markup alone', () => {
    expect(snippets.length).toBeGreaterThan(60);
});

test('every piece of HTML the docs show draws, and its script runs, without an error', async ({ page }) => {
    // Several hundred pieces, drawn one after the other; the default 30 seconds are too short once the suite runs in parallel.
    test.setTimeout(180_000);

    const heard = [];

    page.on('pageerror', (error) => heard.push(error.message));
    page.on('console', (message) => message.type() === 'error' && heard.push(message.text()));
    await page.route('**/api/**', (route) => route.fulfill({ json: { data: { rows: [{ id: 1 }], meta: { paginated: false } } } }));
    await page.goto('/elements-blank.html');
    await page.waitForFunction(() => window.Cape && customElements.get('cape-button'));
    await page.evaluate((surroundings) => Object.assign(window, surroundings), SURROUNDINGS);

    const failed = [];

    for (const snippet of snippets) {
        heard.length = 0;

        const thrown = await page.evaluate(drawSnippet, snippet.html);
        const unknown = await page.evaluate(() => [...window.drawnSnippet.querySelectorAll('*')].filter((node) => node.localName.startsWith('cape-') && !['cape-slot', 'cape-parked'].includes(node.localName) && !customElements.get(node.localName)).map((node) => node.localName));

        await page.evaluate(clearSnippet);

        const drawn = [...unknown, ...thrown];

        if (heard.length || drawn.length) {
            failed.push({ name: snippet.name, problems: [...drawn, ...heard.slice(0, 2)] });
        }
    }

    expect(failed).toEqual([]);
});
