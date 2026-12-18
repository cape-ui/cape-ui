import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isImageReady } from '../../src/core/gallery/preload.js';
import { forgetOnSight, preloadOnSight } from '../../src/core/gallery/preloadOnSight.js';

test('a thumbnail loads its full picture once it comes into sight, and not after it is forgotten', async (t) => {
    const watched = new Set();
    let sight = null;

    globalThis.Image = class {
        decode() {
            return Promise.resolve();
        }
    };
    globalThis.IntersectionObserver = class {
        constructor(callback) {
            sight = callback;
        }

        observe(element) {
            watched.add(element);
        }

        unobserve(element) {
            watched.delete(element);
        }
    };
    t.after(() => ['Image', 'IntersectionObserver'].forEach((name) => delete globalThis[name]));

    const ketch = { name: 'ketch' };
    const yawl = { name: 'yawl' };

    preloadOnSight(ketch, 'boats/ketch-full.jpg');
    preloadOnSight(yawl, 'boats/yawl-full.jpg');
    assert.equal(watched.size, 2);

    forgetOnSight(yawl);
    sight([{ isIntersecting: true, target: ketch }, { isIntersecting: false, target: yawl }]);
    await new Promise((resolve) => setImmediate(resolve));

    assert.equal(isImageReady('boats/ketch-full.jpg'), true);
    assert.equal(isImageReady('boats/yawl-full.jpg'), false);
    assert.equal(watched.size, 0);
});
