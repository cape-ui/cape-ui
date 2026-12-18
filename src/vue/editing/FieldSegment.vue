<script setup>
import { computed, ref, useId } from 'vue';
import { createFieldSegment } from '../../core/editing/fieldSegment.js';
import { useController } from '../composables/useController.js';
import { useTranslator } from '../context/translator.js';
import IconButton from '../actions/IconButton.vue';
import Icon from '../icons/Icon.vue';

const props = defineProps({
    /** The small caption above the value. */
    label: { type: String, required: true },
    /** The value shown. `null` or an empty string shows a dash. */
    value: { type: [String, Number], default: null },
    /** A status mark before the value. Allowed: neutral | success | warning | danger. Empty shows none. A message in place of the value brings a mark of its own. */
    state: { type: String, default: '' },
    /** Makes the segment react to the pointer and invites to "Set" a missing value. The value becomes a button; its click belongs to whatever wraps the segment. */
    interactive: { type: Boolean, default: false },
    /** Whether what a click on an `interactive` segment opens is open, for assistive technology. */
    expanded: { type: Boolean, default: null },
    /** A small mark after a filled value that tells what a click does: `menu` shows a chevron, `edit` a pencil. */
    affordance: { type: String, default: '' },
    /** A click copies the value to the clipboard and confirms it in the value's place. */
    copy: { type: Boolean, default: false },
    /** Sets the value in the monospace font, for codes and identifiers. */
    mono: { type: Boolean, default: false },
    /** Colours the value itself in the colour of its `state`, not only the mark before it. */
    emphasize: { type: Boolean, default: false },
    /** How the `state` is marked: `dot` or `icon`. */
    indicator: { type: String, default: 'dot' },
    /** Shows a spinner beside the value while it is being written. */
    saving: { type: Boolean, default: false },
    /** A message shown in place of the value when a write failed. A cross beside it closes it and brings the value back. */
    error: { type: String, default: '' },
});

const emit = defineEmits([
    /** The message of a failed write was closed. The value shows again; clear `error`. */
    'cancel',
]);

const { t } = useTranslator();

const DOTS = {
    neutral: 'bg-cape-neutral-300 dark:bg-cape-neutral-600',
    success: 'bg-cape-success-500',
    warning: 'bg-cape-warning-500',
    danger: 'bg-cape-danger-500',
};

const ICONS = {
    neutral: { name: 'cape:outline:exclamation-circle', class: 'text-cape-neutral-300 dark:text-cape-neutral-600' },
    success: { name: 'cape:outline:check-circle', class: 'text-cape-success-500 dark:text-cape-success-400' },
    warning: { name: 'cape:outline:exclamation-triangle', class: 'text-cape-warning-500 dark:text-cape-warning-400' },
    danger: { name: 'cape:outline:exclamation-triangle', class: 'text-cape-danger-500 dark:text-cape-danger-400' },
};

// The button inside takes the keyboard, the whole segment shows that it has it.
const FOCUSABLE = 'cursor-pointer transition-colors hover:bg-black/[0.04] has-[[aria-labelledby]:focus-visible]:rounded-cape-menu has-[[aria-labelledby]:focus-visible]:ring-2 has-[[aria-labelledby]:focus-visible]:ring-inset has-[[aria-labelledby]:focus-visible]:ring-cape-primary-500 dark:hover:bg-white/5';

const FAILED = { name: 'cape:outline:exclamation-circle', class: 'text-cape-danger-500 dark:text-cape-danger-400' };

const VALUE_VARIANTS = {
    neutral: 'text-cape-neutral-500 dark:text-cape-neutral-400',
    success: 'text-cape-success-700 dark:text-cape-success-300',
    warning: 'text-cape-warning-700 dark:text-cape-warning-300',
    danger: 'text-cape-danger-700 dark:text-cape-danger-300',
};

const useIcon = computed(() => props.indicator === 'icon');
const valueClass = computed(() => (props.emphasize && VALUE_VARIANTS[props.state]) || 'text-cape-neutral-900 dark:text-cape-neutral-100');

