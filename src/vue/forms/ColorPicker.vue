<script setup>
import Icon from '../icons/Icon.vue';
import { computed, ref } from 'vue';
import IconButton from '../actions/IconButton.vue';
import OptionStrip from '../selects/OptionStrip.vue';
import Popover from '../overlays/Popover.vue';
import TextField from './TextField.vue';
import Tooltip from '../overlays/Tooltip.vue';
import { DEFAULT_PRESETS, FORMATS } from '../../core/format/colour.js';
import { createColourPicker } from '../../core/forms/colourPicker.js';
import { useController } from '../composables/useController.js';

/**
 * A hex field with a swatch that opens the picker: a saturation/value plane, a hue rail, an
 * alpha rail where asked for, a preset palette and the current value in the format of choice.
 * The value is always a hex string — `#rrggbb`, or `#rrggbbaa` when `alpha` is on and below 1.
 */
const props = defineProps({
    /** The chosen colour as a hex string, such as `#3bb6c8`, whatever format the picker shows. Empty when none is chosen. */
    modelValue: { type: String, default: '' },
    /** Show the alpha rail and carry the alpha channel in the value. */
    alpha: { type: Boolean, default: false },
    /** Hex strings shown as a palette; an empty list hides the palette. Unset, a palette of its own shows. */
    presets: { type: Array, default: () => DEFAULT_PRESETS },
    /** Formats offered by the switch, a subset of hex · rgb · hsl · hsv. Unset, all four. */
    formats: { type: Array, default: () => FORMATS },
    /** Shows a button that copies the colour to the clipboard. */
    copyable: { type: Boolean, default: true },
    /** Locks the picker and greys it out. */
    disabled: { type: Boolean, default: false },
    /** Grey text shown while the field is empty. */
    placeholder: { type: String, default: '#3bb6c8' },
    /** The words the picker needs — the application owns them. */
    labels: { type: Object, default: () => ({}) },
});

const emit = defineEmits([
    /** The chosen colour as a hex string, whatever format the picker shows. */
    'update:modelValue',
]);

const WORDS = computed(() => ({
    open: 'Pick a colour',
    plane: 'Saturation and brightness',
    hue: 'Hue',
    alpha: 'Opacity',
    presets: 'Palette',
    copy: 'Copy',
    copied: 'Copied',
    ...props.labels,
}));

const anchor = ref(null);

const { controller, view } = useController(createColourPicker, { read: () => props, emit });
</script>

