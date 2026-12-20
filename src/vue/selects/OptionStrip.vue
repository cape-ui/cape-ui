<script setup>
import { computed, h, ref } from 'vue';
import Icon from '../icons/Icon.vue';
import Tooltip from '../overlays/Tooltip.vue';
import { useTheme } from '../context/theme.js';
import { createOptionStrip, hasCount, showsIconOnly } from '../../core/selects/optionStrip.js';
import { useController } from '../composables/useController.js';

const props = defineProps({
    /**
     * `{ value, label, hint?, count?, icon?, hideLabel?, disabled? }` — the application owns
     * every word of it. `icon` is the name of an icon, such as `cape:solid:mode-list`, or a component. A single option can be closed off while the rest stay open, for an
     * answer the state does not allow yet.
     */
    options: { type: Array, default: () => [] },
    /** One value when picking one of them, an array of values when each is its own switch. */
    modelValue: { type: [String, Number, Boolean, Object, Array], default: null },
    /** Makes every option a switch of its own, so several can be on at once; the value is then an array. */
    multiple: { type: Boolean, default: false },
    /** Picking the one already taken lets go of it again. Ignored while `multiple`. */
    clearable: { type: Boolean, default: false },
    /**
     * `pills` gives every option its own outline — a row of switches beside other controls.
     * `segmented` puts them in one frame, which reads as one question with n answers.
     */
    variant: { type: String, default: null },
    /** `md` stands beside 36px fields; `sm` sits in a dense toolbar beside small buttons. The theme decides when unset. */
    size: { type: String, default: null },
    /** A dot marks what is taken. Off where the tint alone is enough. */
    marker: { type: Boolean, default: true },
    /**
     * The strip spans the width of its container, and once the labels no longer fit into it, options
     * with an icon show only the icon and their count; the label becomes the tooltip. The labels
     * return as soon as there is room for them again.
     */
    collapsible: { type: Boolean, default: false },
    /** Locks the whole strip and greys it out. A single option is closed off with its own `disabled`. */
    disabled: { type: Boolean, default: false },
    /** The accessible name of the strip: the question its options answer. */
    ariaLabel: { type: String, default: '' },
});

const emit = defineEmits([
    /** The value of the option taken, `null` when `clearable` lets go of it, or with `multiple` the array of values that are on. */
    'update:modelValue',
]);

const Hinted = (hinted, { slots }) => (hinted.text ? h(Tooltip, { text: hinted.text }, slots) : slots.default());

Hinted.props = ['text'];

function glyphName(option) {
    return typeof option.icon === 'string' ? option.icon : undefined;
}

function glyphOf(option) {
    return typeof option.icon === 'string' ? Icon : option.icon;
}

const theme = useTheme('optionStrip');

// Several answers at once cannot share one sliding surface, so they are pills unless told otherwise.
const variant = computed(() => props.variant ?? (props.multiple ? 'pills' : theme.variant ?? 'segmented'));
const size = computed(() => props.size ?? theme.size ?? 'md');
const skin = computed(() => theme.variants[variant.value] ?? theme.variants.pills);
const scale = computed(() => theme.sizes[size.value] ?? theme.sizes.md);
const frame = computed(() => [theme.frames[variant.value] ?? theme.frames.pills, variant.value === 'segmented' ? scale.value.frame : '']);

const stripEl = ref(null);

const { controller, view } = useController(createOptionStrip, {
    read: () => ({
        options: props.options,
        modelValue: props.modelValue,
        multiple: props.multiple,
        clearable: props.clearable,
        disabled: props.disabled,
        collapsible: props.collapsible,
        variant: variant.value,
    }),
    emit,
    elements: { strip: () => stripEl.value },
});

const { isTaken, closed, tabStop, pick } = controller;
const slides = computed(() => view.value.slides);
const surface = computed(() => view.value.surface);
const collapsed = computed(() => view.value.collapsed);
const stretch = computed(() => (props.collapsible && variant.value === 'segmented' ? 'flex-1 justify-center' : ''));

function iconOnly(option) {
    return showsIconOnly(option, collapsed.value);
}
</script>

