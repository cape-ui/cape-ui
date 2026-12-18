<script setup>
import { computed, ref, watch } from 'vue';
import { initials as initialsOf } from '../../core/display/initials.js';
import { useTheme } from '../context/theme.js';

/**
 * A face for a person or an agent. Without a picture, or when it fails to load, the initials keep the shape.
 */
const props = defineProps({
    /** The address of the picture. Unset, or when it fails to load, the initials of `name` are shown. */
    src: { type: String, default: null },
    /** The picture's alternative text; empty when a name stands beside it. */
    alt: { type: String, default: '' },
    /** Gives the initials when there is no picture. */
    name: { type: String, default: '' },
    /** `2xs` · `xs` · `sm` · `md` · `lg` */
    size: { type: String, default: null },
});

const theme = useTheme('avatar');

const sizeClass = computed(() => theme.sizes[props.size ?? theme.size] ?? theme.sizes.md);

const failed = ref(false);
watch(() => props.src, () => { failed.value = false; });

const initials = computed(() => initialsOf(props.name));
</script>

<template>
    <span class="cape-avatar relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-cape-neutral-300 font-medium text-cape-neutral-700 dark:bg-white/20 dark:text-cape-neutral-200" :class="sizeClass" :data-size="size ?? theme.size">
        <img v-if="src && !failed" :src="src" :alt="alt" loading="lazy" class="cape-avatar__image h-full w-full object-cover" @error="failed = true" />
        <span v-else class="cape-avatar__initials" aria-hidden="true">{{ initials }}</span>
    </span>
</template>
