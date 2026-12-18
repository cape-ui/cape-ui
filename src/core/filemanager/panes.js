const MIN_CONTENT_WIDTH = 560;
const SERVER_WIDTH = 1280;

const clampWidth = (width, min, max) => Math.max(min, Math.min(max, width));

/**
 * How wide the two side columns are shown and how far each may be dragged, given the room the window leaves.
 *
 * @param {{windowWidth: number, treeWidth: number, infoWidth: number, infoOpen: boolean}} state
 * @param {{info: {min: number, max: number}, tree: {min: number, max: number}}} limits
 */
export function paneLayout({ windowWidth, treeWidth, infoWidth, infoOpen }, limits) {
    const roomForPanes = windowWidth - MIN_CONTENT_WIDTH;
    const shownTreeWidth = clampWidth(treeWidth, limits.tree.min, Math.min(limits.tree.max, roomForPanes - limits.info.min));
    const infoMax = clampWidth(roomForPanes - shownTreeWidth, limits.info.min, limits.info.max);
    const shownInfoWidth = Math.min(infoWidth, infoMax);
    const treeMax = clampWidth(roomForPanes - (infoOpen ? shownInfoWidth : 0), limits.tree.min, limits.tree.max);

    return { shownTreeWidth, infoMax, shownInfoWidth, treeMax };
}

export function startingWidth(hydrating) {
    return typeof window !== 'undefined' && !hydrating ? window.innerWidth : SERVER_WIDTH;
}

export function startingHeight(embedded) {
    return embedded ? '100%' : 'calc(100vh - 3.5rem)';
}

export function createPanes(ctx) {
    const { store, read, http, elements } = ctx;

    const layout = () => paneLayout(store.get(), read().paneWidths);

    function savePaneWidth(pane) {
        const payload = pane === 'info' ? { info_width: layout().shownInfoWidth } : { tree_width: layout().shownTreeWidth };

        http.send(read().endpoints.preferences, 'PUT', payload).catch(() => ctx.toast('warning', 'paneWidthNotSaved'));
    }

    function toggleInfo() {
        const infoOpen = !store.get().infoOpen;

        store.set({ infoOpen });
        http.send(read().endpoints.preferences, 'PUT', { info_open: infoOpen }).catch(() => ctx.toast('warning', 'viewNotSaved'));
    }

    function fitToViewport() {
        const root = elements.root?.();

        store.set({ windowWidth: root?.clientWidth ?? 0 });

        if (read().embedded) {
            return;
        }

        store.set({ windowHeight: `${window.innerHeight - ((root?.getBoundingClientRect().top ?? 0) + window.scrollY)}px` });
    }

    let resizeObserver = null;

    function watchWidth() {
        const root = elements.root?.();

        if (root && typeof ResizeObserver !== 'undefined') {
            resizeObserver = new ResizeObserver(() => store.set({ windowWidth: root.clientWidth }));
            resizeObserver.observe(root);
        }
    }

    function stopWatchingWidth() {
        resizeObserver?.disconnect();
        resizeObserver = null;
    }

    return {
        paneLayout: layout,
        watchWidth,
        stopWatchingWidth,
        savePaneWidth,
        toggleInfo,
        fitToViewport,
        setTreeWidth: (treeWidth) => store.set({ treeWidth }),
        setInfoWidth: (infoWidth) => store.set({ infoWidth }),
    };
}
