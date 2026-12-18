<script setup>
import { computed, ref } from 'vue';
import { createInlineName } from '../../../core/filemanager/inlineName.js';
import { useController } from '../../composables/useController.js';

const props = defineProps({
    /** The name the field starts with. Saving an unchanged or empty name counts as cancelling. */
    value: { type: String, required: true },
    /** Selects the name without its extension when the field opens, so typing keeps `.pdf`. Otherwise the whole name is selected. */
    selectBaseName: { type: Boolean, default: false },
    /** The text the field starts with instead of `value`, such as a name that was just refused. */
    draft: { type: String, default: '' },
    /** A message shown below the field, such as a name that is already taken. */
    error: { type: String, default: '' },
});

const emit = defineEmits(['save', 'cancel']);
const input = ref(null);

const { controller, view } = useController(createInlineName, {
    read: () => props,
    emit,
    elements: { input: () => input.value },
});

const draft = computed({ get: () => view.value.draft, set: controller.setDraft });
</script>

<template>
    <span class="inline-flex min-w-0 flex-col">
        <input
            ref="input"
            v-model="draft"
            type="text"
            class="h-7 w-full min-w-40 rounded-cape-control border border-cape-primary-500 bg-white px-1.5 text-sm text-cape-neutral-900 outline-none ring-2 ring-cape-primary-500/30 dark:bg-cape-neutral-900 dark:text-white"
            @click.stop
            @dblclick.stop
            @keydown.stop.enter.prevent="controller.save"
            @keydown.stop.esc.prevent="controller.cancel"
            @keydown.stop
            @blur="controller.save"
        />
        <span v-if="error" class="mt-0.5 self-start rounded-cape-control bg-white px-1.5 py-0.5 text-xs text-cape-danger-600 dark:bg-cape-neutral-900 dark:text-cape-danger-400">{{ error }}</span>
    </span>
</template>
