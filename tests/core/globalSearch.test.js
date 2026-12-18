import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGlobalSearch, indexHits, shortcutHint, stepAround } from '../../src/core/search/globalSearch.js';
import { createRecentHits, rememberHit } from '../../src/core/search/recentHits.js';
import { createSearchTips } from '../../src/core/search/searchTips.js';

const BERTHS = { key: 'berths', label: 'Berths', hits: [{ url: '/berths/4', title: 'Berth 4' }, { url: '/berths/7', title: 'Berth 7' }] };
const BOATS = { key: 'boats', label: 'Boats', hits: [{ url: '/boats/heron', title: 'Heron', icon: 'sail' }] };

function mount(answer = { groups: [BERTHS, BOATS], icons: { sail: 'SailGlyph' } }, overrides = {}) {
    const settings = { searchUrl: '/search', recentUrl: '/recent', recentKey: 'harbour.recent', recentLimit: 2, shortcut: 'k', ...overrides };
    const calls = [];
    const sent = [];
    const visited = [];
    const icons = {};
    const http = {
        get: async (url, options) => {
            calls.push(options.params.q);

            return { data: { data: options.params.q === '' ? { tips: [{ example: 'berth:4', description: 'A berth by number' }], recent: [BERTHS.hits[1]] } : answer } };
        },
        send: async (...args) => { sent.push(args); },
    };
    const search = createGlobalSearch({
        read: () => settings,
        words: () => ({ all: 'Everything', recent: 'Lately' }),
        icons,
        http,
        navigate: (url) => visited.push(url),
        afterRender() {},
    });

    return { search, settings, calls, sent, visited, icons };
}

const wait = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));
const key = (name) => ({ key: name, prevented: false, preventDefault() { this.prevented = true; } });

test('hits are numbered across the groups', () => {
    const indexed = indexHits([BERTHS, BOATS]);

    assert.deepEqual(indexed.map((group) => group.hits.map((entry) => entry.index)), [[0, 1], [2]]);
});

test('the shortcut reads as the platform writes it', () => {
    assert.equal(shortcutHint('k', true), '⌘K');
    assert.equal(shortcutHint('K', false), 'Ctrl K');
    assert.equal(shortcutHint(false, true), '');
});

test('stepping wraps around at both ends', () => {
    assert.equal(stepAround(0, -1, 3), 2);
    assert.equal(stepAround(2, 1, 3), 0);
});

test('a remembered hit moves to the front and the list keeps its limit', () => {
    const kept = rememberHit(['/a', '/b', '/c'], '/b', (entry) => entry === '/b', 2);

    assert.deepEqual(kept, ['/b', '/a']);
});

test('opening asks for tips and the hits kept on the server', async () => {
    const { search, calls } = mount();

    search.open();
    await wait();

    assert.deepEqual(calls, ['']);
    assert.equal(search.view().isOpen, true);
    assert.equal(search.view().tips.length, 1);
    assert.deepEqual(search.view().visibleGroups, [{ key: 'recent', label: 'Lately', hits: [BERTHS.hits[1]] }]);
});

test('typing searches after a pause and shows a tab per group', async () => {
    const { search, calls, icons } = mount();

    search.setQuery('b');
    search.setQuery('be');
    assert.equal(search.view().showsTabs, false);

    await wait(200);

    assert.deepEqual(calls, ['be']);
    assert.equal(icons.sail, 'SailGlyph');
    assert.equal(search.view().total, 3);
    assert.deepEqual(search.view().tabs.map((tab) => [tab.label, tab.count]), [['Everything', 3], ['Berths', 2], ['Boats', 1]]);
    assert.equal(search.view().showsTabs, true);
});

