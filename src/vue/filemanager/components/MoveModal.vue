<script setup>
import { computed } from 'vue';
import { useTranslator } from '../../context/translator.js';
import { useHttpClient } from '../../context/http.js';
import Combobox from '../../selects/Combobox.vue';
import Button from '../../actions/Button.vue';
import FormModal from '../../overlays/FormModal.vue';
import { createMoveTargets } from '../../../core/filemanager/moveTargets.js';
import { useController } from '../../composables/useController.js';
import FormField from './FormField.vue';

const props = defineProps({
    /** Shows the dialog. */
    open: { type: Boolean, default: false },
    /** The folders and files to move; they name the dialog, and the folders among them are left out of the destinations. */
    items: { type: Array, default: () => [] },
    /** The address the folder tree is loaded from each time the dialog opens, the `folders` endpoint. */
    foldersUrl: { type: String, required: true },
    /** The key of the volume the items lie in. Only its folders are offered, and its top is chosen first. */
    currentVolume: { type: String, required: true },
    /** A message shown below the destination, such as a refusal from the server. */
    error: { type: String, default: '' },
    /** Shows the dialog as working while the move runs. */
    busy: { type: Boolean, default: false },
});

const emit = defineEmits(['close', 'submit']);
const { t } = useTranslator();

const { controller, view } = useController(createMoveTargets, { read: () => props, emit, http: useHttpClient() });

const target = computed({ get: () => view.value.target, set: controller.setTarget });
</script>

<template>
    <FormModal
        :open="open"
        :title="items.length === 1 ? t('Move :name', { name: items[0].name }) : t('Move :count items', { count: items.length })"
        :busy="busy"
        :cancel-label="t('Cancel')"
        :submit-label="t('Move')"
        @cancel="emit('close')"
        @submit="controller.submit"
    >
        <FormField :label="t('Destination')" :error="error">
            <div v-if="view.failed" class="cape-file-manager__move-failed flex h-9 items-center gap-3 text-sm">
                <span class="text-cape-danger-600 dark:text-cape-danger-400">{{ t('Could not load') }}</span>
                <Button variant="outlined" size="xs" @click="controller.load()">{{ t('Retry') }}</Button>
            </div>
            <Combobox
                v-else
                v-model="target"
                :options="view.options"
                :search-placeholder="t('Search folders…')"
                :empty-label="t('No folder found')"
                :clear-option="false"
                :clearable="false"
            />
        </FormField>
    </FormModal>
</template>
