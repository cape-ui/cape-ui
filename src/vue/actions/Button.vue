<script setup>
import Icon from '../icons/Icon.vue';
import { computed, ref, useAttrs, useSlots } from 'vue';
import Popover from '../overlays/Popover.vue';
import { createButton } from '../../core/actions/button.js';
import { useController } from '../composables/useController.js';
import { vRipple } from '../directives/ripple.js';
import { useButtonDefaults } from '../context/buttonDefaults.js';

defineOptions({ inheritAttrs: false });

const props = defineProps({
    /** Fallback label — the default slot wins when both are set. */
    label: { type: String, default: '' },
    /** `cta` is the one-off ask, `primary` the persistent action, the rest quiet neighbours. */
    variant: { type: String, default: null },
    /** `xs`, `sm`, `md` or `lg`. The theme decides when unset. */
    size: { type: String, default: null },
    /** Renders a spinner in the leading slot, disables the button. */
    loading: { type: Boolean, default: false },
    /** Locks the button and greys it out. */
    disabled: { type: Boolean, default: false },
    /** Stretches the button over the whole width of its container. */
    fullWidth: { type: Boolean, default: false },
    /** For submit buttons inside forms. Ignored when `href` is set. */
    type: { type: String, default: 'button' },
    /** When set, the component renders as `<a href>` instead of `<button>` — same look, keeps native link behaviour (middle-click, right-click "open in new tab"). */
    href: { type: String, default: null },
    /** Where the link opens, such as `_blank` for a new tab. Only with `href`. */
    target: { type: String, default: null },
    /** The `rel` of the link. Unset, a link that opens in a new tab gets `noopener`. Only with `href`. */
    rel: { type: String, default: null },
    /** Material-style ripple on press. Skipped when the button is disabled or loading; the theme decides when unset. */
    ripple: { type: Boolean, default: null },
    /** Accessible label of the chevron half when the `menu` slot turns this into a split button. */
    menuLabel: { type: String, default: 'Open menu' },
    /** Width of the popover in pixels — passed through to `Popover`. */
    menuWidth: { type: [String, Number], default: 240 },
});

const defaults = useButtonDefaults();

const emit = defineEmits([
    /** The button, or the action half of a split button, was clicked; not while disabled or loading. Carries the native click. */
    'click',
    /** The menu of a split button opened. */
    'menu-open',
    /** The menu of a split button closed. */
    'menu-close',
]);

const attrs = useAttrs();
const slots = useSlots();

const resolvedVariant = computed(() => props.variant ?? defaults.variant ?? 'primary');
const resolvedSize = computed(() => props.size ?? defaults.size ?? 'md');

const size = computed(() => defaults.sizes[resolvedSize.value] ?? defaults.sizes.md);
const variantClass = computed(() => defaults.variants[resolvedVariant.value] ?? defaults.variants.primary);
const splitFrameClass = computed(() => defaults.split.frame[resolvedVariant.value] ?? '');
const splitHalfClass = computed(() => defaults.split.half[resolvedVariant.value] ?? variantClass.value);
const splitDividerClass = computed(() => defaults.split.divider[resolvedVariant.value] ?? 'bg-current opacity-15');

const isDisabled = computed(() => props.disabled || props.loading);
const hasMenu = computed(() => Boolean(slots.menu));

const rippleOn = computed(() => (props.ripple ?? defaults.ripple ?? true) && !isDisabled.value);

const rootEl = ref(null);

const { controller, view } = useController(createButton, { read: () => props, emit });

// Zero specificity on purpose: a size class written on the icon itself has to win.
const LABEL = 'cape-button__label [:where(&>svg)]:inline-block [:where(&>svg)]:size-[1.25em] [:where(&>svg)]:align-[-0.25em]';

const isAnchor = computed(() => props.href !== null);
const resolvedRel = computed(() => props.rel ?? (props.target === '_blank' ? 'noopener' : null));
</script>

