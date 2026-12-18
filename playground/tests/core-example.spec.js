import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

const root = fileURLToPath(new URL('../../', import.meta.url));
const example = readFileSync(`${root}docs/core.md`, 'utf8').match(/```html\n([\s\S]*?)```/)[1];

test('the complete example of the core guide works as written', async ({ page }) => {
    const problems = [];

    page.on('pageerror', (error) => problems.push(error.message));
    await page.route('**/core-example', (route) => route.fulfill({
        contentType: 'text/html',
        body: example.replace('https://cdn.jsdelivr.net/npm/@cape-ui/cape-ui/src', `/@fs${root}src`),
    }));
    await page.goto('/core-example');

    const button = page.getByRole('button', { name: 'Berth' });
    const list = page.getByRole('listbox');

    await expect(button).toHaveText('Choose a berth');
    await button.click();
    await list.getByRole('option', { name: 'South pier' }).click();
    await expect(button).toHaveText('South pier');
    await expect(list).toBeHidden();
    await expect(button).toBeFocused();

    await page.keyboard.press('Enter');
    await expect(list).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(button).toHaveText('Island quay');

    await button.click();
    await page.keyboard.press('n');
    await page.keyboard.press('Enter');
    await expect(button).toHaveText('North pier');

    await button.click();
    await page.keyboard.press('Escape');
    await expect(list).toBeHidden();

    await button.click();
    await page.mouse.click(600, 500);
    await expect(list).toBeHidden();
    expect(problems).toEqual([]);
});
