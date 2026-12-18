<script setup>
import { computed } from 'vue';
import { progressPercent } from '../../core/display/progress.js';
import { useTheme } from '../context/theme.js';
import { tintOf, tintStyle } from '../../core/theme/tint.js';

/**
 * How far something has come, as a filled bar. The variant carries the verdict — amber worth a look, red wrong — so
 * the bar can stand without a sentence beside it.
 */
const props = defineProps({
    /** How far it has come, counted towards `max`. */
    value: { type: Number, default: 0 },
    /** The value at which the bar is full. */
    max: { type: Number, default: 100 },
    /** `primary` · `neutral` · `success` · `warning` · `danger` */
    variant: { type: String, default: null },
    /** A name from the theme's `progress.colors`, or any CSS colour or gradient such as `linear-gradient(90deg, #0ea5e9, #db2777)`. Takes the place of `variant`. */
    color: { type: String, default: null },
    /** `xs` matches the active tab line · `sm` · `md` */
    size: { type: String, default: null },
    /** The accessible name of the bar: what it measures. */
    ariaLabel: { type: String, default: '' },
});

const theme = useTheme('progress');

const resolvedVariant = computed(() => props.variant ?? theme.variant);
const tint = computed(() => tintOf(theme, props.color));
const resolvedSize = computed(() => props.size ?? theme.size);

const percent = computed(() => progressPercent(props.value, props.max));
</script>

<template>
    <div
        class="cape-progress relative w-full overflow-hidden rounded-full bg-cape-neutral-200 dark:bg-white/10"
        :class="theme.sizes[resolvedSize] ?? theme.sizes.sm"
        role="progressbar"
        :aria-valuemin="0"
        :aria-valuemax="max"
        :aria-valuenow="value"
        :aria-label="ariaLabel || undefined"
        :data-variant="tint ? undefined : resolvedVariant"
        :data-size="resolvedSize"
    >
        <span class="cape-progress__fill block h-full rounded-full transition-[width] duration-300 ease-out" :class="tint ? theme.tint : (theme.variants[resolvedVariant] ?? theme.variants.primary)" :style="{ width: percent + '%', ...tintStyle(tint) }"></span>
    </div>
</template>
