import { expect, test } from '@playwright/test';
import { componentPages, walk, walkUnfolded } from './docs.js';

function wrongCursors(scope) {
    const clickable = 'button, a[href], summary, select, [role=button], [role=tab], [role=radio], [role=checkbox], [role=switch], [role=option], [role=menuitem], [role=menuitemradio], [role=menuitemcheckbox], [role=gridcell][tabindex], input[type=checkbox], input[type=radio], input[type=file], input[type=range]';
    // The file manager keeps the arrow on what a click selects, as a desktop file browser does.
    const deliberate = '.cape-file-manager *';
    const own = ['zoom-in', 'zoom-out', 'grab', 'grabbing', 'col-resize', 'row-resize'];
    const wrong = [];

    document.querySelectorAll(clickable).forEach((node) => {
        const inStage = Boolean(node.closest('.doc-example__stage'));
        const unfolded = !node.closest('#app') || (inStage && node.closest('[role=dialog], [role=listbox], [role=menu], [role=grid], [role=tabpanel]'));

        if (scope === 'stage' ? !inStage : !unfolded) {
            return;
        }

        const style = getComputedStyle(node);

        if (style.display === 'none' || style.visibility === 'hidden' || node.getBoundingClientRect().width === 0 || node.matches(deliberate) || own.includes(style.cursor)) {
            return;
        }

        const disabled = node.matches(':disabled, [aria-disabled=true]') || Boolean(node.closest('[aria-disabled=true], fieldset:disabled'));
        const expected = disabled ? 'not-allowed' : 'pointer';

        if (style.cursor !== expected) {
            const role = node.getAttribute('role') ? `[role=${node.getAttribute('role')}]` : '';
            const part = (node.className.toString().match(/cape-[a-z_-]+/) ?? [''])[0];

            wrong.push(`${node.tagName.toLowerCase()}${role}${disabled ? ':disabled' : ''} shows ${style.cursor}, expected ${expected} (${part || (node.textContent ?? '').trim().slice(0, 20)})`);
        }
    });

    return [...new Set(wrong)];
}

test('shows the pointer on everything a click acts on', async ({ page }) => {
    expect(await walk(page, componentPages, wrongCursors, 'stage')).toEqual({});
});

test('shows the pointer inside opened menus, lists, dialogs and calendars', async ({ page }) => {
    expect(await walkUnfolded(page, componentPages, wrongCursors, 'unfolded')).toEqual({});
});
