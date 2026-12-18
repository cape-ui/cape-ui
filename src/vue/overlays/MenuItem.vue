<script setup>
import Icon from '../icons/Icon.vue';
import { computed, ref } from 'vue';
import { useMenuLevel } from './menuLevel.js';
import { createMenuItem } from '../../core/overlays/menuItem.js';
import { useController } from '../composables/useController.js';
import { useTheme } from '../context/theme.js';

const props = defineProps({
    /** When set, the entry renders as a link instead of a button. */
    href: { type: String, default: '' },
    /** Where the link opens; only used with `href`. A new tab by default, `_self` stays in this one. */
    target: { type: String, default: '_blank' },
    /** `default` or `danger`; the theme decides when unset. */
    variant: { type: String, default: null },
    /** Greys the entry out; a click does nothing and the menu stays open. */
    disabled: { type: Boolean, default: false },
    /** A second, smaller line under the label. The `description` slot wins when both are set. */
    description: { type: String, default: '' },
    /** Makes the entry a choice: `true` shows a check mark, `false` none. Leave unset for a plain action. */
    checked: { type: Boolean, default: null },
    /** With `checked`: the entry is one of several that can be on at once, and choosing it keeps the menu open. */
    multiple: { type: Boolean, default: false },
    /** A click leaves the menu open instead of closing it. */
    keepOpen: { type: Boolean, default: false },
});

const emit = defineEmits([
    /** The entry was chosen by click or keyboard; not while disabled. Carries the native click. */
    'click',
]);

const theme = useTheme('menuItem');
const level = useMenuLevel();

const el = ref(null);

const { controller, view } = useController(createMenuItem, {
    level,
    read: () => props,
    emit,
    elements: { root: () => el.value?.$el ?? el.value },
});

const tag = computed(() => (props.href ? 'a' : 'button'));
const resolvedVariant = computed(() => props.variant ?? theme.variant ?? 'default');
const variantClass = computed(() => theme.variants[resolvedVariant.value] ?? theme.variants.default);
</script>

<template>
    <component
        :is="tag"
        ref="el"
        :href="href || undefined"
        :target="href ? target : undefined"
        :rel="href && target !== '_self' ? 'noopener' : undefined"
        :type="href ? undefined : 'button'"
        :role="view.role"
        :tabindex="level ? -1 : undefined"
        :aria-checked="view.isChoice ? String(checked) : undefined"
        :disabled="tag === 'button' ? disabled : undefined"
        :aria-disabled="tag === 'a' && disabled ? 'true' : undefined"
        :data-variant="resolvedVariant"
        :data-state="checked ? 'checked' : undefined"
        class="cape-menu-item flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        :class="variantClass"
        @click.stop="controller.activate"
        @mouseenter="controller.pointerEnter"
        @mouseleave="controller.pointerLeave"
    >
        <!-- Whatever stands before the label; wins over the `icon` slot. -->
        <slot name="leading">
            <!-- An icon before the label. -->
            <slot name="icon" />
        </slot>
        <span class="cape-menu-item__body flex min-w-0 flex-1 flex-col">
            <span class="cape-menu-item__label flex items-center gap-2">
                <!-- The label of the entry. -->
                <slot />
            </span>
            <span v-if="description || $slots.description" class="cape-menu-item__description text-xs text-cape-neutral-500 dark:text-cape-neutral-400">
                <!-- A second, smaller line under the label; wins over `description`. -->
                <slot name="description">{{ description }}</slot>
            </span>
        </span>
        <!-- Whatever stands at the end of the entry; replaces the check mark of a choice. -->
        <slot name="trailing">
            <Icon name="cape:solid:check-mark" v-if="checked" class="cape-menu-item__check h-4 w-4 shrink-0 text-cape-primary-600 dark:text-cape-primary-400" />
        </slot>
    </component>
</template>
