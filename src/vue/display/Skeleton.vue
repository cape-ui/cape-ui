<script setup>
import { computed } from 'vue';
import { skeletonLineWidths } from '../../core/display/skeleton.js';
import { useTheme } from '../context/theme.js';

/**
 * The shape of content that has not arrived: a pulsing block, a run of text lines or a
 * circle. It reserves the room, so the view does not jump when the data lands.
 */
const props = defineProps({
    /** `block` · `text` · `circle` */
    variant: { type: String, default: 'block' },
    /** CSS lengths; a number is pixels. `text` ignores `height` and draws `lines` rows. */
    width: { type: [String, Number], default: '100%' },
    /** The height of a `block`, as a CSS length; a number is pixels. A `circle` takes its height from `width`. */
    height: { type: [String, Number], default: '1rem' },
    /** How many rows a `text` skeleton draws; the last one stops short. */
    lines: { type: Number, default: 3 },
    /** The rounding of a block; a circle is always round. */
    rounded: { type: String, default: 'rounded-cape-control' },
});

const px = (value) => (typeof value === 'number' ? `${value}px` : value);

const SURFACE = useTheme('skeleton').surface;

const blockStyle = computed(() => ({ width: px(props.width), height: px(props.height) }));

const lineWidths = computed(() => skeletonLineWidths(props.lines));
</script>

<template>
    <span v-if="variant === 'circle'" :class="['cape-skeleton', SURFACE, 'inline-block rounded-full']" data-variant="circle" :style="{ width: px(width), height: px(width) }" aria-hidden="true"></span>

    <span v-else-if="variant === 'text'" class="cape-skeleton flex flex-col gap-2" data-variant="text" :style="{ width: px(width) }" aria-hidden="true">
        <span v-for="(lineWidth, i) in lineWidths" :key="i" :class="['cape-skeleton__line', SURFACE, 'block h-3 rounded']" :style="{ width: lineWidth }"></span>
    </span>

    <span v-else :class="['cape-skeleton', SURFACE, 'block', rounded]" data-variant="block" :style="blockStyle" aria-hidden="true"></span>
</template>
