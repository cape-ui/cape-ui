<script setup>
import { ref } from 'vue';
import { createSlider } from '../../core/forms/slider.js';
import { useController } from '../composables/useController.js';

/**
 * Two ways to use it: a list of `options` picks one of a few named stops; `min`/`max`/`step`
 * without options runs a plain number. `update:modelValue` follows the pointer, `commit` fires
 * once it lets go — the place to save from.
 */
const props = defineProps({
    /** The current number, or with `options` the `value` of the chosen one. */
    modelValue: { type: [Number, String], default: null },
    /** `{ value, label }[]`; leave out for a numeric range. */
    options: { type: Array, default: null },
    /** The smallest number of a numeric range. */
    min: { type: Number, default: 0 },
    /** The largest number of a numeric range. */
    max: { type: Number, default: 100 },
    /** The distance between two numbers the handle can rest on. */
    step: { type: Number, default: 1 },
    /** The words at either end of a numeric range — the application owns them. */
    minLabel: { type: String, default: '' },
    /** The word at the upper end of a numeric range; `minLabel` is its counterpart. */
    maxLabel: { type: String, default: '' },
    /** Locks the slider and greys it out. */
    disabled: { type: Boolean, default: false },
    /** The accessible name of the slider, required when no visible label sits beside it. */
    ariaLabel: { type: String, default: '' },
});

const emit = defineEmits([
    /** The number under the handle, or with `options` the `value` of that stop, while the pointer moves. */
    'update:modelValue',
    /** The pointer let go of the handle, or an arrow key moved it; the place to save from. Carries the value it settled on. */
    'commit',
]);

const trackRef = ref(null);

const { controller, view } = useController(createSlider, { read: () => props, emit, elements: { track: () => trackRef.value } });
</script>

<template>
    <div class="cape-slider slider inline-flex w-full flex-col select-none" :class="disabled ? 'opacity-50' : ''" :data-disabled="disabled || undefined" :data-state="view.marked ? 'set' : 'unset'">
        <div class="relative h-[18px] px-[9px]">
            <div
                ref="trackRef"
                class="cape-slider__track relative h-full w-full touch-none"
                @pointerdown="controller.pointerDown"
                @pointermove="controller.pointerMove"
                @pointerup="controller.pointerUp"
                @pointercancel="controller.pointerUp"
            >
                <span
                    aria-hidden="true"
                    class="cape-slider__rail pointer-events-none absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-cape-neutral-300 dark:bg-cape-neutral-600"
                ></span>

                <span
                    v-if="view.marked"
                    aria-hidden="true"
                    class="cape-slider__fill pointer-events-none absolute left-0 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-cape-primary-600 transition-[width] duration-[var(--cape-duration-fast)] dark:bg-cape-primary-500"
                    :style="{ width: view.positionPct + '%' }"
                ></span>

                <template v-if="view.stepped">
                    <span
                        v-for="(opt, i) in options"
                        :key="'tick-' + opt.value"
                        aria-hidden="true"
                        class="cape-slider__tick pointer-events-none absolute top-1/2 h-[6px] w-[6px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-[var(--cape-duration-fast)]"
                        :class="i <= view.currentIndex && view.marked
                            ? 'bg-cape-primary-600 dark:bg-cape-primary-500'
                            : 'bg-cape-neutral-400 dark:bg-cape-neutral-500'"
                        :style="{ left: (view.lastIndex === 0 ? 0 : (i / view.lastIndex) * 100) + '%' }"
                    ></span>
                </template>

                <div
                    class="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                    :style="{ left: view.positionPct + '%' }"
                >
                    <button
                        type="button"
                        class="cape-slider__handle handle focus-visible:ring-cape-primary-500 peer relative z-10 flex h-[18px] w-[18px] items-center justify-center rounded-full border-2 bg-white transition-colors duration-[var(--cape-duration-fast)] before:absolute before:-inset-[11px] before:rounded-full before:content-[''] focus-visible:outline-none focus-visible:ring-2 dark:bg-cape-neutral-900"
                        :class="view.marked
                            ? 'border-cape-primary-600 bg-cape-primary-600 dark:border-cape-primary-500 dark:bg-cape-primary-500'
                            : 'border-cape-neutral-400 dark:border-cape-neutral-500'"
                        style="pointer-events: auto"
                        role="slider"
                        tabindex="0"
                        :aria-label="ariaLabel || undefined"
                        :aria-valuemin="view.ariaValue.min"
                        :aria-valuemax="view.ariaValue.max"
                        :aria-valuenow="view.ariaValue.now"
                        :aria-valuetext="view.ariaValue.text"
                        :aria-disabled="disabled ? 'true' : undefined"
                        :disabled="disabled"
                        @keydown="controller.keydown"
                    ></button>

                    <span
                        aria-hidden="true"
                        class="pointer-events-none absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 transition-opacity duration-[var(--cape-duration-fast)] peer-hover:opacity-[0.08] peer-focus-visible:opacity-[0.14] peer-active:opacity-[0.18] peer-disabled:opacity-0"
                        :class="view.marked ? 'bg-cape-primary-500' : 'bg-cape-neutral-500 dark:bg-cape-neutral-300'"
                    ></span>
                </div>
            </div>
        </div>

        <div v-if="view.stepped" class="cape-slider__labels relative mt-1.5 h-4 px-[9px] text-xs tabular-nums">
            <div class="relative h-full w-full">
                <span
                    v-for="(opt, i) in options"
                    :key="'label-' + opt.value"
                    class="absolute top-0 -translate-x-1/2 whitespace-nowrap transition-colors duration-[var(--cape-duration-fast)]"
                    :class="i === view.currentIndex && view.marked
                        ? 'font-semibold text-cape-primary-700 dark:text-cape-primary-300'
                        : 'text-cape-neutral-500 dark:text-cape-neutral-400'"
                    :style="{ left: (view.lastIndex === 0 ? 0 : (i / view.lastIndex) * 100) + '%' }"
                >{{ opt.label }}</span>
            </div>
        </div>

        <div v-else-if="minLabel || maxLabel" class="cape-slider__labels mt-1.5 flex justify-between px-[9px] text-xs text-cape-neutral-500 dark:text-cape-neutral-400">
            <span>{{ minLabel }}</span>
            <span>{{ maxLabel }}</span>
        </div>
    </div>
</template>
