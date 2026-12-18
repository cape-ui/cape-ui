import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createTableFrame, declaredOffset, fitHeight, fitStyle, footerLifts, toolbarLifts } from '../../src/core/datagrid/tableFrame.js';

const styles = (declared) => ({ getPropertyValue: (name) => declared[name] ?? '' });

test('a declared offset wins over the fallback', () => {
    assert.equal(declaredOffset(styles({ '--table-float-top': '64px' }), '--table-float-top', 12), 64);
    assert.equal(declaredOffset(styles({}), '--table-float-top', 12), 12);
});

test('a fixed height is taken as given or measured from the screen', () => {
    assert.deepEqual(fitStyle(false, 500), {});
    assert.deepEqual(fitStyle(true, null), {});
    assert.deepEqual(fitStyle(true, 500), { height: '500px' });
    assert.deepEqual(fitStyle(320, null), { height: '320px' });
    assert.deepEqual(fitStyle('60vh', null), { height: '60vh' });
    assert.equal(fitHeight(900, 200, 12), 688);
    assert.equal(fitHeight(900, 800, 12), 240);
});

test('a bar lifts only while it has left the screen and enough of the table remains', () => {
    assert.equal(toolbarLifts({ top: -300, bottom: 900 }, 12, 60), true);
    assert.equal(toolbarLifts({ top: 40, bottom: 900 }, 12, 60), false);
    assert.equal(toolbarLifts({ top: -300, bottom: 150 }, 12, 60), false);
    assert.equal(toolbarLifts({ top: -300, bottom: 900 }, 12, 0), false);
    assert.equal(footerLifts({ top: 100, bottom: 2000 }, 888, 50), true);
    assert.equal(footerLifts({ top: 100, bottom: 700 }, 888, 50), false);
    assert.equal(footerLifts({ top: 800, bottom: 2000 }, 888, 50), false);
});

test('the frame names its mode and scrolls its own rows on a page change', () => {
    const settings = { mode: 'cards', fixedHeight: 400, pageScroll: true, floatTopOffset: 12, floatBottomOffset: 12 };
    const emitted = [];
    const scrolled = [];
    const frame = createTableFrame({
        read: () => settings,
        emit: (name, page) => emitted.push([name, page]),
        elements: { body: () => ({ scrollTo: (target) => scrolled.push(target) }) },
    });

    assert.equal(frame.view().isCards, true);
    assert.equal(frame.view().isTable, false);
    assert.equal(frame.view().fits, true);
    assert.deepEqual(frame.view().fitStyle, { height: '400px' });
    assert.deepEqual(frame.view().toolbar, { up: false, leaving: false, style: { left: '0px', width: '0px', top: '12px' } });

    frame.changePage(2);
    assert.deepEqual(emitted, [['page-change', 2]]);
    assert.deepEqual(scrolled, [{ top: 0 }]);

    settings.fixedHeight = false;
    settings.mode = 'table';
    frame.changePage(3);
    assert.equal(scrolled.length, 1);
    assert.equal(frame.view().isTable, true);
});