test('the arrows walk the hits and the groups, Enter visits', async () => {
    const { search, visited, sent } = mount();

    search.setQuery('be');
    await wait(200);

    search.keydown(key('ArrowUp'));
    assert.equal(search.view().activeIndex, 2);

    search.keydown(key('ArrowRight'));
    assert.equal(search.view().activeGroup, 'berths');
    assert.equal(search.view().activeIndex, 0);

    search.keydown(key('ArrowDown'));
    search.keydown(key('Enter'));

    assert.deepEqual(visited, ['/berths/7']);
    assert.equal(sent[0][0], '/recent');
    assert.equal(search.view().query, '');
    assert.equal(search.view().isOpen, false);
    assert.deepEqual(search.view().visibleGroups[0].hits, [BERTHS.hits[1]]);
});

test('a chosen group that stops answering stays as an empty tab', async () => {
    const answer = { groups: [BERTHS, BOATS] };
    const { search } = mount(answer);

    search.setQuery('he');
    await wait(200);
    search.selectGroup('boats');

    answer.groups = [BERTHS];
    search.setQuery('her');
    await wait(200);

    assert.deepEqual(search.view().missingGroup, { key: 'boats', label: 'Boats' });
    assert.deepEqual(search.view().tabs.at(-1), { key: 'boats', label: 'Boats', count: 0 });
    assert.deepEqual(search.view().visibleGroups, []);
});

test('emptying the field drops the hits at once', async () => {
    const { search } = mount();

    search.setQuery('be');
    await wait(200);
    search.setQuery(' ');

    assert.equal(search.view().total, 0);
    assert.equal(search.view().hasQuery, false);
});

test('a failed search says so and a retry asks again', async () => {
    const { search, calls } = mount();
    let fail = true;
    const failing = createGlobalSearch({
        read: () => ({ searchUrl: '/search', recentUrl: '/recent', shortcut: 'k' }),
        words: () => ({ all: '', recent: '' }),
        icons: {},
        http: { get: async () => { if (fail) { throw new Error('offline'); } return { data: { data: { groups: [BOATS] } } }; } },
        navigate() {},
        afterRender() {},
    });

    failing.setQuery('heron');
    await wait(200);
    assert.equal(failing.view().hasError, true);
    assert.equal(failing.view().isLoading, false);

    fail = false;
    failing.retry();
    await wait();

    assert.equal(failing.view().hasError, false);
    assert.equal(failing.view().total, 1);
    assert.deepEqual(calls, []);
    search.destroy();
});

test('the shortcut toggles the search', () => {
    const { search } = mount();

    search.onGlobalKeydown({ key: 'K', ctrlKey: true, preventDefault() {} });
    assert.equal(search.view().isOpen, true);

    search.onGlobalKeydown({ key: 'k', metaKey: true, preventDefault() {} });
    search.onGlobalKeydown({ key: 'k', preventDefault() {} });
    assert.equal(search.view().isOpen, false);
});

test('without storage the browser keeps recent hits for the session only', () => {
    const recent = createRecentHits('harbour.recent', 2, null, null);

    recent.remember({ url: '/boats/heron', icon: 'sail' }, 'SailGlyph');
    recent.remember({ url: '/berths/4' });
    recent.remember({ url: '/boats/heron', icon: 'sail' }, 'SailGlyph');
    recent.remember({ url: '/berths/7' });

    assert.deepEqual(recent.store.get().hits.map((hit) => hit.url), ['/berths/7', '/boats/heron']);
});

test('search tips take the width of their anchor and close on a pick', () => {
    const picked = [];
    const tips = createSearchTips({ emit: (name, value) => picked.push([name, value]), elements: { anchor: () => ({ offsetWidth: 480 }) } });

    tips.toggle();
    assert.deepEqual(tips.view(), { isOpen: true, width: 480 });

    tips.pick({ example: 'berth:4' });

    assert.equal(tips.view().isOpen, false);
    assert.deepEqual(picked, [['pick', 'berth:4']]);
});

test('a hit remembered now brings its icon along without a reload', () => {
    const recent = createRecentHits('harbour.recent', 2, null, null);

    recent.remember({ url: '/boats/heron', title: 'Heron', icon: 'sail' }, 'SailGlyph');

    assert.deepEqual(recent.store.get().icons, { sail: 'SailGlyph' });
});