<template>
    <div class="cape-color-picker color-picker flex items-center gap-2" :data-state="view.open ? 'open' : 'closed'" :data-disabled="disabled || undefined">
        <div class="w-40">
            <TextField
                :model-value="view.text"
                mono
                :placeholder="placeholder"
                :disabled="disabled"
                @update:model-value="controller.typed"
                @blur="controller.blur"
            />
        </div>

        <span ref="anchor" class="inline-flex">
            <button
                type="button"
                :disabled="disabled"
                :aria-label="WORDS.open"
                :aria-expanded="view.open ? 'true' : 'false'"
                class="cape-color-picker__swatch h-cape-control w-cape-control rounded-cape-control inset-ring inset-ring-cape-neutral-200 transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cape-primary-500 disabled:cursor-not-allowed disabled:opacity-60 dark:inset-ring-white/10"
                :style="{ backgroundColor: view.hex }"
                @click="controller.toggle"
            ></button>
        </span>

        <Popover :anchor="anchor" :open="view.open" :width="272" @close="controller.close">
            <div class="space-y-3 p-3">
                <div
                    role="application"
                    tabindex="0"
                    :aria-label="WORDS.plane"
                    class="cape-color-picker__plane relative h-40 w-full cursor-crosshair touch-none rounded-cape-menu focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cape-primary-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-cape-neutral-900"
                    :style="{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${view.hueColour})` }"
                    @pointerdown="controller.planeDown"
                    @keydown="controller.planeKey"
                >
                    <span
                        aria-hidden="true"
                        class="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white shadow-[0_0_0_1px_rgba(0,0,0,.35)]"
                        :style="{ left: `${view.hsv.s}%`, top: `${100 - view.hsv.v}%`, backgroundColor: view.opaque }"
                    ></span>
                </div>

                <div
                    role="slider"
                    tabindex="0"
                    :aria-label="WORDS.hue"
                    :aria-valuemin="0"
                    :aria-valuemax="360"
                    :aria-valuenow="Math.round(view.hsv.h)"
                    class="cape-color-picker__hue touch-target relative h-3 w-full cursor-pointer touch-none rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cape-primary-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-cape-neutral-900"
                    style="background: linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)"
                    @pointerdown="controller.hueDown"
                    @keydown="controller.hueKey"
                >
                    <span
                        aria-hidden="true"
                        class="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white shadow-[0_0_0_1px_rgba(0,0,0,.35)]"
                        :style="{ left: `${(view.hsv.h / 360) * 100}%`, backgroundColor: view.hueColour }"
                    ></span>
                </div>

                <div
                    v-if="alpha"
                    role="slider"
                    tabindex="0"
                    :aria-label="WORDS.alpha"
                    :aria-valuemin="0"
                    :aria-valuemax="100"
                    :aria-valuenow="Math.round(view.alpha * 100)"
                    class="cape-color-picker__alpha touch-target relative h-3 w-full cursor-pointer touch-none rounded-full bg-[length:8px_8px] bg-[linear-gradient(45deg,#d4d4d8_25%,transparent_25%,transparent_75%,#d4d4d8_75%),linear-gradient(45deg,#d4d4d8_25%,#fff_25%,#fff_75%,#d4d4d8_75%)] [background-position:0_0,4px_4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cape-primary-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-cape-neutral-900"
                    @pointerdown="controller.alphaDown"
                    @keydown="controller.alphaKey"
                >
                    <span aria-hidden="true" class="absolute inset-0 rounded-full" :style="{ background: `linear-gradient(to right, transparent, ${view.opaque})` }"></span>
                    <span
                        aria-hidden="true"
                        class="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white shadow-[0_0_0_1px_rgba(0,0,0,.35)]"
                        :style="{ left: `${view.alpha * 100}%`, backgroundColor: view.hex }"
                    ></span>
                </div>

                <div v-if="presets.length" role="group" :aria-label="WORDS.presets" class="cape-color-picker__presets grid grid-cols-7 gap-1.5">
                    <Tooltip v-for="preset in presets" :key="preset" :text="preset">
                        <button
                            type="button"
                            :aria-label="preset"
                            :aria-pressed="view.isPreset(preset) ? 'true' : 'false'"
                            class="cape-color-picker__preset h-7 w-7 rounded-cape-control ring-1 ring-inset ring-black/10 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cape-primary-500"
                            :class="view.isPreset(preset) ? 'ring-2 ring-offset-2 ring-offset-white ring-cape-neutral-900 dark:ring-white dark:ring-offset-cape-neutral-800' : ''"
                            :style="{ backgroundColor: preset }"
                            @click="controller.pickPreset(preset)"
                        ></button>
                    </Tooltip>
                </div>

                <div class="space-y-2 border-t border-cape-neutral-200 pt-3 dark:border-white/10">
                    <div class="flex items-center justify-between gap-2">
                        <OptionStrip
                            v-if="view.formatOptions.length > 1"
                            variant="segmented"
                            size="sm"
                            :marker="false"
                            :model-value="view.activeFormat"
                            :options="view.formatOptions"
                            @update:model-value="controller.setFormat"
                        />

                        <IconButton v-if="copyable" size="sm" :label="view.copied ? WORDS.copied : WORDS.copy" @click="controller.copy">
                            <Icon name="cape:solid:copy" v-if="!view.copied" class="h-4 w-4" />
                            <Icon name="cape:solid:check-mark" v-else class="h-4 w-4 text-cape-success-600" />
                        </IconButton>
                    </div>

                    <code class="cape-color-picker__value block truncate font-mono text-xs text-cape-neutral-700 dark:text-cape-neutral-200">{{ view.display }}</code>
                </div>
            </div>
        </Popover>
    </div>
</template>
