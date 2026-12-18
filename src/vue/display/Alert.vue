<script setup>
import { computed, useSlots } from 'vue';
import Icon from '../icons/Icon.vue';
import IconButton from '../actions/IconButton.vue';
import { useTheme } from '../context/theme.js';
import { tintOf, tintStyle } from '../../core/theme/tint.js';

/**
 * A message inside the view, beside what it talks about — never a toast. A medium first line names the state, a
 * muted sentence says what follows; actions sit under the text, a close button at the end.
 */
const props = defineProps({
    /** `neutral` · `info` · `success` · `warning` · `danger`; the theme decides when unset. */
    variant: { type: String, default: null },
    /** A name from the theme's `alert.colors`, or any CSS colour. Takes the place of `variant`. */
    color: { type: String, default: null },
    /** `sm` or `md`; the theme decides when unset. */
    size: { type: String, default: null },
    /** An icon from your icon set; also the `icon` slot. */
    icon: { type: String, default: null },
    /** The first line, naming the state; also the `title` slot. */
    title: { type: String, default: '' },
    /** The sentence under the title, saying what follows; also the default slot. */
    description: { type: String, default: '' },
    /** Set, a close button ends the alert and emits `close`; the text is the button's accessible name. */
    closeLabel: { type: String, default: '' },
});

const emit = defineEmits([
    /** The close button was clicked; hiding the alert is up to you. */
    'close',
]);

const theme = useTheme('alert');
const slots = useSlots();

const resolvedVariant = computed(() => props.variant ?? theme.variant ?? 'neutral');
const tint = computed(() => tintOf(theme, props.color));
const look = computed(() => (tint.value ? theme.tint : theme.variants?.[resolvedVariant.value] ?? theme.variants?.neutral ?? {}));
const sizeName = computed(() => props.size ?? theme.size ?? 'md');
const sizeClass = computed(() => theme.sizes?.[sizeName.value] ?? theme.sizes?.md ?? '');
const hasIcon = computed(() => Boolean(props.icon || slots.icon));
// With an icon the halo sits as far from the left edge as from the top, and the title drops to its middle.
const columns = computed(() => (hasIcon.value ? 'grid-cols-[1.75rem_1fr] gap-x-3 ps-2.5' : 'grid-cols-[0_1fr]'));
const role = computed(() => (resolvedVariant.value === 'danger' || resolvedVariant.value === 'warning' ? 'alert' : 'status'));
</script>

<template>
    <div :class="['cape-alert', theme.base, sizeClass, columns, look.frame, closeLabel ? 'pe-10' : '']" :role="role" :data-variant="tint ? undefined : resolvedVariant" :style="tintStyle(tint)" :data-size="sizeName">
        <span v-if="icon || $slots.icon" :class="['cape-alert__icon flex h-7 w-7 items-center justify-center rounded-full', look.halo, look.icon]">
            <!-- A glyph in the round halo before the title; wins over `icon`. -->
            <slot name="icon"><Icon :name="icon" class="h-4 w-4" /></slot>
        </span>
        <p v-if="title || $slots.title" :class="['cape-alert__title col-start-2 font-medium tracking-tight', hasIcon ? 'py-1' : '']">
            <!-- The first line, naming the state; wins over `title`. -->
            <slot name="title">{{ title }}</slot>
        </p>
        <div v-if="description || $slots.default" :class="['cape-alert__description col-start-2 grid justify-items-start gap-1 [&_p]:leading-relaxed', look.description]">
            <!-- The text under the title, saying what follows; wins over `description`. -->
            <slot>{{ description }}</slot>
        </div>
        <div v-if="$slots.actions" class="cape-alert__actions col-start-2 mt-2 flex flex-wrap items-center gap-2">
            <!-- Buttons under the text, for a message the reader can act on at once. -->
            <slot name="actions" />
        </div>
        <span v-if="closeLabel" class="cape-alert__close absolute right-2 top-2 flex">
            <IconButton :label="closeLabel" size="xs" variant="plain" class="opacity-60 transition-opacity hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10" @click="emit('close')">
                <Icon name="cape:solid:x-mark" />
            </IconButton>
        </span>
    </div>
</template>
