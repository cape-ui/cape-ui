<script setup>
import { computed, useAttrs } from 'vue';
import Tooltip from '../overlays/Tooltip.vue';
import { forwardClick } from '../../core/actions/button.js';
import { vRipple } from '../directives/ripple.js';
import { useTheme } from '../context/theme.js';

defineOptions({ inheritAttrs: false });

const props = defineProps({
    /** Doubles as the accessible name and the tooltip text — never a native title. */
    label: { type: String, required: true },
    /** `xs` … `xl`; the theme decides when unset. */
    size: { type: String, default: null },
    /** `quiet`, `secondary`, `primary`, `outlined`, `danger`, `active` or `plain`. The theme decides when unset. */
    variant: { type: String, default: null },
    /** Off, the `label` stays the accessible name but no tooltip shows, for a button whose meaning is plain where it stands. */
    tooltip: { type: Boolean, default: true },
    /** Locks the button and greys it out. */
    disabled: { type: Boolean, default: false },
    /** Set to open a link instead of acting in place; `target` follows it. */
    href: { type: String, default: '' },
    /** Where the link of `href` opens; a new tab when unset. */
    target: { type: String, default: '_blank' },
    /** Material-style ripple on press. Skipped when the button is disabled; the theme decides when unset. */
    ripple: { type: Boolean, default: null },
});

const theme = useTheme('iconButton');

const emit = defineEmits([
    /** The button was clicked; not while disabled. Carries the native click. */
    'click',
]);

function onClick(event) {
    forwardClick(event, props.disabled, emit);
}

const attrs = useAttrs();

const resolvedSize = computed(() => props.size ?? theme.size ?? 'md');
const resolvedVariant = computed(() => props.variant ?? theme.variant ?? 'quiet');

const box = computed(() => theme.boxes[resolvedSize.value] ?? theme.boxes.md);
const glyph = computed(() => theme.glyphs[resolvedSize.value] ?? theme.glyphs.md);
const variant = computed(() => theme.variants[resolvedVariant.value] ?? theme.variants.quiet);
const rippleOn = computed(() => (props.ripple ?? theme.ripple ?? true) && !props.disabled);
</script>

<template>
    <Tooltip :text="tooltip ? label : ''">
        <component
            :is="href ? 'a' : 'button'"
            :type="href ? undefined : 'button'"
            :href="href || undefined"
            :target="href ? target : undefined"
            :rel="href ? 'noopener' : undefined"
            v-bind="attrs"
            v-ripple="rippleOn"
            @click="onClick"
            :aria-label="label"
            :disabled="href ? undefined : disabled"
            :aria-disabled="href && disabled ? 'true' : undefined"
            :data-variant="resolvedVariant"
            :data-size="resolvedSize"
            class="cape-icon-button relative flex shrink-0 items-center justify-center overflow-hidden rounded-full transition-colors duration-[250ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cape-primary-500 disabled:cursor-not-allowed disabled:opacity-60"
            :class="[box, variant]"
        >
                <span :class="glyph" class="cape-icon-button__glyph flex items-center justify-center [&>svg]:h-full [&>svg]:w-full">
                <!-- The icon, such as an `Icon`; it is sized to match `size`. -->
                <slot />
            </span>
        </component>
    </Tooltip>
</template>

