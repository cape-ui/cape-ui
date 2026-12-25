import test from 'node:test';
import assert from 'node:assert/strict';
import { effectsOf, effectsToAgree, newEffects } from '../../scripts/effects.mjs';

// Never fails on purpose: a new effect calls for a word with the maintainer, it does not hold up a test run or a release.
test('a costly effect nobody agreed to is reported', (t) => {
    for (const { file, line, kind, effect } of effectsToAgree()) {
        const notice = `New ${kind} "${effect}" in ${file}:${line}. Ask the maintainer before keeping it, then add it to scripts/effects.mjs.`;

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

    assert.deepEqual(effectsOf(source).map(({ effect, line }) => `${line} ${effect}`), [
        '1 blur(44px)',
        '2 blur(var(--glass)',
        '3 backdrop-blur-sm',
        '3 blur-[2px]',
        '3 backdrop-blur',
        '4 <feGaussianBlur',
    ]);
});

test('an endless animation is found in styles, classes and scripts, a spinner and a skeleton are none', () => {
    const source = [
        'animation: glow 2s linear infinite;',
        'animation-iteration-count: infinite;',
        'class="animate-ping animate-[glow_2s_infinite]"',
        'node.animate(frames, { iterations: Infinity });',
        '<animate repeatCount="indefinite" />',
        'class="animate-spin animate-pulse" // an infinite list',
        'animation: rise 200ms ease-out;',
    ].join('\n');

    assert.deepEqual(effectsOf(source).map(({ kind, line }) => `${line} ${kind}`), [1, 2, 3, 3, 4, 5].map((line) => `${line} endless animation`));
});

test('an agreed effect covers one place, a second one like it is new', () => {
    const source = 'backdrop-filter: blur(6px);\nbackdrop-filter: blur(6px);\nfilter: blur(8px);';

    assert.deepEqual(newEffects(source, ['blur(6px)']).map(({ effect, line }) => `${line} ${effect}`), ['2 blur(6px)', '3 blur(8px)']);
});
