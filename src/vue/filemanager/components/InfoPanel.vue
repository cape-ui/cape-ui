<script setup>
import { computed, watch } from 'vue';
import { useTranslator } from '../../context/translator.js';
import { useHttpClient } from '../../context/http.js';
import Button from '../../actions/Button.vue';
import FieldCaption from '../../forms/FieldCaption.vue';
import Icon from '../../icons/Icon.vue';
import IconButton from '../../actions/IconButton.vue';
import PersonChip from '../../display/PersonChip.vue';
import Skeleton from '../../display/Skeleton.vue';
import TextArea from '../../forms/TextArea.vue';
import { useToast } from '../../overlays/toasts.js';
import { createFileDetails, selectedFile } from '../../../core/filemanager/fileDetails.js';
import { formatDayAndTime, formatFileSize, formatRelative } from '../../../core/format/localised.js';
import { itemCount } from '../support/counts.js';
import { fileIcon } from '../../../core/filemanager/items.js';
import { MOD } from '../../../core/filemanager/shortcuts.js';
import { useController } from '../../composables/useController.js';

const props = defineProps({
    /** The selected folders and files. One file shows its details, notes and comments; several show their count and total size; none shows the open folder. */
    items: { type: Array, required: true },
    /** The name of the open folder, shown while nothing is selected. */
    folderName: { type: String, required: true },
    /** How many items the open folder holds, shown while nothing is selected. */
    folderItemCount: { type: Number, required: true },
    /** The place of the selection in words, such as "Shared › Contracts". */
    location: { type: String, required: true },
    /** Raise this number to make the panel load the details of the selected file again, for example after a rename. */
    version: { type: Number, default: 0 },
    /** The addresses of the server; the panel uses `filesShow`, `filesUpdate`, `commentsStore` and `commentsDestroy`. */
    endpoints: { type: Object, required: true },
    /** Whether notes and comments may be changed. With `false` they are only shown. */
    canWrite: { type: Boolean, default: true },
});

const emit = defineEmits(['changed', 'quick-look']);
const { t } = useTranslator();
const toast = useToast();

const FAILURES = {
    fileNotLoaded: () => t('Could not load the file'),
    notesNotSaved: () => t('Could not save the notes'),
    commentNotAdded: () => t('Could not add the comment'),
    commentNotDeleted: () => t('Could not delete the comment'),
};

const { controller, view } = useController(createFileDetails, {
    read: () => props,
    emit: (name, payload) => (name === 'toast' ? toast[payload.level](payload.detail ?? FAILURES[payload.code]()) : emit(name, payload)),
    http: useHttpClient(),
});

const file = computed(() => selectedFile(props.items));
const notes = computed({ get: () => view.value.notes, set: controller.setNotes });
const comment = computed({ get: () => view.value.comment, set: controller.setComment });

watch(() => controller.observed(), () => controller.sync(), { immediate: true });
</script>