<template>
    <component
        v-if="!hasMenu"
        :is="isAnchor ? 'a' : 'button'"
        v-bind="attrs"
        :type="isAnchor ? null : type"
        :href="isAnchor ? (isDisabled ? null : href) : null"
        :target="isAnchor ? target : null"
        :rel="isAnchor ? resolvedRel : null"
        :disabled="isAnchor ? null : isDisabled"
        :aria-disabled="isAnchor && isDisabled ? 'true' : null"
        :data-variant="resolvedVariant"
        :data-size="resolvedSize"
        :data-state="loading ? 'loading' : (isDisabled ? 'disabled' : undefined)"
        :class="[
            'cape-button relative inline-flex shrink-0 items-center justify-center overflow-hidden whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 dark:focus-visible:ring-offset-cape-neutral-900 disabled:cursor-not-allowed disabled:opacity-60',
            isAnchor && isDisabled ? 'cursor-not-allowed opacity-60' : '',
            size.box,
            'rounded-cape-control',
            variantClass,
            fullWidth ? 'w-full' : '',
        ]"
        v-ripple="rippleOn"
        @click="controller.actionClick"
    >
        <span v-if="loading" :class="[size.glyph, 'cape-button__spinner flex items-center justify-center']">
            <Icon name="cape:outline:spinner" class="animate-spin" />
        </span>
        <span
            v-else-if="$slots.icon"
            :class="[size.glyph, 'cape-button__icon flex items-center justify-center [&>svg]:h-full [&>svg]:w-full']"
        >
            <!-- A glyph before the label; a spinner takes its place while loading. -->
            <slot name="icon" />
        </span>

        <span v-if="$slots.default || label" :class="LABEL">
            <!-- The label; wins over `label`. -->
            <slot>{{ label }}</slot>
        </span>

        <span v-if="$slots.chip" class="cape-button__chip flex items-center">
            <!-- A small extra after the label, such as a count or a `Kbd`. -->
            <slot name="chip" />
        </span>

        <span
            v-if="$slots.iconRight && !loading"
            :class="[size.glyph, 'cape-button__icon flex items-center justify-center [&>svg]:h-full [&>svg]:w-full']"
        >
            <!-- A glyph after the label, hidden while loading. -->
            <slot name="iconRight" />
        </span>
    </component>

    <span
        v-else
        ref="rootEl"
        :data-variant="resolvedVariant"
        :data-size="resolvedSize"
        :data-split="true"
        :data-state="loading ? 'loading' : (isDisabled ? 'disabled' : (view.menuOpen ? 'open' : undefined))"
        :class="[
            'cape-button relative isolate inline-flex shrink-0 overflow-hidden whitespace-nowrap align-middle disabled:cursor-not-allowed disabled:opacity-60',
            'rounded-cape-control',
            splitFrameClass,
            fullWidth ? 'w-full' : '',
        ]"
    >
        <component
            :is="isAnchor ? 'a' : 'button'"
            v-bind="attrs"
            :type="isAnchor ? null : type"
            :href="isAnchor ? (isDisabled ? null : href) : null"
            :target="isAnchor ? target : null"
            :rel="isAnchor ? resolvedRel : null"
            :disabled="isAnchor ? null : isDisabled"
            :aria-disabled="isAnchor && isDisabled ? 'true' : null"
            :class="[
                'cape-button__action relative inline-flex flex-1 items-center justify-center overflow-hidden transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset',
                isAnchor && isDisabled ? 'cursor-not-allowed opacity-60' : '',
                size.splitAction,
                splitHalfClass,
            ]"
            v-ripple="rippleOn"
            @click="controller.actionClick"
        >
                <span v-if="loading" :class="[size.glyph, 'cape-button__spinner flex items-center justify-center']">
                <Icon name="cape:outline:spinner" class="animate-spin" />
            </span>
            <span v-else-if="$slots.icon" :class="[size.glyph, 'cape-button__icon flex items-center justify-center [&>svg]:h-full [&>svg]:w-full']">
                <slot name="icon" />
            </span>

            <span v-if="$slots.default || label" :class="LABEL"><slot>{{ label }}</slot></span>

            <span v-if="$slots.chip" class="cape-button__chip flex items-center"><slot name="chip" /></span>
        </component>

        <span aria-hidden="true" :class="['cape-button__divider w-px self-stretch', splitDividerClass]"></span>

        <button
            type="button"
            :disabled="isDisabled"
            :aria-label="menuLabel"
            :aria-expanded="view.menuOpen ? 'true' : 'false'"
            :aria-haspopup="'menu'"
            :class="[
                'cape-button__menu relative inline-flex shrink-0 items-center justify-center overflow-hidden transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset',
                size.splitMenu,
                splitHalfClass,
            ]"
            v-ripple="rippleOn"
            @click="controller.menuClick"
        >
            <Icon name="cape:solid:chevron-down" :class="[size.chevron, 'cape-button__chevron transition-transform']" :style="{ transform: view.menuOpen ? 'rotate(180deg)' : 'none' }" />
        </button>

        <Popover
            :anchor="rootEl"
            :open="view.menuOpen"
            :width="menuWidth"
            @close="controller.closeMenu"
        >
            <!-- Turns the button into a split button: the menu its chevron opens. `close` shuts it. -->
            <slot name="menu" :close="controller.closeMenu" />
        </Popover>
    </span>
</template>

