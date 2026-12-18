import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../docs', import.meta.url));

const OPENED_BY_PLAIN_BUTTON = ['modal', 'form-modal', 'confirm', 'sheet', 'popover', 'menu', 'toast', 'global-search', 'icon-picker', 'color-picker'];
const TRIGGERS = '[aria-haspopup], [aria-expanded="false"], [role=combobox]';

function pagesIn(folder) {
    return readdirSync(`${root}/${folder}`).filter((name) => name.endsWith('.md')).map((name) => name.replace(/\.md$/, ''));
}

export const componentPages = pagesIn('components').filter((slug) => slug !== 'index').map((slug) => `components/${slug}`);

export const everyPage = [
    ...pagesIn('.').map((slug) => (slug === 'index' ? '' : slug)),
    'components/',
    ...componentPages,
    ...pagesIn('blocks').map((slug) => (slug === 'index' ? 'blocks/' : `blocks/${slug}`)),
];

function collector() {
    const findings = {};

    return {
        findings,
        add(path, found) {
            if (found.length) {
                findings[path] = [...new Set([...(findings[path] ?? []), ...found])];
            }
        },
    };
}

async function open(page, path) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(300);
}

export async function walk(page, paths, measure, argument) {
    const { findings, add } = collector();

    for (const path of paths) {
        await open(page, path);
        add(path, await page.evaluate(measure, argument));
    }

    return findings;
}

export async function walkUnfolded(page, paths, measure, argument) {
    const { findings, add } = collector();

    for (const path of paths) {
        await open(page, path);

        const slug = path.split('/').pop();
        const selector = OPENED_BY_PLAIN_BUTTON.includes(slug) ? `.doc-example__stage :is(button, ${TRIGGERS})` : `.doc-example__stage :is(${TRIGGERS})`;
        const count = Math.min(await page.locator(selector).count(), 14);

        for (let index = 0; index < count; index += 1) {
            const trigger = page.locator(selector).nth(index);

            if (!(await trigger.isVisible().catch(() => false)) || !(await trigger.isEnabled().catch(() => false))) {
                continue;
            }

            await trigger.click({ timeout: 1500 }).catch(() => {});
            await page.waitForTimeout(350);
            add(path, await page.evaluate(measure, argument));

            await page.keyboard.press('Escape');
            await page.waitForTimeout(150);
            await page.keyboard.press('Escape');
            await page.waitForTimeout(150);
        }
    }

    return findings;
}