const id = useId();
const control = ref(null);

const { controller, view } = useController(createFieldSegment, { read: () => props, emit, elements: { control: () => (view.value.clickable ? control.value : null) } });

// The mark of the state speaks for the value, so a message in its place brings its own.
const iconMark = computed(() => (view.value.error ? FAILED : (useIcon.value && ICONS[props.state]) || null));
const dotClass = computed(() => (useIcon.value ? '' : DOTS[props.state] || ''));
</script>

<template>
    <div
        @click="controller.click($event)"
        class="cape-field-segment relative min-w-[100px] px-4 py-2.5"
        :class="view.clickable ? FOCUSABLE : ''"
        :data-state="state || undefined"
        :data-interactive="interactive || undefined"
        :data-saving="saving || undefined"
        :data-error="view.error ? true : undefined"
    >
        <!-- Nothing here is ever cut off: the segment grows to its content instead. -->
        <p :id="`${id}-label`" class="cape-field-segment__label whitespace-nowrap text-[10px] font-medium uppercase tracking-wide text-cape-neutral-600 dark:text-cape-neutral-400">{{ label }}</p>

        <p class="cape-field-segment__value mt-0.5 flex items-center gap-1.5">
            <component
                :is="view.clickable ? 'button' : 'span'"
                :id="`${id}-value`"
                ref="control"
                :type="view.clickable ? 'button' : undefined"
                :aria-labelledby="view.clickable ? `${id}-label ${id}-value` : undefined"
                :aria-expanded="view.clickable && expanded !== null ? expanded : undefined"
                class="cape-field-segment__control flex items-center gap-1.5 text-left"
                :class="view.clickable ? 'cursor-pointer focus:outline-none' : ''"
            >
                <Icon
                    v-if="iconMark"
                    :name="iconMark.name"
                    aria-hidden="true"
                    class="h-4 w-4 shrink-0"
                    :class="iconMark.class"
                />

                <span
                    v-else-if="dotClass"
                    aria-hidden="true"
                    class="h-[7px] w-[7px] shrink-0 rounded-full"
                    :class="dotClass"
                ></span>

                <Icon name="cape:outline:spinner" v-if="saving" class="h-3 w-3 shrink-0 animate-spin text-cape-neutral-500" />

                <span v-if="view.error" class="text-sm font-medium text-cape-danger-600 dark:text-cape-danger-400">{{ view.error }}</span>

                <!-- The confirmation replaces the value instead of covering it — same spot, so the eye stays put. -->
                <span
                    v-else-if="view.copied"
                    class="whitespace-nowrap text-sm font-medium text-cape-success-600 dark:text-cape-success-400"
                >{{ t('Copied!') }}</span>

                <span
                    v-else-if="view.filled"
                    class="whitespace-nowrap text-sm font-medium"
                    :class="[valueClass, mono ? 'font-mono' : '']"
                >{{ value }}</span>

                <span v-else class="flex items-baseline gap-1.5 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">
                    –
                    <span v-if="interactive" class="text-xs underline decoration-dotted underline-offset-2">{{ t('Set') }}</span>
                </span>

                <!-- A filled value gives away nothing about being editable; the marker does. Kept out of
                     the chain above, which decides what the value itself reads as. -->
                <template v-if="view.filled && !view.error && !view.copied">
                    <Icon name="cape:outline:chevron-down" v-if="affordance === 'menu'" class="h-3 w-3 shrink-0 text-cape-neutral-400 dark:text-cape-neutral-500" stroke-width="2.5" />

                    <Icon
                        v-else-if="affordance === 'edit'"
                        name="cape:outline:pencil"
                        class="h-3 w-3 shrink-0 text-cape-neutral-400 dark:text-cape-neutral-500"
                    />
                </template>
            </component>

            <!-- As high as the line of the value, so the segment keeps its height. -->
            <IconButton v-if="view.error" :label="t('Close')" size="xs" variant="plain" class="-my-1" @click.stop="controller.dismiss()">
                <Icon name="cape:solid:x-mark" />
            </IconButton>
        </p>
    </div>
</template>
