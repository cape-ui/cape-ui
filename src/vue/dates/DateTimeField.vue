<script setup>
import Icon from '../icons/Icon.vue';
import { computed, ref, useAttrs } from 'vue';
import Button from '../actions/Button.vue';
import IconButton from '../actions/IconButton.vue';
import Popover from '../overlays/Popover.vue';
import { FIELD_PLACEHOLDER } from '../../core/styles/fieldStyles.js';
import { useTheme } from '../context/theme.js';
import { useTranslator } from '../context/translator.js';
import { useFormFieldAttributes } from '../forms/formField.js';
import { twoDigits as pad } from '../../core/dates/clock.js';
import { createDateTimeField } from '../../core/dates/dateTimeField.js';
import { useController } from '../composables/useController.js';

defineOptions({ inheritAttrs: false });

/**
 * A field for a moment, a day or a time of day. Typed input is understood in the common
 * shapes; the button beside it opens a calendar and two clock columns, where the choice is a
 * draft until it is applied. Works in the browser's local time; the value is ISO for a
 * moment, `YYYY-MM-DD` for a day, `HH:MM` for a time.
 */
const props = defineProps({
    /** The value in the format of the `mode`: ISO for `datetime`, `YYYY-MM-DD` for `date`, `HH:MM` for `time`; `null` when empty. */
    modelValue: { type: [String, null], default: null },
    /** `datetime` · `date` · `time` */
    mode: { type: String, default: 'datetime' },
    /** Minutes between two entries of the minute column; `1` lists every minute. */
    minuteStep: { type: Number, default: 5 },
    /** The earliest value allowed, written like the value itself. */
    min: { type: [String, null], default: null },
    /** The latest value allowed, written like the value itself. */
    max: { type: [String, null], default: null },
    /** `{ label, value }` rows above the calendar; `value` is a Date, a string written like the value itself, or a function returning either. */
    shortcuts: { type: Array, default: () => [] },
    /** 1 = Monday … 7 = Sunday, 0 = Sunday too. */
    weekStart: { type: Number, default: 1 },
    /** BCP 47 tag for month and weekday names; the browser's own when omitted. */
    locale: { type: String, default: undefined },
    /** `field` shows the value in an input; `button` is the bare trigger, for a view that writes the value out itself. */
    variant: { type: String, default: 'field' },
    /** The look of the icon button the `button` variant shows, one of the IconButton variants. */
    buttonVariant: { type: String, default: 'quiet' },
    /** The theme decides when unset. */
    size: { type: String, default: null },
    /** Locks the control and greys it out. */
    disabled: { type: Boolean, default: false },
    /** Marks a wrong or missing date in red. Inside a FormField with an error it is set without being passed. */
    invalid: { type: Boolean, default: false },
    /** Grey text shown while the field is empty. The `button` variant shows none. */
    placeholder: { type: String, default: '' },
    /** The words the picker needs — the application owns them. */
    labels: { type: Object, default: () => ({}) },
});

const emit = defineEmits([
    /** The value in the format of the `mode`, `null` once emptied. */
    'update:modelValue',
]);

const attrs = useAttrs();
const { t } = useTranslator();
const field = useTheme('field');

const WORDS = computed(() => ({
    open: t('Pick a date and time'),
    previousMonth: t('Previous month'),
    nextMonth: t('Next month'),
    previousYear: t('Earlier'),
    nextYear: t('Later'),
    chooseMonth: t('Choose month or year'),
    today: t('Today'),
    hours: t('Hours'),
    minutes: t('Minutes'),
    clear: t('Clear'),
    apply: t('Apply'),
    ...props.labels,
}));

const anchor = ref(null);
const hourList = ref(null);
const minuteList = ref(null);

const { controller, view } = useController(createDateTimeField, {
    read: () => props,
    emit,
    elements: { hours: () => hourList.value, minutes: () => minuteList.value },
});

const fieldAttributes = useFormFieldAttributes(attrs);
const isInvalid = computed(() => view.value.mistyped || props.invalid || Boolean(fieldAttributes.value['aria-invalid']));

/* ----- The frame, as NumberField draws it around its stepper ----- */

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

