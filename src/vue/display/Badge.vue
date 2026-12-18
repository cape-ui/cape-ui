<script setup>
import { computed } from 'vue';
import Icon from '../icons/Icon.vue';
import { useTheme } from '../context/theme.js';
import { tintOf, tintStyle } from '../../core/theme/tint.js';

const props = defineProps({
    /** A key of the theme's badge variants; the theme decides when unset. */
    variant: { type: String, default: null },
    /** A name from the theme's `badge.colors`, or any CSS colour such as `#0ea5e9`. The badge tints itself from it in place of `variant`. */
    color: { type: String, default: null },
    /** `sm`, `md` or `lg`; the theme decides when unset. */
    size: { type: String, default: null },
    /** An icon from your icon set, shown before the text. */
    icon: { type: String, default: null },
    /** Digits of equal width, so a changing count does not shift. */
    numeric: { type: Boolean, default: false },
});

const theme = useTheme('badge');

const tint = computed(() => tintOf(theme, props.color));
const variantClass = computed(() => (tint.value ? theme.tint : theme.variants[props.variant ?? theme.variant] ?? theme.variants.neutral));
const sizeName = computed(() => props.size ?? theme.size ?? 'md');
const sizeClass = computed(() => theme.sizes[sizeName.value] ?? theme.sizes.md);
</script>

<template>
    <span
        class="cape-badge inline-flex items-center gap-1 whitespace-nowrap"
        :class="[theme.base, sizeClass.box, variantClass, numeric ? 'tabular-nums' : '']"
        :data-variant="tint ? null : variant ?? theme.variant"
        :data-color="color ?? undefined"
        :style="tintStyle(tint)"
        :data-size="sizeName"
    >
        <Icon v-if="icon" :name="icon" class="cape-badge__icon shrink-0" :class="sizeClass.icon" />
        <!-- The label, after the icon if there is one. -->
        <slot />
    </span>
</template>
