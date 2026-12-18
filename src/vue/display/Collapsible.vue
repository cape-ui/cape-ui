<script setup>
import { createCollapsible } from '../../core/display/collapsible.js';
import { useController } from '../composables/useController.js';
import Icon from '../icons/Icon.vue';

/**
 * A quiet line that folds its details open beneath it — a step in a log, a tool call, a section of fine print. The
 * details are built on first opening, so a long list of closed lines stays cheap.
 */
const props = defineProps({
    /** Whether the details are unfolded. A click on the line asks for the other state and changes nothing by itself. */
    open: { type: Boolean, default: false },
    /** The text of the line that is clicked to fold the details open. */
    label: { type: String, required: true },
    /** An icon from your icon set; also the `icon` slot. */
    icon: { type: String, default: null },
    /** Turns the icon, for a step still running. */
    spinning: { type: Boolean, default: false },
    /** `neutral` · `danger` — the colour of the icon. */
    variant: { type: String, default: 'neutral' },
});

const emit = defineEmits([
    /** The new value of `open`, flipped by a click on the line. */
    'update:open',
]);

const { controller, view } = useController(createCollapsible, { read: () => props, emit });
</script>

<template>
    <div class="cape-collapsible" :data-state="open ? 'open' : 'closed'">
        <button
            type="button"
            class="cape-collapsible__trigger touch-target group flex w-full min-w-0 items-center gap-1.5 rounded-sm text-sm text-cape-neutral-500 outline-cape-primary-500/25 transition-colors hover:text-cape-neutral-800 focus-visible:outline-3 disabled:hover:text-cape-neutral-500 dark:text-cape-neutral-400 dark:hover:text-cape-neutral-200 dark:disabled:hover:text-cape-neutral-400"
            :aria-expanded="$slots.default ? open : undefined"
            :disabled="!$slots.default"
            @click="controller.toggle"
        >
            <span v-if="icon || $slots.icon" class="cape-collapsible__icon flex h-4 w-4 shrink-0" :class="[spinning ? 'animate-spin' : '', variant === 'danger' ? 'text-cape-danger-600 dark:text-cape-danger-400' : '']">
                <!-- A glyph leading the line; wins over `icon`. -->
                <slot name="icon"><Icon :name="icon" class="h-4 w-4" /></slot>
            </span>
            <span class="cape-collapsible__label truncate">{{ label }}</span>
            <Icon name="cape:solid:chevron-down" v-if="$slots.default" class="cape-collapsible__chevron h-4 w-4 shrink-0 transition-transform duration-200 ease-out motion-reduce:transition-none" :class="open ? 'rotate-180' : ''" />
        </button>
        <div
            v-if="$slots.default"
            class="cape-collapsible__content grid transition-[grid-template-rows,opacity] duration-[var(--cape-duration-panel)] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            :class="open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'"
            :inert="!open"
        >
            <div class="-m-1 min-h-0 overflow-hidden p-1">
                <div v-if="view.opened" class="cape-collapsible__body pt-2 text-sm whitespace-pre-wrap text-cape-neutral-500 dark:text-cape-neutral-400">
                    <!-- The details that unfold beneath the line, built on first opening; without them the line does not open. -->
                    <slot />
                </div>
            </div>
        </div>
    </div>
</template>