const navLabels = computed(() => (view.value.panel === 'days'
    ? [WORDS.value.previousMonth, WORDS.value.nextMonth]
    : [WORDS.value.previousYear, WORDS.value.nextYear]));

// Every cell is a Button: the chosen day carries the primary tint, today only a ring, the rest stay ghosts.
function dayVariant(cell) {
    return cell.chosen ? 'primary' : 'ghost';
}

const MONTH_DAY = 'text-cape-neutral-900! dark:text-cape-neutral-100!';

function dayClass(cell) {
    if (cell.chosen) return 'font-semibold';
    if (cell.today) return `${MONTH_DAY} ring-1 ring-inset ring-cape-neutral-200 dark:ring-white/10`;

    return cell.inMonth ? MONTH_DAY : 'opacity-85';
}

const CLOCK_LIST =
    'slim-scrollbar absolute inset-y-0 w-1/2 overflow-y-auto px-2 py-2 ' +
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cape-primary-500';
</script>

<template>
    <span
        ref="anchor"
        :class="['cape-date-time-field', ...(variant === 'button' ? ['inline-flex', attrs.class ?? ''] : frame)]"
        :shape="attrs.shape"
        :data-mode="mode"
        :data-variant="variant"
        :data-size="size ?? field.size"
        :data-state="view.open ? 'open' : (isInvalid ? 'invalid' : (view.hasValue ? 'set' : 'empty'))"
        :data-disabled="disabled || undefined"
    >
        <IconButton
            v-if="variant === 'button'"
            :label="WORDS.open"
            :size="size"
            :variant="buttonVariant"
            :disabled="disabled"
            :aria-expanded="view.open ? 'true' : 'false'"
            @click="controller.toggle()"
        >
            <Icon name="cape:solid:calendar" v-if="view.hasCalendar" />
            <Icon name="cape:solid:clock" v-else />
        </IconButton>
        <input
            v-else
            type="text"
            :value="view.text"
            :class="['cape-date-time-field__input', FRAME_INPUT]"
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
            v-if="variant === 'field'"
            type="button"
            :class="['cape-date-time-field__open', FRAME_BUTTON]"
            :disabled="disabled"
            :aria-label="WORDS.open"
            :aria-expanded="view.open ? 'true' : 'false'"
            @click="controller.toggle()"
        >
            <Icon name="cape:solid:calendar" v-if="view.hasCalendar" class="h-4 w-4" />
            <Icon name="cape:solid:clock" v-else class="h-4 w-4" />
        </button>

        <Popover :anchor="anchor" :open="view.open" :width="view.popoverWidth" @close="controller.close">
            <div v-if="shortcuts.length" class="cape-date-time-field__shortcuts flex flex-wrap gap-1.5 border-b border-cape-neutral-200 p-2 dark:border-white/10">
                <Button v-for="shortcut in shortcuts" :key="shortcut.label" size="sm" variant="secondary" @click="controller.pickShortcut(shortcut)">{{ shortcut.label }}</Button>
            </div>

            <div class="cape-date-time-field__picker flex flex-wrap">
                <div v-if="view.hasCalendar" class="cape-date-time-field__calendar w-72 p-3">
                    <div class="flex items-center justify-between">
                        <IconButton size="md" :label="navLabels[0]" :tooltip="false" @click="controller.shiftView(-1)">
                            <Icon name="cape:solid:chevron-left" />
                        </IconButton>
                        <Button size="sm" variant="ghost" :aria-label="WORDS.chooseMonth" class="font-semibold text-cape-neutral-900 dark:text-cape-neutral-100" @click="controller.toggleHeading">
                            {{ view.title }}
                        </Button>
                        <IconButton size="md" :label="navLabels[1]" :tooltip="false" @click="controller.shiftView(1)">
                            <Icon name="cape:solid:chevron-right" />
                        </IconButton>
                    </div>

                    <div v-if="view.panel === 'months'" class="mt-2 grid h-[15.5rem] grid-cols-3 content-start gap-1">
                        <Button
                            v-for="(name, month) in view.monthNames"
                            :key="name"
                            size="md"
                            :variant="month === view.viewMonth ? 'primary' : 'ghost'"
                            @click="controller.pickMonth(month)"
                        >{{ name }}</Button>
                    </div>

                    <div v-else-if="view.panel === 'years'" class="mt-2 grid h-[15.5rem] grid-cols-5 content-start gap-1">
                        <Button
                            v-for="year in view.years"
                            :key="year"
                            size="md"
                            :variant="year === view.viewYear ? 'primary' : 'ghost'"
                            class="w-full px-0 tabular-nums"
                            @click="controller.pickYear(year)"
                        >{{ year }}</Button>
                    </div>

                    <div v-if="view.panel === 'days'" class="mt-2 grid grid-cols-7 text-center text-[10px] font-medium uppercase tracking-wide text-cape-neutral-500 dark:text-cape-neutral-400">
                        <span v-for="name in view.weekdays" :key="name" class="py-1">{{ name }}</span>
                    </div>

                    <div v-if="view.panel === 'days'" role="grid" class="cape-date-time-field__days grid grid-cols-7 gap-y-0.5" @keydown="controller.gridKeydown">
                        <Button
                            v-for="cell in view.days"
                            :id="cell.id"
                            :key="cell.date.getTime()"
                            role="gridcell"
                            size="md"
                            :variant="dayVariant(cell)"
                            :tabindex="cell.focused ? 0 : -1"
                            :aria-selected="cell.chosen ? 'true' : 'false'"
                            :aria-label="cell.label"
                            :disabled="!cell.allowed"
                            class="radius-pill mx-auto w-9 px-0 tabular-nums"
                            :class="dayClass(cell)"
                            @click="controller.pickDay(cell.date)"
                        >{{ cell.day }}</Button>
                    </div>

                    <div class="mt-2 flex justify-end">
                        <Button size="sm" variant="ghost" @click="controller.goToday">{{ WORDS.today }}</Button>
                    </div>
                </div>

                <!-- Absolutely placed inside a stretched box, so the columns take the calendar's height instead of dictating it. -->
                <div v-if="view.hasClock" class="cape-date-time-field__clock relative self-stretch border-cape-neutral-200 dark:border-white/10" :class="view.hasCalendar ? 'w-[136px] border-l' : 'h-72 w-full'">
                    <div
                        ref="hourList"
                        role="listbox"
                        tabindex="0"
                        :aria-label="WORDS.hours"
                        :class="[CLOCK_LIST, 'left-0']"
                        @keydown="controller.hourKeydown"
                    >
                        <Button
                            v-for="hour in view.hours"
                            :key="hour"
                            role="option"
                            size="sm"
                            tabindex="-1"
                            full-width
                            :variant="view.draftHour === hour ? 'primary' : 'ghost'"
                            :aria-selected="view.draftHour === hour ? 'true' : 'false'"
                            class="my-0.5 px-0 tabular-nums"
                            @click="controller.setHour(hour)"
                        >{{ pad(hour) }}</Button>
                    </div>
                    <div
                        ref="minuteList"
                        role="listbox"
                        tabindex="0"
                        :aria-label="WORDS.minutes"
                        :class="[CLOCK_LIST, 'right-0 border-l border-cape-neutral-200 dark:border-white/10']"
                        @keydown="controller.minuteKeydown"
                    >
                        <Button
                            v-for="minute in view.minutes"
                            :key="minute"
                            role="option"
                            size="sm"
                            tabindex="-1"
                            full-width
                            :variant="view.draftMinute === minute ? 'primary' : 'ghost'"
                            :aria-selected="view.draftMinute === minute ? 'true' : 'false'"
                            class="my-0.5 px-0 tabular-nums"
                            @click="controller.setMinute(minute)"
                        >{{ pad(minute) }}</Button>
                    </div>
                </div>
            </div>

            <div class="cape-date-time-field__footer flex items-center justify-between gap-2 border-t border-cape-neutral-200 p-2 dark:border-white/10">
                <Button size="sm" variant="ghost" @click="controller.clear">{{ WORDS.clear }}</Button>
                <div class="flex items-center gap-2">
                    <span class="cape-date-time-field__draft text-xs tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ view.draftText }}</span>
                    <Button v-if="view.hasClock" size="sm" variant="cta" @click="controller.apply">{{ WORDS.apply }}</Button>
                </div>
            </div>
        </Popover>
    </span>
</template>