<template>
    <div
        ref="stripEl"
        class="cape-option-strip option-strip"
        :class="[frame, slides ? 'relative' : '', collapsible ? 'w-full' : '', stretch ? '*:flex-1' : '']"
        :role="multiple ? 'group' : 'radiogroup'"
        @keydown="controller.keydown"
        :aria-label="ariaLabel || undefined"
        :data-variant="variant"
        :data-size="size"
        :data-disabled="disabled || undefined"
        :data-collapsed="collapsed || undefined"
    >
        <span
            v-if="slides && surface.shown"
            aria-hidden="true"
            class="cape-option-strip__surface absolute inset-y-px origin-center rounded-full motion-reduce:transition-none motion-reduce:scale-100"
            :class="[
                skin.surface,
                surface.still ? '' : 'transition-[transform,width] duration-[260ms] [transition-timing-function:cubic-bezier(0.34,1.32,0.64,1)]',
            ]"
            :style="{
                transform: `translateX(${surface.x}px) scaleX(${surface.moving ? 1.06 : 1}) scaleY(${surface.moving ? 0.94 : 1})`,
                width: `${surface.width}px`,
                left: 0,
            }"
        ></span>

        <template v-for="option in options" :key="String(option.value)">
            <Tooltip v-if="iconOnly(option)" :text="option.label">
                <button
                    type="button"
                    :disabled="closed(option)"
                    :tabindex="tabStop(option)"
                    :aria-pressed="multiple ? (isTaken(option.value) ? 'true' : 'false') : undefined"
                    :aria-checked="multiple ? undefined : (isTaken(option.value) ? 'true' : 'false')"
                    :aria-label="option.label"
                    :role="multiple ? undefined : 'radio'"
                    :data-state="isTaken(option.value) ? 'on' : 'off'"
                    :class="['cape-option-strip__option', skin.base, stretch, option.icon ? scale.iconOnly : scale.option, isTaken(option.value) ? skin.on : skin.off, !slides && isTaken(option.value) ? skin.surface ?? '' : '', closed(option) ? 'cursor-not-allowed opacity-50' : '']"
                    @click="pick(option.value)"
                >
                    <component :is="glyphOf(option)" v-if="option.icon" :name="glyphName(option)" class="shrink-0" :class="scale.glyph" />
                    <span v-else class="sr-only">{{ option.label }}</span>
                    <span
                        v-if="hasCount(option)"
                        class="cape-option-strip__count font-accent shrink-0 rounded-cape-control text-center font-semibold tabular-nums"
                        :class="[scale.count, isTaken(option.value) ? skin.countOn : skin.countOff]"
                    >{{ option.count }}</span>
                </button>
            </Tooltip>

            <Hinted v-else :text="option.hint">
            <button
                type="button"
                :disabled="closed(option)"
                :tabindex="tabStop(option)"
                :aria-description="option.hint || undefined"
                :aria-pressed="multiple ? (isTaken(option.value) ? 'true' : 'false') : undefined"
                :aria-checked="multiple ? undefined : (isTaken(option.value) ? 'true' : 'false')"
                :role="multiple ? undefined : 'radio'"
                :data-state="isTaken(option.value) ? 'on' : 'off'"
                :class="['cape-option-strip__option', skin.base, stretch, scale.option, isTaken(option.value) ? skin.on : skin.off, !slides && isTaken(option.value) ? skin.surface ?? '' : '', closed(option) ? 'cursor-not-allowed opacity-50' : '']"
                @click="pick(option.value)"
            >
                <span
                    v-if="marker && variant === 'pills' && isTaken(option.value)"
                    class="cape-option-strip__marker h-1.5 w-1.5 shrink-0 rounded-full bg-cape-primary-600 dark:bg-cape-primary-400"
                ></span>
                <component :is="glyphOf(option)" v-if="option.icon" :name="glyphName(option)" class="shrink-0" :class="scale.glyph" />
                <span :class="collapsible ? 'whitespace-nowrap' : ''">{{ option.label }}</span>
                <span
                    v-if="hasCount(option)"
                    class="cape-option-strip__count font-accent shrink-0 rounded-cape-control text-center font-semibold tabular-nums"
                    :class="[scale.count, isTaken(option.value) ? skin.countOn : skin.countOff]"
                >{{ option.count }}</span>
            </button>
            </Hinted>
        </template>
    </div>
</template>
