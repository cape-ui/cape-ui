import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createPagination, pageChoices, pageWindow, scrollTopFor } from '../../src/core/datagrid/pagination.js';

test('the page window slides inward at the ends instead of shrinking', () => {
    assert.deepEqual(pageWindow(1, 20, 7), [1, 2, 3, 4, 5, 6, 7]);
    assert.deepEqual(pageWindow(10, 20, 7), [7, 8, 9, 10, 11, 12, 13]);
    assert.deepEqual(pageWindow(20, 20, 7), [14, 15, 16, 17, 18, 19, 20]);
    assert.deepEqual(pageWindow(2, 3, 7), [1, 2, 3]);
    assert.deepEqual(pageChoices(2), [{ value: 1, label: '1' }, { value: 2, label: '2' }]);
});

test('a target is scrolled to only when it has left above the margin', () => {
    assert.equal(scrollTopFor(40, 900, 12), null);
    assert.equal(scrollTopFor(-200, 900, 12), 688);
});

test('the pagination remembers the page asked for until the answer is in', () => {
    const settings = { meta: { page: 3, lastPage: 9, total: 88 }, pageCount: 7, narrowPageCount: 5, scroll: false };
    const emitted = [];
    const pagination = createPagination({ read: () => settings, emit: (name, page) => emitted.push([name, page]) });

    assert.deepEqual(pagination.view().pages, [1, 2, 3, 4, 5, 6, 7]);
    assert.deepEqual(pagination.view().narrowPages, [1, 2, 3, 4, 5]);
    assert.equal(pagination.view().total, 88);

    pagination.goToPage(4);
    assert.deepEqual(emitted, [['page-change', 4]]);
    assert.equal(pagination.view().pendingPage, 4);

    settings.loading = true;
    pagination.sync();
    assert.equal(pagination.view().pendingPage, 4);

    settings.loading = false;
    pagination.sync();
    assert.equal(pagination.view().pendingPage, null);
});

test('a pagination without meta stands on its only page', () => {
    const pagination = createPagination({ read: () => ({ meta: {}, pageCount: 7, narrowPageCount: 5 }), emit: () => {} });

    assert.deepEqual([pagination.view().currentPage, pagination.view().lastPage, pagination.view().total], [1, 1, 0]);
    assert.deepEqual(pagination.view().pages, [1]);
});

test('a page asked for that nothing loads is forgotten after two seconds, one that loads is kept', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });

    const settings = { meta: { page: 3, lastPage: 9, total: 88 }, pageCount: 7, narrowPageCount: 5, scroll: false, loading: false };
    const pagination = createPagination({ read: () => settings, emit() {} });

    pagination.goToPage(4);
    t.mock.timers.tick(1999);
    assert.equal(pagination.view().pendingPage, 4);
    t.mock.timers.tick(1);
    assert.equal(pagination.view().pendingPage, null);

    pagination.goToPage(5);
    settings.loading = true;
    pagination.sync();
    t.mock.timers.tick(5000);
    assert.equal(pagination.view().pendingPage, 5);
    pagination.destroy();
});

test('the pages that stay where room is short are always among those on show', () => {
    for (let page = 1; page <= 9; page++) {
        const { pages, narrowPages } = createPagination({ read: () => ({ meta: { page, lastPage: 9 }, pageCount: 7, narrowPageCount: 5 }), emit() {} }).view();

        assert.equal(narrowPages.length, 5);
        assert.ok(narrowPages.includes(page));
        assert.ok(narrowPages.every((shown) => pages.includes(shown)));
    }
});
