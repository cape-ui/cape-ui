import { forgetOnSight, preloadOnSight } from '../../core/gallery/preloadOnSight.js';

/**
 * `v-preload-image="src"` on a thumbnail: once it is on screen, the full picture loads in the
 * background. It also marks the thumbnail with `data-cape-lightbox`, the sign other tools read
 * to know a lightbox already stands behind this picture.
 */
export const vPreloadImage = {
    mounted(el, binding) {
        el.setAttribute('data-cape-lightbox', '');
        preloadOnSight(el, binding.value);
    },

    updated(el, binding) {
        if (binding.value !== binding.oldValue) {
            preloadOnSight(el, binding.value);
        }
    },

    unmounted(el) {
        forgetOnSight(el);
    },
};
