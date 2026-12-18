<script setup>
import { computed } from 'vue';
import { useTheme } from '../context/theme.js';

const props = defineProps({
    /** What the row is about, on the left; also the `label` slot. */
    label: { type: String, default: '' },
    /** A second, quieter line under the label — an explanation or an error. */
    description: { type: String, default: '' },
    /** Colours the description when it carries a problem rather than a hint. */
    descriptionVariant: { type: String, default: 'muted' },
});

const theme = useTheme('listItem');

const descriptionClass = computed(() => theme.variants[props.descriptionVariant] ?? theme.variants.muted);
</script>

<template>
    <!--
        One row, one statement: what it is on the left, what it says on the right. The right
        side takes a value or a control alike, so a panel of settings and a panel of figures
        keep the same rhythm.
    -->
    <div class="cape-list-item flex items-center justify-between gap-3 py-3">
        <div class="cape-list-item__text min-w-0">
            <p class="cape-list-item__label text-sm font-medium text-cape-neutral-900 dark:text-cape-neutral-100">
                <!-- What the row is about, on the left; wins over `label`. -->
                <slot name="label">{{ label }}</slot>
            </p>
            <p v-if="description || $slots.description" class="cape-list-item__description text-xs" :class="descriptionClass" :data-variant="descriptionVariant">
                <!-- The quieter second line under the label; wins over `description`. -->
                <slot name="description">{{ description }}</slot>
            </p>
        </div>
        <div class="cape-list-item__value min-w-0 text-right text-sm text-cape-neutral-700 dark:text-cape-neutral-300">
            <!-- The value on the right: a figure, a text or a control. -->
            <slot />
        </div>
    </div>
</template>
