import { ENDPOINTS, contentsOf, createMemoryBackend, tree } from '../../../playground/src/filemanager/backend.js';

/**
 * A request client that answers the file manager contract from memory, with the short pause
 * a server would take. The files exist as names and sizes only: there is nothing to preview
 * or download.
 *
 * @param {{ delay?: number }} [options]
 */
export function createFilesClient({ delay = 250 } = {}) {
    const backend = createMemoryBackend();
    const later = (answer) => new Promise((resolve, reject) => setTimeout(() => answer.then(resolve, reject), delay));

    return {
        get: (...request) => later(backend.get(...request)),
        send: (...request) => later(backend.send(...request)),
    };
}

/** The props `FileManager` starts with: the endpoint addresses and the first folder. */
export function filesStart() {
    return { endpoints: ENDPOINTS, initial: { contents: contentsOf(null), volumes: tree(), fileId: null, preview: false } };
}
