import { computed, getCurrentScope, onScopeDispose, shallowRef } from 'vue';
import { createSlider } from '../../../core/gallery/slider.js';

export function useSlider({ count, loop, width, start = 0 }) {
    const slider = createSlider({ count, loop, width, start });
    const version = shallowRef(0);
    const stop = slider.store.subscribe(() => {
        version.value++;
    });

    if (getCurrentScope()) {
        onScopeDispose(() => {
            stop();
            slider.destroy();
        });
    }

    function field(name) {
        return computed({
            get: () => {
                version.value;

                return slider.store.get()[name];
            },
            set: (value) => slider.store.set({ [name]: value }),
        });
    }

    function neighbour(read) {
        return computed(() => {
            version.value;

            return read();
        });
    }

    return {
        index: field('index'),
        target: field('target'),
        offset: field('offset'),
        animating: field('animating'),
        prevIndex: neighbour(slider.prevIndex),
        nextIndex: neighbour(slider.nextIndex),
        step: slider.step,
        goTo: slider.goTo,
        drag: slider.drag,
        release: slider.release,
        reset: slider.reset,
        interrupt: slider.interrupt,
        wrap: slider.wrap,
    };
}
