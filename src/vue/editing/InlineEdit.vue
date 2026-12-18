<script setup>
import Icon from '../icons/Icon.vue';
import { computed, ref } from 'vue';
import { useTranslator } from '../context/translator.js';
import { modifierKey } from '../../core/behaviour/platform.js';
import { createInlineEdit } from '../../core/editing/inlineEdit.js';
import { useController } from '../composables/useController.js';

const props = defineProps({
    /** The current value; an object with one entry per part when `parts` has several. */
    value: { type: [Number, String, Object], default: null },
    /** Several inputs for one value: `{ key, label?, placeholder?, width? }` rows, `width` being a width class. `save` then carries an object keyed by `key`. Unset, there is one input and `save` carries its value. */
    parts: { type: Array, default: () => [{ key: '' }] },
    /** Allowed: text | textarea | integer | decimal. Numbers refuse anything that is not 0 or more; `textarea` saves with the modifier key and Enter. */
    type: { type: String, default: 'text' },
    /** A sign between the parts, shown in the value and between the inputs, such as "×". */
    separator: { type: String, default: '' },
    /** A short unit before the value: "€", "#". */
    prefix: { type: String, default: '' },
    /** A short unit after the value: "kg", "cm". */
    suffix: { type: String, default: '' },
    /** Shown while there is no value; a dash when unset. */
    emptyLabel: { type: String, default: '' },
    /** The accessible name of the pencil button and of the input; "Edit" when unset. */
    label: { type: String, default: '' },
    /** `sm` is body text; `lg` sets the value as a large figure. */
    size: { type: String, default: 'sm' },
    /** After a save, shows the value from before beside the new one; the `previous` slot words it. */
    showPrevious: { type: Boolean, default: false },
    /** Locks the input and shows a spinner while the value is being written. When it ends without an `error`, the editor closes. */
    saving: { type: Boolean, default: false },
    /** A message shown beside the field when the write failed; the editor stays open. */
    error: { type: String, default: '' },
    /** Opens the editor at once instead of waiting for a click on the pencil. */
    autoStart: { type: Boolean, default: false },
});

const emit = defineEmits([
    /** A changed value was confirmed with Enter or the tick; report back through `saving` and `error`. Carries the parsed value (`null` once emptied), with `parts` an object keyed by `key`. */
    'save',
    /** The editor closed without saving: Esc, the cross, or a confirm with the value unchanged. */
    'cancel',
]);

const { t } = useTranslator();

const box = ref(null);
const pencil = ref(null);

const { controller, view } = useController(createInlineEdit, { read: () => props, emit, elements: { box: () => box.value, pencil: () => pencil.value } });

const defaultWidth = computed(() => {
    if (props.parts.length > 1) {
        return view.value.numeric ? 'w-20' : 'w-32';
    }

    return view.value.numeric ? 'w-32' : 'w-56';
});
</script>

