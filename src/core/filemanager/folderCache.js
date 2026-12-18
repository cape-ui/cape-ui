const PREFETCH_LIMIT = 30;

export const cacheKey = (volume, folderId) => `${volume}:${folderId ?? 'root'}`;

/**
 * The folders already fetched, by place, and the requests still under way.
 *
 * @param {{http: {get: Function}, url: () => string}} host `url` returns the address of the `contents` endpoint
 */
export function createFolderCache({ http, url }) {
    const cached = new Map();
    const inflight = new Map();

    function fetch(volume, folderId, { fresh = false } = {}) {
        const key = cacheKey(volume, folderId);

        if (fresh) {
            cached.delete(key);
        }

        if (!inflight.has(key)) {
            const request = http
                .get(url(), { params: { volume, folder: folderId ?? undefined } })
                .then(({ data }) => {
                    cached.set(key, data.data);

                    return data.data;
                })
                .finally(() => inflight.delete(key));

            inflight.set(key, request);
        }

        return inflight.get(key);
    }

    function prefetchSubfolders(level) {
        level.folders
            .filter((folder) => !cached.has(cacheKey(level.volume, folder.id)))
            .slice(0, PREFETCH_LIMIT)
            .forEach((folder) => fetch(level.volume, folder.id).catch(() => null));
    }

    return {
        get: (volume, folderId) => cached.get(cacheKey(volume, folderId)),
        put: (volume, folderId, payload) => cached.set(cacheKey(volume, folderId), payload),
        clear: () => cached.clear(),
        fetch,
        prefetchSubfolders,
    };
}
