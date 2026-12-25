import test from 'node:test';
import assert from 'node:assert/strict';
import { blursOf, blursToAgree, newBlurs } from '../../scripts/blurs.mjs';

// Never fails on purpose: a new blur calls for a word with the maintainer, it does not hold up a test run or a release.
test('a blur nobody agreed to is reported', (t) => {
    for (const { file, line, blur } of blursToAgree()) {
        const notice = `New blur "${blur}" in ${file}:${line}. Ask the maintainer before keeping it, then add it to scripts/blurs.mjs.`;

        t.diagnostic(notice);

        if (process.env.GITHUB_ACTIONS) {
            console.log(`\n::warning file=${file},line=${line}::${notice}`);
        }
    }
});

test('a blur is found as a filter, a class and an SVG effect, a field losing the focus is none', () => {
    const source = [
        'filter: blur(44px) saturate(1.2);',
        'backdrop-filter: blur(var(--glass));',
        'class="hover:backdrop-blur-sm blur-[2px] backdrop-blur"',
        '<feGaussianBlur stdDeviation="4" />',
        'event.target.blur(); function blur() {} elements.field?.()?.blur();',
    ].join('\n');

    assert.deepEqual(blursOf(source).map(({ blur, line }) => `${line} ${blur}`), [
        '1 blur(44px)',
        '2 blur(var(--glass)',
        '3 backdrop-blur-sm',
        '3 blur-[2px]',
        '3 backdrop-blur',
        '4 <feGaussianBlur',
    ]);
});

test('an agreed blur covers one place, a second one like it is new', () => {
    const source = 'backdrop-filter: blur(6px);\nbackdrop-filter: blur(6px);\nfilter: blur(8px);';

    assert.deepEqual(newBlurs(source, ['blur(6px)']), [{ blur: 'blur(6px)', line: 2 }, { blur: 'blur(8px)', line: 3 }]);
});
