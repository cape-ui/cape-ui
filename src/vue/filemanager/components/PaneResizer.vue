<script setup>
import { createPaneResizer } from '../../../core/filemanager/paneResizer.js';
import { useController } from '../../composables/useController.js';

const props = defineProps({
    /** The width of the column in pixels. */
    modelValue: { type: Number, required: true },
    /** The smallest width in pixels the column can be dragged to. */
    min: { type: Number, required: true },
    /** The largest width in pixels the column can be dragged to. */
    max: { type: Number, required: true },
    /** The width in pixels a double click returns to. */
    reset: { type: Number, required: true },
    /** The name of the divider for screen readers, such as "Resize the folder column". */
    label: { type: String, required: true },
    /** `left` or `right`: the edge of the column the divider sits on. On `left`, dragging to the left widens the column. */
    edge: { type: String, default: 'left' },
});

const emit = defineEmits(['update:modelValue', 'commit']);

const { controller, view } = useController(createPaneResizer, { read: () => props, emit });
</script>

<template>
    <div
        role="separator"
        aria-orientation="vertical"
        tabindex="0"
        :aria-label="label"
        :aria-valuenow="modelValue"
        :aria-valuemin="min"
        :aria-valuemax="max"
        :class="edge === 'left' ? '-left-1' : '-right-1'"
        class="group absolute inset-y-0 z-10 w-2 cursor-col-resize touch-none outline-none"
        @pointerdown.prevent="controller.start"
        @pointermove="controller.move"
        @pointerup="controller.end"
        @pointercancel="controller.end"
        @dblclick="controller.restore"
        @keydown="controller.nudge"
        @click.stop
    >
        <div class="mx-auto h-full w-0.5 transition-colors duration-[var(--cape-duration-fast)]" :class="view.dragging ? 'bg-cape-primary-500' : 'bg-transparent group-hover:bg-cape-primary-500/60 group-focus-visible:bg-cape-primary-500'"></div>
    </div>
</template>
