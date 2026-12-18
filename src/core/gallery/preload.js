const loading = new Map();
const ready = new Set();

/**
 * Loads and decodes a picture in the background and keeps it, so a view that shows it later
 * has it at once. Asking twice for the same address shares one request.
 *
 * @param {string} src
 * @returns {Promise<boolean>} whether the picture is ready
 */
export function preloadImage(src) {
    if (!src || typeof Image === 'undefined') {
        return Promise.resolve(false);
    }

    if (ready.has(src)) {
        return Promise.resolve(true);
    }

    if (!loading.has(src)) {
        const image = new Image();

        image.decoding = 'async';
        image.src = src;
        loading.set(src, image.decode().then(
            () => {
                ready.add(src);
                loading.set(src, image);

                return true;
            },
            () => {
                loading.delete(src);

                return false;
            },
        ));
    }

    return Promise.resolve(loading.get(src)).then((result) => result !== false);
}

export function isImageReady(src) {
    return ready.has(src);
}

export function markImageReady(src) {
    ready.add(src);
}
