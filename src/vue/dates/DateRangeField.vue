<script setup>
import Icon from '../icons/Icon.vue';
import { computed, ref, useAttrs } from 'vue';
import Button from '../actions/Button.vue';
import IconButton from '../actions/IconButton.vue';
import Popover from '../overlays/Popover.vue';
import { selectVariant } from '../../core/styles/selectVariants.js';
import { FIELD_PLACEHOLDER } from '../../core/styles/fieldStyles.js';
import { useTheme } from '../context/theme.js';
import { useTranslator } from '../context/translator.js';
import { useFormFieldAttributes } from '../forms/formField.js';
import { createDateRangeField } from '../../core/dates/dateRangeField.js';
import { useController } from '../composables/useController.js';

defineOptions({ inheritAttrs: false });

/**
 * A span of days. Two months side by side; the first click starts the span, the second ends
 * it, the footer applies it. Shortcuts beside the calendar apply at once. The `field` variant
 * also understands a typed span such as `8.9. – 16.9.2026`. The value is
 * `{ from: 'YYYY-MM-DD' | null, to: 'YYYY-MM-DD' | null }`, in the browser's local time.
 */
const props = defineProps({
    /** The span as `{ from, to }`, each a day as `YYYY-MM-DD` or `null`. */
    modelValue: { type: Object, default: () => ({ from: null, to: null }) },
    /** The earliest day allowed, as `YYYY-MM-DD`. */
    min: { type: [String, null], default: null },
    /** The latest day allowed, as `YYYY-MM-DD`. */
    max: { type: [String, null], default: null },
    /**
     * `{ label, from, to }` rows beside the calendar; `from` and `to` are `YYYY-MM-DD` strings or
     * Dates, or the row carries a `range()` function returning `{ from, to }`.
     */
    shortcuts: { type: Array, default: () => [] },
    /** How many months the calendar shows at once. */
    months: { type: Number, default: 2 },
    /** 1 = Monday … 7 = Sunday, 0 = Sunday too. */
    weekStart: { type: Number, default: 1 },
    /** BCP 47 tag for month and weekday names; the browser's own when omitted. */
    locale: { type: String, default: undefined },
    /** `field` is a form control with a typed input; `filter` is a toolbar trigger that takes the primary colour while a span is set. */
    variant: { type: String, default: 'field' },
    /** The theme decides when unset. */
    size: { type: String, default: null },
    /** Locks the control and greys it out. */
    disabled: { type: Boolean, default: false },
    /** Marks a wrong or missing date in red. Inside a FormField with an error it is set without being passed. */
    invalid: { type: Boolean, default: false },
    /** Text shown while no span is set. */
    placeholder: { type: String, default: '' },
    /** The words the picker needs — the application owns them. */
    labels: { type: Object, default: () => ({}) },
});

const emit = defineEmits([
    /** The span as `{ from, to }`, each a day as `YYYY-MM-DD` or `null`. */
    'update:modelValue',
]);

const attrs = useAttrs();
const { t } = useTranslator();
const field = useTheme('field');
const selectTheme = useTheme('select');

const WORDS = computed(() => ({
    open: t('Pick a span of days'),
    previousMonth: t('Previous month'),
    nextMonth: t('Next month'),
    clear: t('Clear'),
    apply: t('Apply'),
    ...props.labels,
}));

const isField = computed(() => props.variant === 'field');

const anchor = ref(null);

const { controller, view } = useController(createDateRangeField, {
    read: () => props,
    emit,
});

const fieldAttributes = useFormFieldAttributes(attrs);
const isInvalid = computed(() => view.value.mistyped || props.invalid || Boolean(fieldAttributes.value['aria-invalid']));

/* ----- The frame of the field variant, the look of the filter one ----- */

const frame = computed(() => [
    'flex items-center overflow-hidden',
    (isInvalid.value ? field.frameInvalid : field.frame) ?? '',
    'rounded-cape-control',
    field.sizes[props.size ?? field.size] ?? field.sizes.md,
    props.disabled ? 'cursor-not-allowed opacity-60' : '',
    attrs.class ?? '',
]);

