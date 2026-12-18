import assert from 'node:assert/strict';
import test from 'node:test';
import { tintOf, tintStyle } from '../../src/core/theme/tint.js';

test('a colour resolves through the palette of the section, or passes as it is', () => {
    const section = { colors: { dinghy: '#0ea5e9' } };

    assert.equal(tintOf(section, 'dinghy'), '#0ea5e9');
    assert.equal(tintOf(section, '#db2777'), '#db2777');
    assert.equal(tintOf({}, 'linear-gradient(90deg, red, blue)'), 'linear-gradient(90deg, red, blue)');
    assert.equal(tintOf(section, null), null);
    assert.equal(tintOf(section, ''), null);
});

test('the style carries the colour in one variable, or nothing', () => {
    assert.deepEqual(tintStyle('#0ea5e9'), { '--cape-color': '#0ea5e9' });
    assert.equal(tintStyle(null), null);
});
