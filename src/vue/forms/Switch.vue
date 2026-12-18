<script setup>
import { computed, useAttrs } from 'vue';
import { useFormFieldAttributes } from './formField.js';
import { useTheme } from '../context/theme.js';
import { tintOf, tintStyle } from '../../core/theme/tint.js';

const props = defineProps({
    /** Whether the switch is on. */
    modelValue: { type: Boolean, default: false },
    /** Locks the switch and greys it out. */
    disabled: { type: Boolean, default: false },
    /** Required when no visible label sits beside the switch. */
    ariaLabel: { type: String, default: '' },
    /** What being on means: ordinary business, or something to be careful about. The theme decides when unset. */
    variant: { type: String, default: null },
    /** A name from the theme's `switch.colors`, or any CSS colour or gradient, for the track while on. Takes the place of `variant`. */
    color: { type: String, default: null },
    /** `sm` or `md`; the theme decides when unset. */
    size: { type: String, default: null },
});

const emit = defineEmits([
    /** Whether the switch is now on. */
    'update:modelValue',
]);

const fieldAttributes = useFormFieldAttributes(useAttrs());

const theme = useTheme('switch');

const resolvedVariant = computed(() => props.variant ?? theme.variant ?? 'primary');
const tint = computed(() => tintOf(theme, props.color));
const skin = computed(() => (tint.value ? theme.tint : theme.variants[resolvedVariant.value] ?? theme.variants.primary));

const sizeName = computed(() => props.size ?? theme.size ?? 'md');
const box = computed(() => theme.sizes[sizeName.value] ?? theme.sizes.md);
</script>

<template>
    <!--
        A switch says what happens from now on, where a checkbox says what has happened.
        The handle carries a mark of its own state, so the answer survives being read at a
        glance, in greyscale, or by someone who cannot tell the two track colours apart.
    -->
    <span
        class="cape-switch relative inline-flex shrink-0 items-center"
        :class="[box.track, disabled ? 'opacity-50' : '']"
        :data-size="sizeName"
        :data-state="modelValue ? 'on' : 'off'"
        :data-variant="tint ? undefined : resolvedVariant"
        :data-disabled="disabled || undefined"
        :style="tintStyle(tint)"
    >
        <input
            type="checkbox"
            role="switch"
            class="cape-switch__input peer absolute -inset-x-1 -inset-y-1.5 z-10 m-0 cursor-pointer appearance-none rounded-full opacity-0 disabled:cursor-not-allowed"
            :checked="modelValue"
            :disabled="disabled"
            :aria-label="ariaLabel || undefined"
            v-bind="fieldAttributes"
            @change="emit('update:modelValue', $event.target.checked)"
        />

        <!-- Off is an outline, on is a fill: the state reads even before the colour does. -->
        <span
            aria-hidden="true"
            class="cape-switch__track pointer-events-none absolute inset-0 rounded-full transition-colors duration-[var(--cape-duration-fast)]"
            :class="modelValue
                ? skin.track
                : 'bg-cape-neutral-200 ring-2 ring-inset ring-cape-neutral-400 dark:bg-cape-neutral-700 dark:ring-cape-neutral-500'"
        ></span>

        <!-- Centred on the handle and travelling with it, so the feedback belongs to what moves. -->
        <span
            aria-hidden="true"
            class="cape-switch__halo pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 rounded-full opacity-0 transition-[opacity,transform] duration-[var(--cape-duration-fast)] ease-out peer-hover:opacity-[0.08] peer-focus-visible:opacity-[0.14] peer-active:opacity-[0.18] peer-disabled:opacity-0"
            :class="[
                box.halo,
                modelValue ? box.haloOn : box.haloOff,
                modelValue ? skin.halo : 'bg-cape-neutral-500 dark:bg-cape-neutral-300',
            ]"
        ></span>

        <span
            aria-hidden="true"
            class="cape-switch__handle pointer-events-none absolute left-0 top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full transition-[transform,background-color] duration-[var(--cape-duration-fast)] ease-out"
            :class="[
                box.handle,
                modelValue ? box.on : box.off,
                modelValue ? 'bg-white' : 'bg-cape-neutral-400 dark:bg-cape-neutral-500',
            ]"
        >
            <svg
                v-if="modelValue"
                :class="[box.check, skin.icon]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="3"
            ><path stroke-linecap="round" stroke-linejoin="round" d="m5 13 4 4L19 7"/></svg>
            <svg
                v-else
                class="text-cape-neutral-100 dark:text-cape-neutral-800"
                :class="box.cross"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="3"
            ><path stroke-linecap="round" stroke-linejoin="round" d="M6 6l12 12M18 6L6 18"/></svg>
        </span>
    </span>
</template>