const FRAME_INPUT = 'h-full w-full min-w-0 border-0 bg-transparent px-2.5 tabular-nums ' + FIELD_PLACEHOLDER + ' focus:outline-none dark:text-cape-neutral-100';

const FRAME_BUTTON =
    'flex h-full shrink-0 items-center justify-center px-2 text-cape-neutral-500 transition-colors focus-visible:-outline-offset-2 ' +
    'hover:bg-cape-neutral-100 hover:text-cape-neutral-700 active:bg-cape-neutral-200 disabled:cursor-not-allowed disabled:opacity-40 ' +
    'disabled:hover:bg-transparent dark:text-cape-neutral-400 dark:hover:bg-white/5 dark:hover:text-cape-neutral-200 dark:active:bg-white/15';

const skin = computed(() => selectVariant(props.variant, 'filter', selectTheme.variants));

function dayVariant(cell) {
    if (cell.end) return 'cta';

    return cell.between ? 'primary' : 'ghost';
}

const MONTH_DAY = 'text-cape-neutral-900! dark:text-cape-neutral-100!';

function dayClass(cell) {
    if (cell.end) return 'font-semibold';
    if (cell.between) return '';
    if (cell.today) return `${MONTH_DAY} ring-1 ring-inset ring-cape-neutral-200 dark:ring-white/10`;

    return cell.inMonth ? MONTH_DAY : 'opacity-85';
}
</script>

