import { createApp, h, shallowRef } from 'vue';
import { lightboxViewer, setViewerIndex, showInViewer } from '../../core/gallery/lightboxViewer.js';
import Lightbox from './Lightbox.vue';

let viewer = null;

function mount() {
    const host = document.createElement('div');
    const state = shallowRef({ images: [], options: {}, index: null });
    const stop = lightboxViewer.subscribe((next) => (state.value = next));

    document.body.append(host);

    const app = createApp({
        render: () => h(Lightbox, {
            ...state.value.options,
            images: state.value.images,
            index: state.value.index,
            'onUpdate:index': setViewerIndex,
        }),
    });

    app.mount(host);

    return { host, app, stop };
}

function unmount() {
    viewer.stop();
    viewer.app.unmount();
    viewer = null;
}

export function openLightbox(images, options) {
    if (!images?.length) {
        return;
    }

    if (viewer && !viewer.host.isConnected) {
        unmount();
    }

    viewer ??= mount();
    showInViewer(images, options);
}
