const PREVIEW_PREFETCH_DELAY = 150;
const PREVIEW_PREFETCH_MAX_BYTES = 30 * 1024 * 1024;

export function isWorthPrefetching(file) {
    return Boolean(file) && Boolean(file.isImage || file.isPdf) && !(file.size > PREVIEW_PREFETCH_MAX_BYTES);
}

export function createPreviewPrefetch() {
    const prefetched = new Set();
    let timer = null;

    function prefetch(file) {
        if (typeof Image === 'undefined' || !isWorthPrefetching(file) || prefetched.has(file.url)) {
            return;
        }

        prefetched.add(file.url);

        if (file.isImage) {
            new Image().src = file.url;
        } else {
            fetch(file.url, { credentials: 'same-origin' }).catch(() => prefetched.delete(file.url));
        }
    }

    function schedule(file) {
        clearTimeout(timer);
        timer = setTimeout(() => prefetch(file), PREVIEW_PREFETCH_DELAY);
    }

    return { schedule, destroy: () => clearTimeout(timer) };
}
