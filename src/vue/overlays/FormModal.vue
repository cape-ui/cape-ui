<script setup>
import { computed } from 'vue';
import Button from '../actions/Button.vue';
import Modal from './Modal.vue';
import { useTranslator } from '../context/translator.js';

const { t } = useTranslator();

const props = defineProps({
    /** Shows the modal while `true`. The modal never closes itself; set this to `false` on `cancel` or after a successful `submit`. */
    open: { type: Boolean, default: false },
    /** The heading in the bar at the top. The `title` slot wins when both are set. */
    title: { type: String, default: '' },
    /** The width of the panel. Allowed: sm | md | lg | xl | full */
    size: { type: String, default: 'md' },
    /** `sharp`, `compact`, `rounded` or `pill`. The panel leaves the page, so it cannot take the shape of the region it is opened from. */
    shape: { type: String, default: null },
    /** A click beside the panel asks to cancel. Off by default, so a stray click does not throw away what was typed. */
    closeOnBackdrop: { type: Boolean, default: false },
    /** The Escape key asks to cancel. */
    closeOnEscape: { type: Boolean, default: true },
    /** The text of the cancel button, also the accessible name of the close button in the header; "Cancel" when unset. */
    cancelLabel: { type: String, default: '' },
    /** The text of the submit button; "Save" when unset. */
    submitLabel: { type: String, default: '' },
    /** The Button variant of the submit button, such as `cta` or `danger`. */
    submitVariant: { type: String, default: 'cta' },
    /** Locks the submit button, for a form that is not yet complete. */
    submitDisabled: { type: Boolean, default: false },
    /** Shows a spinner in the submit button and locks both buttons while the form is being saved. */
    busy: { type: Boolean, default: false },
});

const emit = defineEmits([
    /** Asked to close without saving: the cancel button, the cross, Escape, or a click beside the panel with `close-on-backdrop`. */
    'cancel',
    /** The form was submitted, by the submit button or Enter in a field. */
    'submit',
]);

const submitEnabled = computed(() => !props.busy && !props.submitDisabled);
</script>

<template>
    <Modal
        :open="open"
        :title="title"
        :size="size"
        :shape="shape"
        :close-on-backdrop="closeOnBackdrop"
        :close-on-escape="closeOnEscape"
        :close-label="cancelLabel || t('Cancel')"
        @close="emit('cancel')"
    >
        <template v-if="$slots.title" #title>
            <!-- The heading in the bar at the top; wins over `title`. -->
            <slot name="title" />
        </template>

        <form class="cape-form-modal flex flex-col gap-4" :data-state="busy ? 'busy' : undefined" @submit.prevent="emit('submit')">
            <!-- The fields of the form. -->
            <slot />

            <div class="cape-form-modal__footer flex items-center justify-end gap-2 border-t border-cape-neutral-200 pt-4 dark:border-white/10">
                <!-- Buttons of your own in place of Cancel and Save; a button with `type="submit"` still submits the form. -->
                <slot name="footer">
                    <Button
                        type="button"
                        variant="secondary"
                        :disabled="busy"
                        @click="emit('cancel')"
                    >{{ cancelLabel || t('Cancel') }}</Button>

                    <Button
                        type="submit"
                        :variant="submitVariant"
                        :disabled="!submitEnabled"
                        :loading="busy"
                    >{{ submitLabel || t('Save') }}</Button>
                </slot>
            </div>
        </form>
    </Modal>
</template>
