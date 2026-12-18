<script setup>
import { computed, provide, ref } from 'vue';
import { createSwipeRow } from '../../core/display/swipeRow.js';
import { useController } from '../composables/useController.js';
import { SWIPE_ROW_KEY } from './swipeRow.js';

/**
 * A row of slides a thumb moves through: one slide per view, snapping into place, with a dot
 * per slide underneath and no scrollbar. Put `SwipeSlide` inside it and give the slides their
 * own look; the row only carries the movement.
 *
 * Below `sm` by default, because a pointer scrolls a wide row perfectly well — `always` makes
 * it a row at every width. The breakpoint itself cannot be a prop: a Tailwind variant assembled
 * at runtime never reaches the compiled stylesheet.
 */
const props = defineProps({
    /** Makes it a swipe row at every width. Unset, it only swipes on phones and is a plain row from `sm` up. */
    always: { type: Boolean, default: false },
    /** Shows one dot per slide under the row, the current one marked. */
    dots: { type: Boolean, default: true },
    /** Classes for the rail itself — a frame it wears above the breakpoint, its own padding. */
    trackClass: { type: [String, Array, Object], default: '' },
});

provide(SWIPE_ROW_KEY, computed(() => props.always));

const TRACK = {
    always: 'flex snap-x snap-mandatory gap-x-3 overflow-x-auto p-0.5 scroll-p-0.5',
    phone: 'flex gap-x-3 max-sm:snap-x max-sm:snap-mandatory max-sm:overflow-x-auto max-sm:p-0.5 max-sm:scroll-p-0.5',
};

const DOTS = {
    always: 'flex justify-center gap-1.5',
    phone: 'flex justify-center gap-1.5 sm:hidden',
};

const mode = computed(() => (props.always ? 'always' : 'phone'));

const track = ref(null);

const { view } = useController(createSwipeRow, { elements: { track: () => track.value } });

const slides = computed(() => view.value.slides);
const active = computed(() => view.value.active);

defineExpose({ active, slides });
</script>

<template>
    <div class="cape-swipe-row">
        <div
            ref="track"
            class="cape-swipe-row__track [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            :class="[TRACK[mode], trackClass]"
        >
            <!-- The slides, one `SwipeSlide` each. -->
            <slot />
        </div>

        <!-- Where the reader is, not a control: the thumb is what moves the row. -->
        <div v-if="dots && slides > 1" class="cape-swipe-row__dots mt-2" :class="DOTS[mode]" aria-hidden="true">
            <span
                v-for="index in slides"
                :key="index"
                class="cape-swipe-row__dot h-1.5 rounded-full transition-all duration-[var(--cape-duration-fast)] ease-out"
                :data-state="index - 1 === active ? 'active' : undefined"
                :class="index - 1 === active ? 'w-4 bg-cape-neutral-400 dark:bg-cape-neutral-500' : 'w-1.5 bg-cape-neutral-200 dark:bg-white/20'"
            ></span>
        </div>
    </div>
</template>
