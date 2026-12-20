import { createStore } from '../state/store.js';
import { downloadFile, filenameOf } from './download.js';
import { isEmbed } from './media.js';

export function downloadEntries(image, downloadable) {
    if (!downloadable || !image || isEmbed(image)) {
        return [];
    }

    const entries = image.downloads?.length ? image.downloads : [{ src: image.src }];

    return entries.map((entry) => ({
        label: entry.label ?? '',
        src: entry.src,
        filename: entry.filename ?? image.filename ?? filenameOf(entry.src),
    }));
}

/**
 * The download button of the viewer: one file is saved at once, several open a menu. `entries`
 * returns what `downloadEntries` gives for the shown picture; `elements` the rendered `button`
 * and `menu`, so a press beside them closes the menu.
 *
 * @param {{entries: () => {label: string, src: string, filename: string}[], elements?: {button?: () => Element|null, menu?: () => Element|null}, save?: (src: string, filename: string) => Promise<void>}} host
 */
export function createDownloadMenu({ entries, elements = {}, save = downloadFile }) {
    const store = createStore({ open: false, downloading: false });

    function setOpen(open) {
        if (open === store.get().open) {
            return;
        }

        store.set({ open });

        if (open) {
            window.addEventListener('pointerdown', closeOutside, true);
        } else {
            window.removeEventListener('pointerdown', closeOutside, true);
        }
    }

    function closeOutside(event) {
        const path = event.composedPath();

        if (!path.includes(elements.button?.()) && !path.includes(elements.menu?.())) {
            setOpen(false);
        }
    }

    async function pick(entry) {
        setOpen(false);
        store.set({ downloading: true });

        try {
            await save(entry.src, entry.filename);
        } finally {
            store.set({ downloading: false });
        }
    }

    function press() {
        const offered = entries();

        if (offered.length > 1) {
            setOpen(!store.get().open);
        } else {
            pick(offered[0]);
        }
    }

    function close() {
        setOpen(false);
    }

    function destroy() {
        if (typeof window !== 'undefined') {
            window.removeEventListener('pointerdown', closeOutside, true);
        }
    }

    return { store, entries, press, pick, close, destroy };
}