<template>
    <div
        class="cape-inline-edit group flex flex-wrap items-center gap-x-2 gap-y-1"
        :class="view.multiline && view.editing ? 'w-full' : ''"
        :data-state="view.state"
        :data-size="size"
        :data-error="error ? true : undefined"
    >
        <template v-if="!view.editing">
            <!-- How the value shows while not editing, in place of the plain text with `prefix` and `suffix`. -->
            <slot name="display" :value="value" :filled="view.filled">
                <span
                    class="cape-inline-edit__display tabular-nums"
                    :class="[
                        size === 'lg' ? 'font-accent text-xl font-semibold tracking-tight' : 'text-sm',
                        view.filled ? 'text-cape-neutral-900 dark:text-cape-neutral-100' : 'text-cape-neutral-500 dark:text-cape-neutral-400',
                        view.multiline ? 'whitespace-pre-line' : '',
                    ]"
                >{{ view.filled ? view.display : (emptyLabel || '—') }}</span>
            </slot>

            <button
                ref="pencil"
                type="button"
                @click.stop="controller.start()"
                :aria-label="label || t('Edit')"
                class="cape-inline-edit__pencil touch-target flex shrink-0 items-center justify-center rounded-cape-control text-cape-neutral-300 transition-colors hover:bg-cape-neutral-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cape-primary-500 group-hover:text-cape-neutral-500 dark:text-cape-neutral-700 dark:hover:bg-white/10 dark:group-hover:text-cape-neutral-400"
                :class="size === 'lg' ? 'h-6 w-6' : 'h-5 w-5'"
            >
                <Icon name="cape:solid:pencil" :class="size === 'lg' ? 'h-3.5 w-3.5' : 'h-3 w-3'" />
            </button>

            <!-- The wording of the value from before a save, shown beside the new one with `showPrevious`; `value` is that old value. -->
            <slot v-if="showPrevious && view.previous !== undefined && !saving" name="previous" :value="view.previous">
                <span class="text-xs tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ t('was') }} {{ view.previous ?? '—' }}</span>
            </slot>
        </template>

        <template v-else>
            <div class="flex items-center gap-1" :class="view.multiline ? 'w-full flex-col items-stretch gap-2' : ''">
                <div ref="box" class="flex items-center gap-1" :class="view.multiline ? 'w-full' : ''">
                    <template v-for="(part, index) in parts" :key="part.key || index">
                        <span v-if="index > 0 && separator" class="text-xs text-cape-neutral-500 dark:text-cape-neutral-400">{{ separator }}</span>

                        <textarea
                            v-if="view.multiline"
                            :value="view.draft[part.key]"
                            @input="$event.isComposing || controller.setDraft(part.key, $event.target.value)"
                            @compositionend="controller.setDraft(part.key, $event.target.value)"
                            rows="4"
                            @click.stop
                            @keydown.esc.prevent="controller.cancel()"
                            @keydown.enter.ctrl.prevent="controller.commit()"
                            @keydown.enter.meta.prevent="controller.commit()"
                            :disabled="saving"
                            :placeholder="part.placeholder || ''"
                            class="cape-inline-edit__input slim-scrollbar w-full rounded-cape-control border border-cape-neutral-200 bg-white px-2 py-1.5 text-sm text-cape-neutral-900 focus:border-cape-primary-500 focus:outline-none focus:ring-1 focus:ring-cape-primary-500 disabled:opacity-60 dark:border-white/10 dark:bg-cape-neutral-900 dark:text-white"
                        ></textarea>

                        <div v-else class="relative">
                            <span v-if="index === 0 && prefix" class="pointer-events-none absolute inset-y-0 left-2 flex items-center text-xs text-cape-neutral-500 dark:text-cape-neutral-400">{{ prefix }}</span>
                            <input
                                :value="view.draft[part.key]"
                                type="text"
                                :inputmode="view.numeric ? 'decimal' : 'text'"
                                @click.stop
                                @keydown.enter.prevent="controller.commit()"
                                @keydown.esc.prevent="controller.cancel()"
                                :disabled="saving"
                                :placeholder="part.placeholder || ''"
                                :aria-label="part.label || label"
                                :aria-invalid="view.refused || undefined"
                                @input="$event.isComposing || (controller.setDraft(part.key, $event.target.value), controller.clearRefusal())"
                                @compositionend="controller.setDraft(part.key, $event.target.value); controller.clearRefusal()"
                                class="cape-inline-edit__input rounded-cape-control border border-cape-neutral-200 bg-white px-2 text-cape-neutral-900 tabular-nums focus:border-cape-primary-500 focus:outline-none focus:ring-1 focus:ring-cape-primary-500 disabled:opacity-60 dark:border-white/10 dark:bg-cape-neutral-900 dark:text-white"
                                :class="[
                                    size === 'lg' ? 'h-cape-control-sm font-accent text-base' : 'h-cape-control-xs text-sm',
                                    index === 0 && prefix ? 'pl-6' : '',
                                    part.width || defaultWidth,
                                    view.refused ? 'border-cape-danger-400! focus:border-cape-danger-500! focus:ring-cape-danger-500! dark:border-cape-danger-500/60!' : '',
                                ]"
                            />
                        </div>
                    </template>

                    <span v-if="suffix && !view.multiline" class="text-xs text-cape-neutral-500 dark:text-cape-neutral-400">{{ suffix }}</span>
                </div>

                <div class="flex items-center gap-1" :class="view.multiline ? 'justify-end' : ''">
                    <button
                        type="button"
                        @click.stop="controller.commit()"
                        :disabled="saving"
                        :aria-label="t('Save')"
                        class="cape-inline-edit__save flex items-center justify-center rounded-cape-control bg-cape-primary-600 text-white transition-colors hover:bg-cape-primary-500 disabled:opacity-60"
                        :class="size === 'lg' ? 'h-cape-control-sm w-cape-control-sm' : 'h-cape-control-xs w-cape-control-xs'"
                    >
                        <Icon name="cape:solid:check-mark" v-if="!saving" class="h-4 w-4" />
                        <Icon name="cape:outline:spinner" v-else class="h-4 w-4 animate-spin" />
                    </button>
                    <button
                        type="button"
                        @click.stop="controller.cancel()"
                        :aria-label="t('Cancel')"
                        class="cape-inline-edit__cancel flex items-center justify-center rounded-cape-control text-cape-neutral-400 transition-colors hover:bg-cape-neutral-100 hover:text-cape-neutral-600 dark:hover:bg-white/10 dark:hover:text-cape-neutral-200"
                        :class="size === 'lg' ? 'h-cape-control-sm w-cape-control-sm' : 'h-cape-control-xs w-cape-control-xs'"
                    >
                        <Icon name="cape:solid:x-mark" class="h-4 w-4" />
                    </button>
                </div>
            </div>

            <span v-if="view.refused" class="cape-inline-edit__refusal basis-full whitespace-nowrap text-xs text-cape-danger-600 dark:text-cape-danger-400">{{ t('Enter a number of 0 or more') }}</span>
            <span v-else class="cape-inline-edit__hint basis-full whitespace-nowrap text-xs text-cape-neutral-500 dark:text-cape-neutral-400">{{ view.multiline ? t(':key+Enter to save · Esc to cancel', { key: modifierKey }) : t('Enter to save · Esc to cancel') }}</span>
        </template>

        <span v-if="error" class="cape-inline-edit__error text-xs font-medium text-cape-danger-600 dark:text-cape-danger-400">{{ error }}</span>
    </div>
</template>
