import { getCurrentScope, onScopeDispose, reactive } from 'vue';
import { createVideo } from '../../../core/gallery/video.js';

/**
 * The player of the core as one reactive object, the shape `VideoControls` takes: what it plays
 * (`playing`, `waiting`, `time`, `duration`, `buffered`, `volume`, `muted`), the `listeners` for
 * the `<video>` element and the actions. Pass the player a controller already owns, or the
 * settings for a new one.
 */
export function useVideo(source = {}) {
    const owned = !source.store;
    const player = owned ? createVideo(source) : source;
    const { store, destroy, ...actions } = player;
    const video = reactive({ ...store.get(), ...actions });
    const stop = store.subscribe((state) => Object.assign(video, state));

    if (getCurrentScope()) {
        onScopeDispose(() => {
            stop();

            if (owned) {
                destroy();
            }
        });
    }

    return video;
}
