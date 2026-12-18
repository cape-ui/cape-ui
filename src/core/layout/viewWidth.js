export const VIEW_BASE_WIDTH = 1536;

export const VIEW_TOOLBAR_HEIGHT = '61px';

export function viewWidthStyle(baseWidth, extraWidth) {
    return {
        maxWidth: `${baseWidth + (extraWidth ?? 0)}px`,
        '--table-toolbar-h': VIEW_TOOLBAR_HEIGHT,
    };
}

// An element such as `<cape-card>` draws its content without a box of its own and has no width to tell.
function boxAround(root) {
    let container = root?.parentElement ?? null;

    while (container && getComputedStyle(container).display === 'contents') {
        container = container.parentElement;
    }

    return container;
}

export function observeAvailableWidth(root, onWidth) {
    const container = boxAround(root);
    let observer = null;

    if (container && window.ResizeObserver) {
        observer = new ResizeObserver(([entry]) => onWidth(entry.contentRect.width));
        observer.observe(container);
    }

    onWidth(container?.clientWidth ?? 0);

    return () => observer?.disconnect();
}
