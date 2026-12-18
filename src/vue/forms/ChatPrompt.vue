<script setup>
import { ref } from 'vue';
import { createChatPrompt } from '../../core/forms/chatPrompt.js';
import { useController } from '../composables/useController.js';
import { useTheme } from '../context/theme.js';

/**
 * The message field of a chat: a text area that grows with its text, Enter to send (or ⌘/Ctrl+Enter), the actions
 * beside it. A word still being composed with an input method never sends.
 */
const props = defineProps({
    /** The text in the field. */
    modelValue: { type: String, default: '' },
    /** Grey text shown while the field is empty. */
    placeholder: { type: String, default: '' },
    /** Locks the field and greys it out. */
    disabled: { type: Boolean, default: false },
    /** Puts the cursor into the field as soon as it appears. */
    autofocus: { type: Boolean, default: false },
    /** Rows the field grows to before it scrolls; `0` grows without limit. */
    maxRows: { type: Number, default: 10 },
    /** Off, Enter adds a line and ⌘/Ctrl+Enter sends. */
    submitOnEnter: { type: Boolean, default: true },
    /** Extra classes for the text area, such as a taller enlarged state. */
    fieldClass: { type: [String, Array, Object], default: '' },
});

const emit = defineEmits([
    /** The typed text. */
    'update:modelValue',
    /** The message is sent, by Enter (⌘/Ctrl+Enter with `submitOnEnter` off) or a submit button inside; never while the text is blank. Carries nothing: read the text from the value. */
    'submit',
]);

const theme = useTheme('chatPrompt');
const field = ref(null);

const { controller } = useController(createChatPrompt, { read: () => props, emit, elements: { field: () => field.value } });

defineExpose({ field });
</script>

<template>
    <form method="post" class="cape-chat-prompt relative flex w-full flex-col items-stretch gap-2" :class="theme.surface" @submit.prevent="controller.submit">
        <div v-if="$slots.header" class="cape-chat-prompt__header flex items-center gap-1.5">
            <!-- A row above the text, such as what the message is about. -->
            <slot name="header" />
        </div>
        <div class="cape-chat-prompt__body relative flex items-end gap-1.5">
            <span v-if="$slots.leading" class="cape-chat-prompt__leading flex items-start">
                <!-- A mark in front of the text. -->
                <slot name="leading" />
            </span>
            <textarea
                ref="field"
                :value="modelValue"
                rows="1"
                :placeholder="placeholder"
                :disabled="disabled"
                class="cape-chat-prompt__field w-full resize-none appearance-none border-0 bg-transparent px-0 py-2 text-base/5 focus:outline-none disabled:cursor-not-allowed disabled:opacity-75"
                :class="[theme.field, fieldClass]"
                @input="controller.input"
                @keydown="controller.keydown"
                @compositionend="controller.compositionEnd"
            ></textarea>
            <!-- Actions at the end of the text, such as the send button. -->
            <slot />
        </div>
        <div v-if="$slots.footer" class="cape-chat-prompt__footer flex items-center justify-between gap-1.5">
            <!-- A row below the text, for actions. -->
            <slot name="footer" />
        </div>
    </form>
</template>