<template>
    <span
        ref="anchor"
        :class="['cape-date-range-field', ...(isField ? frame : ['inline-flex'])]"
        :shape="attrs.shape"
        :data-variant="variant"
        :data-size="size ?? field.size"
        :data-state="view.open ? 'open' : (isInvalid ? 'invalid' : (view.hasValue ? 'set' : 'empty'))"
        :data-disabled="disabled || undefined"
    >
        <template v-if="isField">
            <input
                type="text"
                :value="view.text"
                :class="['cape-date-range-field__input', FRAME_INPUT]"
                :disabled="disabled"
                :placeholder="placeholder"
                :aria-invalid="isInvalid ? 'true' : 'false'"
                autocomplete="off"
                v-bind="{ ...fieldAttributes, ...attrs, class: undefined }"
                @input="controller.type($event.target.value)"
                @blur="controller.commitTyped"
                @keydown="controller.keydown"
            />
            <button
                type="button"
                :class="['cape-date-range-field__open', FRAME_BUTTON]"
                :disabled="disabled"
                :aria-label="WORDS.open"
                :aria-expanded="view.open ? 'true' : 'false'"
                @click="controller.toggle()"
            >
                <Icon name="cape:solid:calendar" class="h-4 w-4" />
            </button>
        </template>

        <!-- The whole trigger opens the calendar; the button inside stays the control a keyboard reaches. -->
        <div
            v-else
            v-bind="{ ...attrs, class: undefined }"
            :class="['cape-date-range-field__trigger', skin.base, field.sizes[size ?? field.size] ?? field.sizes.md, 'cursor-pointer', view.hasValue ? skin.on : skin.off, isInvalid ? field.invalid ?? '' : '', disabled ? 'cursor-not-allowed opacity-60' : '', attrs.class ?? '']"
            @click="controller.press()"
        >
            <button
                type="button"
                :disabled="disabled"
                :aria-label="WORDS.open"
                :aria-expanded="view.open ? 'true' : 'false'"
                class="flex min-w-0 flex-1 items-center gap-1.5 text-left focus:outline-none"
            >
                <Icon name="cape:solid:calendar" class="h-4 w-4 shrink-0 opacity-70" />
                <span class="max-w-[18rem] truncate tabular-nums">{{ view.hasValue ? view.display : placeholder }}</span>
            </button>
            <IconButton
                v-if="view.hasValue && !disabled"
                :label="WORDS.clear"
                size="xs"
                variant="plain"
                :tooltip="false"
                class="ml-1"
                :class="skin.clear"
                @click.stop="controller.clear"
            >
                <Icon name="cape:solid:x-mark" />
            </IconButton>
            <span v-else class="ml-1 flex h-6 w-6 shrink-0 items-center justify-center" aria-hidden="true">
                <Icon name="cape:solid:chevron-down" class="h-4 w-4 transition-transform" :class="[skin.glyph ?? 'opacity-50', view.open ? 'rotate-180' : '']" />
            </span>
        </div>

        <Popover :anchor="anchor" :open="view.open" :width="view.popoverWidth" @close="controller.close">
            <div class="cape-date-range-field__picker flex flex-wrap">
                <div v-if="shortcuts.length" class="cape-date-range-field__shortcuts flex w-40 flex-col gap-0.5 border-r border-cape-neutral-200 p-2 dark:border-white/10">
                    <Button
                        v-for="shortcut in shortcuts"
                        :key="shortcut.label"
                        size="sm"
                        :variant="controller.isShortcutActive(shortcut) ? 'primary' : 'ghost'"
                        class="justify-start"
                        @click="controller.pickShortcut(shortcut)"
                    >{{ shortcut.label }}</Button>
                </div>

                <div class="cape-date-range-field__months flex flex-1 flex-wrap" @mouseleave="controller.hover(null)">
                    <div v-for="(page, index) in view.pages" :key="`${page.year}-${page.month}`" class="cape-date-range-field__calendar w-72 p-3">
                        <div class="flex items-center justify-between">
                            <IconButton v-if="index === 0" size="md" :label="WORDS.previousMonth" :tooltip="false" @click="controller.shiftMonth(-1)">
                                <Icon name="cape:solid:chevron-left" />
                            </IconButton>
                            <span v-else class="h-cape-control-sm w-cape-control-sm" aria-hidden="true"></span>
                            <span class="text-sm font-semibold text-cape-neutral-900 dark:text-cape-neutral-100">{{ page.heading }}</span>
                            <IconButton v-if="index === view.pageCount - 1" size="md" :label="WORDS.nextMonth" :tooltip="false" @click="controller.shiftMonth(1)">
                                <Icon name="cape:solid:chevron-right" />
                            </IconButton>
                            <span v-else class="h-cape-control-sm w-cape-control-sm" aria-hidden="true"></span>
                        </div>

                        <div class="mt-2 grid grid-cols-7 text-center text-[10px] font-medium uppercase tracking-wide text-cape-neutral-500 dark:text-cape-neutral-400">
                            <span v-for="name in view.weekdays" :key="name" class="py-1">{{ name }}</span>
                        </div>

                        <div role="grid" class="cape-date-range-field__days grid grid-cols-7 gap-y-0.5" @keydown="controller.gridKeydown">
                            <template v-for="cell in page.grid" :key="cell.date.getTime()">
                                <span v-if="cell.hidden" role="gridcell" aria-hidden="true" class="mx-auto h-cape-control w-cape-control"></span>
                                <Button
                                    v-else
                                    :id="cell.id"
                                    role="gridcell"
                                    size="md"
                                    :variant="dayVariant(cell)"
                                    :tabindex="cell.focused ? 0 : -1"
                                    :aria-selected="cell.end || cell.between ? 'true' : 'false'"
                                    :aria-label="cell.label"
                                    :disabled="!cell.allowed"
                                    class="radius-pill mx-auto w-9 px-0 tabular-nums"
                                    :class="dayClass(cell)"
                                    @mouseenter="controller.hover(cell.date)"
                                    @click="controller.pickDay(cell.date)"
                                >{{ cell.day }}</Button>
                            </template>
                        </div>
                    </div>
                </div>
            </div>

            <div class="cape-date-range-field__footer flex items-center justify-between gap-2 border-t border-cape-neutral-200 p-2 dark:border-white/10">
                <Button size="sm" variant="ghost" @click="controller.clear">{{ WORDS.clear }}</Button>
                <div class="flex items-center gap-4">
                    <span class="cape-date-range-field__draft text-xs tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ view.footerText }}</span>
                    <Button size="sm" variant="cta" :disabled="!view.canApply" @click="controller.apply">{{ WORDS.apply }}</Button>
                </div>
            </div>
        </Popover>
    </span>
</template>