<template>
    <div class="space-y-4 p-4 text-sm">
        <template v-if="!items.length">
            <div class="flex flex-col items-center gap-2 pt-4 text-center">
                <Icon name="cape:outline:folder" class="h-16 w-16 text-cape-primary-500" />
                <p class="break-all font-semibold text-cape-neutral-900 dark:text-white">{{ folderName }}</p>
                <p class="tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ itemCount(t, folderItemCount) }}</p>
            </div>
        </template>

        <template v-else-if="items.length > 1">
            <div class="flex flex-col items-center gap-2 pt-4 text-center">
                <Icon name="cape:outline:document" class="h-16 w-16 text-cape-neutral-400" />
                <p class="font-semibold text-cape-neutral-900 dark:text-white">{{ t(':count items selected', { count: items.length }) }}</p>
                <p v-if="view.totalSize" class="tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ formatFileSize(view.totalSize) }}</p>
            </div>
        </template>

        <template v-else>
            <button
                type="button"
                class="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-cape-menu"
                :class="view.single.thumbnailUrl ? 'bg-cape-neutral-50 ring-1 ring-cape-neutral-200 dark:bg-white/5 dark:ring-white/10' : ''"
                :aria-label="t('Preview')"
                @click="view.single.type === 'file' && emit('quick-look')"
            >
                <img v-if="view.single.thumbnailUrl" :src="view.single.thumbnailUrl" :alt="view.single.name" class="h-full w-full object-contain" />
                <Icon v-else :name="fileIcon(view.single)" class="h-20 w-20" :class="view.single.type === 'folder' ? 'text-cape-primary-500' : 'text-cape-neutral-400'" />
            </button>

            <div class="space-y-0.5">
                <p class="break-all font-semibold text-cape-neutral-900 dark:text-white">{{ view.single.name }}</p>
                <p class="text-cape-neutral-500 dark:text-cape-neutral-400">
                    {{ view.single.type === 'folder' ? t('Folder') : view.single.extension ? t(':kind file', { kind: view.single.extension }) : t('File') }}
                    <span v-if="view.single.width && view.single.height" class="tabular-nums"> · {{ view.single.width }} × {{ view.single.height }}</span>
                    · <span class="tabular-nums">{{ view.single.type === 'folder' ? itemCount(t, view.single.itemCount) : formatFileSize(view.single.size) }}</span>
                </p>
            </div>

            <div v-if="file" class="flex items-center gap-1">
                <Button variant="secondary" size="sm" :href="file.downloadUrl">
                    <template #icon><Icon name="cape:outline:arrow-down-tray" class="h-4 w-4" /></template>
                    {{ t('Download') }}
                </Button>
                <IconButton :label="t('Preview')" size="sm" @click="emit('quick-look')"><Icon name="cape:outline:eye" /></IconButton>
                <IconButton :label="t('Open in new tab')" size="sm" :href="file.url" target="_blank"><Icon name="cape:outline:arrow-top-right-on-square" /></IconButton>
            </div>

            <div class="space-y-1.5 border-t border-cape-neutral-200 pt-3 dark:border-white/10">
                <FieldCaption class="block">{{ t('Information') }}</FieldCaption>
                <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                    <template v-if="file">
                        <dt class="text-cape-neutral-500 dark:text-cape-neutral-400">{{ t('Uploaded') }}</dt>
                        <dd class="text-cape-neutral-900 dark:text-white">{{ formatDayAndTime(file.createdAt) }}</dd>
                        <template v-if="view.detail?.uploadedBy">
                            <dt class="text-cape-neutral-500 dark:text-cape-neutral-400">{{ t('By') }}</dt>
                            <dd><PersonChip :name="view.detail.uploadedBy" :image="view.single.ownerAvatar" /></dd>
                        </template>
                    </template>
                    <template v-if="file?.takenAt">
                        <dt class="text-cape-neutral-500 dark:text-cape-neutral-400">{{ t('Taken') }}</dt>
                        <dd class="tabular-nums text-cape-neutral-900 dark:text-white">{{ formatDayAndTime(file.takenAt) }}</dd>
                    </template>
                    <template v-if="file?.camera">
                        <dt class="text-cape-neutral-500 dark:text-cape-neutral-400">{{ t('Camera') }}</dt>
                        <dd class="text-cape-neutral-900 dark:text-white">{{ file.camera }}</dd>
                    </template>
                    <dt class="text-cape-neutral-500 dark:text-cape-neutral-400">{{ t('Modified') }}</dt>
                    <dd class="text-cape-neutral-900 dark:text-white">{{ formatDayAndTime(view.single.updatedAt) }}</dd>
                    <dt class="text-cape-neutral-500 dark:text-cape-neutral-400">{{ t('Where') }}</dt>
                    <dd class="break-all text-cape-neutral-900 dark:text-white">{{ location }}</dd>
                </dl>
            </div>

            <template v-if="file">
                <div class="space-y-1.5 border-t border-cape-neutral-200 pt-3 dark:border-white/10">
                    <div class="flex items-center justify-between">
                        <FieldCaption>{{ t('Notes') }}</FieldCaption>
                        <span v-if="view.savingNotes" class="text-xs text-cape-neutral-500 dark:text-cape-neutral-400">{{ t('Saving…') }}</span>
                    </div>
                    <Skeleton v-if="!view.detail" variant="block" height="72px" />
                    <TextArea v-else-if="canWrite" v-model="notes" :rows="3" :placeholder="t('Add notes')" @blur="controller.saveNotes" @keydown="controller.notesKey" />
                    <p v-else class="whitespace-pre-line text-cape-neutral-700 dark:text-cape-neutral-300">{{ view.detail.notes || '–' }}</p>
                </div>

                <div class="space-y-3 border-t border-cape-neutral-200 pt-3 dark:border-white/10">
                    <FieldCaption class="block">{{ t('Comments') }}<template v-if="view.detail?.comments.length"> · <span class="tabular-nums">{{ view.detail.comments.length }}</span></template></FieldCaption>
                    <Skeleton v-if="!view.detail" variant="text" :lines="2" />
                    <template v-else>
                        <ul v-if="view.detail.comments.length" class="space-y-3">
                            <li v-for="entry in view.detail.comments" :key="entry.id" class="group space-y-0.5">
                                <div class="flex items-center justify-between gap-2">
                                    <div class="text-xs">
                                        <PersonChip :name="entry.author" :image="entry.authorAvatar" />
                                        <span class="text-cape-neutral-500 dark:text-cape-neutral-400"> · {{ formatRelative(entry.createdAt) }}</span>
                                    </div>
                                    <IconButton v-if="entry.canDelete && canWrite" :label="t('Delete comment')" size="xs" class="opacity-0 transition-opacity duration-[var(--cape-duration-hover)] ease-out focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100" @click="controller.deleteComment(entry)">
                                        <Icon name="cape:outline:x-mark" />
                                    </IconButton>
                                </div>
                                <p class="whitespace-pre-line text-cape-neutral-700 dark:text-cape-neutral-300">{{ entry.body }}</p>
                            </li>
                        </ul>
                        <TextArea v-if="canWrite" v-model="comment" :rows="2" :placeholder="t('Write a comment')" @keydown="controller.commentKey" />
                        <div v-if="canWrite" class="flex items-center justify-between gap-2">
                            <span class="text-xs text-cape-neutral-500 dark:text-cape-neutral-400">{{ MOD }}Enter</span>
                            <Button variant="primary" size="sm" :disabled="!comment.trim()" :loading="view.sendingComment" @click="controller.sendComment">
                                <template #icon><Icon name="cape:outline:paper-airplane" class="h-4 w-4" /></template>
                                {{ t('Comment') }}
                            </Button>
                        </div>
                    </template>
                </div>
            </template>
        </template>
    </div>
</template>
