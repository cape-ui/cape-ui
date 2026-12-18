<script setup>
import { ref } from 'vue';
import { createControlSlider } from '../../core/gallery/controlSlider.js';
import { useController } from '../composables/useController.js';

const props = defineProps({
    /** Where the handle stands, from 0 to 1. */
    value: { type: Number, required: true },
    /** How much is already loaded, from 0 to 1; drawn as a lighter bar behind the handle. */
    buffered: { type: Number, default: 0 },
    /** How far one press of an arrow key moves the handle, as a share of the whole bar. */
    step: { type: Number, default: 0.05 },
    /** The name of the slider for screen readers, such as "Seek" or "Volume". */
    label: { type: String, required: true },
    /** The current value in words for screen readers, such as "0:12 / 1:40". Without it they read a percentage. */
    valueText: { type: String, default: '' },
});

const emit = defineEmits([
    /** The handle was pressed, dragged or moved with an arrow key. Carries the new position from 0 to 1; setting `value` is up to you. */
    'input',
]);

const bar = ref(null);
const track = ref(null);

const { controller, view } = useController(createControlSlider, {
    read: () => props,
    emit,
    elements: { bar: () => bar.value, track: () => track.value },
});
</script>

<template>
    <div
        ref="bar"
        role="slider"
        tabindex="0"
        :aria-label="label"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="view.valueNow"
        :aria-valuetext="valueText || undefined"
        class="cape-gallery-slider group/slider flex h-8 cursor-pointer touch-none items-center rounded-md px-1.5 outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        :data-dragging="view.dragging ? '' : undefined"
        @pointerdown="controller.pointerDown"
        @pointermove="controller.pointerMove"
        @pointerup="controller.pointerUp"
        @pointercancel="controller.pointerUp"
        @keydown="controller.keydown"
    >
        <div ref="track" class="relative flex h-full flex-1 items-center">
            <div class="relative h-1 w-full overflow-hidden rounded-full bg-white/20 transition-[height] duration-[var(--cape-duration-fast)] group-hover/slider:h-1.5 group-data-dragging/slider:h-1.5">
                <div class="absolute inset-y-0 left-0 bg-white/30" :style="{ width: view.bufferedWidth }" />
                <div class="absolute inset-y-0 left-0 bg-white" :style="{ width: view.valueWidth }" />
            </div>
            <div
                class="pointer-events-none absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 scale-0 rounded-full bg-white shadow transition-transform duration-[var(--cape-duration-fast)] group-hover/slider:scale-100 group-focus-visible/slider:scale-100 group-data-dragging/slider:scale-100"
                :style="{ left: view.valueWidth }"
            />
        </div>
    </div>
</template>
