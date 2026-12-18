import { createStore } from '../state/store.js';

export const lightboxViewer = createStore({ images: [], options: {}, index: null });

export function startIndex(start, count) {
    return Math.min(Math.max(0, start), count - 1);
}

/**
 * Hands a list to the one viewer every caller shares. Returns whether there was anything to show.
 *
 * @param {object[]} images
 * @param {{start?: number} & Record<string, unknown>} [settings] `start` and the options of the viewer
 */
export function showInViewer(images, { start = 0, ...options } = {}) {
    if (!images?.length) {
        return false;
    }

    lightboxViewer.set({ images, options, index: startIndex(start, images.length) });

    return true;
}

export function setViewerIndex(index) {
    lightboxViewer.set({ index });
}
