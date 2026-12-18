<script setup>
import { useTranslator } from '../../context/translator.js';
import Button from '../../actions/Button.vue';
import Icon from '../../icons/Icon.vue';
import Modal from '../../overlays/Modal.vue';
import { fileIcon } from '../../../core/filemanager/items.js';

defineProps({
    /** The file to preview, with `name`, `url`, `downloadUrl`, `isImage` and `isPdf`. `null` keeps the preview closed. */
    file: { type: Object, default: null },
});

const emit = defineEmits(['close']);
const { t } = useTranslator();
</script>

<template>
    <Modal :open="file !== null" :title="file?.name ?? ''" size="xl" :close-label="t('Close')" @close="emit('close')">
        <div v-if="file" class="flex h-full items-center justify-center overflow-auto bg-cape-neutral-50 p-4 dark:bg-white/5">
            <img v-if="file.isImage" :src="file.url" :alt="file.name" class="max-h-full max-w-full object-contain ring-1 ring-cape-neutral-200 dark:ring-white/10" />
            <iframe v-else-if="file.isPdf" :src="file.url" :title="file.name" class="h-full w-full rounded-cape-control bg-white" />
            <div v-else class="flex flex-col items-center gap-3">
                <Icon :name="fileIcon(file)" class="h-20 w-20 text-cape-neutral-400" />
                <p class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ t('No preview for this file type') }}</p>
                <Button variant="secondary" :href="file.downloadUrl">
                    <template #icon><Icon name="cape:outline:arrow-down-tray" class="h-4 w-4" /></template>
                    {{ t('Download') }}
                </Button>
            </div>
        </div>
    </Modal>
</template>
