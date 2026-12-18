import { chromium } from '@playwright/test';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1140, height: 250 }, deviceScaleFactor: 1 });
const shots = [];

for (const key of ['a', 'b', 'c', 'd', 'e', 'f']) {
    const part = await browser.newPage({ viewport: { width: 380, height: 250 } });
    await part.goto(`file://${process.argv[2]}/${key}.html`);
    shots.push((await part.screenshot()).toString('base64'));
    await part.close();
}

await page.setViewportSize({ width: 1140, height: 500 });
await page.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(3,380px)">${shots.map((shot) => `<img src="data:image/png;base64,${shot}" style="outline:1px solid #ddd">`).join('')}</body>`);
await page.screenshot({ path: process.argv[3] });
await browser.close();
