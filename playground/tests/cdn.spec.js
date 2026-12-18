import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

const root = fileURLToPath(new URL('../../', import.meta.url));
const guide = readFileSync(`${root}docs/installation.md`, 'utf8');
const pageOf = (flavour) => guide.match(new RegExp(`\`\`\`html flavour=${flavour}\\n(<!doctype[\\s\\S]*?)\`\`\``))[1];

test.describe.configure({ mode: 'serial' });

test.beforeAll(() => {
    execFileSync('node', ['cdn/build.mjs'], { cwd: `${root}playground` });
});

test('the CDN folder holds one script per flavour, one stylesheet and the licences', () => {
    expect(readdirSync(`${root}dist`, { recursive: true }).filter((file) => file.includes('.')).sort()).toEqual(['THIRD-PARTY-LICENSES.txt', 'cape.css', 'html/cape.js', 'vue/cape.js']);
});

const EXTRAS = {
    html: `<cape-wysiwyg-editor id="editor"></cape-wysiwyg-editor><cape-heroicon-picker id="picker"></cape-heroicon-picker><cape-named-heroicon name="heroicon-s-star" class="size-6 named"></cape-named-heroicon>`,
    vue: `<div id="app"><div id="editor"><cape-editor v-model="text"></cape-editor></div><div id="picker"><cape-picker v-model="icon"></cape-picker></div><cape-named name="heroicon-s-star" class="size-6 named"></cape-named></div>
        <script>Vue.createApp({ components: { CapeEditor: Cape.WysiwygEditor, CapePicker: Cape.HeroiconPicker, CapeNamed: Cape.NamedHeroicon }, data: () => ({ text: '', icon: '' }) }).use(Cape.cape).mount('#app');</script>`,
};

async function open(page, body) {
    const problems = [];

    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => ['error', 'warning'].includes(message.type()) && problems.push(message.text()));
    await page.route('https://cdn.jsdelivr.net/npm/**', (route) => {
        const path = new URL(route.request().url()).pathname;

        if (path.includes('/@tailwindcss/browser@')) {
            return route.fulfill({ path: `${root}playground/node_modules/@tailwindcss/browser/dist/index.global.js` });
        }

        return route.fulfill({ path: path.includes('/vue@3/') ? `${root}playground/node_modules/vue/${path.split('/vue@3/')[1]}` : `${root}${path.split('/cape-ui/')[1]}` });
    });
    await page.route('**/cdn-page', (route) => route.fulfill({ contentType: 'text/html', body }));
    await page.goto('/cdn-page');

    return problems;
}

for (const flavour of ['vue', 'html']) {
    test(`the page without a build works as written: ${flavour}`, async ({ page }) => {
        const problems = await open(page, pageOf(flavour));

        await page.getByRole('textbox', { name: 'Boat name' }).fill('Heron');
        await expect(page.getByRole('button', { name: 'Book berth' })).toHaveCSS('height', '36px');
        await page.getByRole('button', { name: 'Book berth' }).click();
        await expect(page.getByRole('dialog')).toContainText(flavour === 'vue' ? 'Heron' : 'Berth 4');
        await page.keyboard.press('Escape');
        await expect(page.getByRole('dialog')).toBeHidden();
        expect(problems).toEqual([]);
    });

    test(`the text editor and the Heroicons come with the script: ${flavour}`, async ({ page }) => {
        const problems = await open(page, pageOf(flavour).replace(/<body>[\s\S]*<\/body>/, () => `<body>${EXTRAS[flavour]}</body>`));

        await expect(page.locator('svg.named path').first()).toBeVisible();

        await page.locator('#editor').getByRole('button', { name: 'Bold' }).click();
        await expect(page.locator('#editor .ProseMirror')).toBeFocused();
        await page.keyboard.type('Heron');
        await expect(page.locator('#editor strong')).toHaveText('Heron');

        await page.locator('#picker').getByRole('button').first().click();
        await page.getByRole('searchbox').or(page.getByPlaceholder(/search/i)).first().fill('academic');
        await page.getByRole('button', { name: /academic/i }).or(page.getByRole('option', { name: /academic/i })).first().click();
        await expect(page.locator('#picker')).toContainText(/academic/i);
        await expect(page.locator('#picker svg').first()).toBeVisible();
        expect(problems).toEqual([]);
    });
}

const TAILWIND = '<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>';
const OWN_STYLES = {
    'no styles of its own': '',
    'own tokens': '<style type="text/tailwindcss">@theme { --color-harbour: #0ea5e9; }</style>',
    'a full import': '<style type="text/tailwindcss">@import "tailwindcss"; @theme { --color-harbour: #0ea5e9; }</style>',
};

for (const [name, styles] of Object.entries(OWN_STYLES)) {
    for (const colorScheme of ['light', 'dark']) {
        test(`Tailwind in the browser leaves the look of the components alone: ${name}, system ${colorScheme}`, async ({ page }) => {
            await page.emulateMedia({ colorScheme });

            const body = `<body><cape-card id="card">Berth 4</cape-card><p id="own" class="bg-cape-primary-600 pt-[13px]">Own markup</p></body>`;
            const problems = await open(page, pageOf('html').replace('</head>', () => `${TAILWIND}${styles}</head>`).replace(/<body>[\s\S]*<\/body>/, () => body));
            const card = page.locator('.cape-card');

            await expect(page.locator('#own')).toHaveCSS('padding-top', '13px');
            await expect(page.locator('#own')).toHaveCSS('background-color', 'rgb(13, 148, 136)');
            await expect(card).toHaveCSS('background-color', 'rgb(255, 255, 255)');
            await page.evaluate(() => document.documentElement.classList.add('dark'));
            await expect(card).toHaveCSS('background-color', 'oklch(0.21 0.034 264.665)');
            expect(problems).toEqual([]);
        });
    }
}
