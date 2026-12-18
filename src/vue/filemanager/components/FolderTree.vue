<script setup>
import { watch } from 'vue';
import { useTranslator } from '../../context/translator.js';
import Icon from '../../icons/Icon.vue';
import { createFolderTree, targetKey } from '../../../core/filemanager/folderTree.js';
import { useController } from '../../composables/useController.js';
import InlineName from './InlineName.vue';

const props = defineProps({
    /** The volumes with their folders, as in `initial.volumes`: `{ key, name, canWrite, trashCount, folders }`. */
    volumes: { type: Array, required: true },
    /** The key of the volume that is open. */
    currentVolume: { type: String, required: true },
    /** The id of the open folder, which the tree highlights; `null` at the top of the volume. */
    currentId: { type: Number, default: null },
    /** The folders from the top of the volume down to the open one, each `{ id, name }`. The tree unfolds them. */
    path: { type: Array, required: true },
    /** The id of the folder whose name is being edited in the tree; `null` when none is. */
    renamingId: { type: Number, default: null },
    /** A message shown below the name that is being edited. */
    renameError: { type: String, default: '' },
    /** The name a refused rename was tried with; the field reopens with it. */
    renameDraft: { type: String, default: '' },
    /** The key of the volume whose trash is shown; its trash line is highlighted instead of a folder. `null` outside the trash. */
    trashVolume: { type: String, default: null },
    /** `md` for the column beside the list, `lg` for a finger: taller lines, read-only volumes marked and the trash counted. */
    size: { type: String, default: 'md' },
});

const emit = defineEmits(['open', 'open-tab', 'drop', 'contextmenu', 'rename-save', 'rename-cancel', 'open-trash', 'drop-trash']);
const { t } = useTranslator();

const { controller, view } = useController(createFolderTree, { read: () => props, emit });

watch(() => controller.observed(), () => controller.sync(), { immediate: true });

const glyph = () => (props.size === 'lg' ? 'h-5 w-5' : 'h-4 w-4');
const lineHeight = () => (props.size === 'lg' ? 'min-h-11 text-[15px]' : 'min-h-7 text-sm');

const rowClass = (volume, id) => [
    lineHeight(),
    'flex w-full cursor-default select-none items-center gap-1.5 rounded-cape-control pr-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cape-primary-500',
    view.value.hovered === targetKey(volume, id) ? 'bg-cape-primary-50 ring-2 ring-inset ring-cape-primary-500 dark:bg-cape-primary-500/10' : '',
    props.trashVolume === null && props.currentVolume === volume && props.currentId === id ? 'bg-cape-neutral-200/70 font-medium text-cape-neutral-900 dark:bg-white/10 dark:text-white' : 'text-cape-neutral-700 hover:bg-cape-neutral-100 dark:text-cape-neutral-300 dark:hover:bg-white/5',
];
</script>

<template>
    <nav class="divide-y divide-cape-neutral-200 p-2 dark:divide-white/10" :aria-label="t('Folders')">
        <div v-for="volume in volumes" :key="volume.key" class="space-y-0.5 py-2 first:pt-0 last:pb-0">
            <button
                type="button"
                :class="rowClass(volume.key, null)"
                class="pl-2"
                @click="emit('open', null, volume.key)"
                @contextmenu.prevent.stop
                @dragover="controller.over($event, volume.key, null)"
                @dragleave="controller.leave"
                @drop.stop.prevent="controller.drop($event, volume.key, null)"
            >
                <Icon name="cape:outline:server-stack" class="shrink-0 text-cape-neutral-400" :class="glyph()" />
                <span class="min-w-0 flex-1 break-words">{{ volume.name }}</span>
                <span v-if="size === 'lg' && !volume.canWrite" class="shrink-0 text-xs font-normal text-cape-neutral-500 dark:text-cape-neutral-400">{{ t('Read-only') }}</span>
            </button>
            <div
                v-for="folder in view.visibleFolders(volume)"
                :key="folder.id"
                role="button"
                tabindex="0"
                :class="rowClass(volume.key, folder.id)"
                :style="{ paddingLeft: `${22 + folder.depth * 14}px` }"
                @click="emit('open', folder.id, volume.key)"
                @keydown.enter.self.prevent="emit('open', folder.id, volume.key)"
                @keydown.space.self.prevent="emit('open', folder.id, volume.key)"
                @mousedown.middle.prevent="emit('open-tab', folder.id, volume.key)"
                @contextmenu.prevent.stop="emit('contextmenu', $event, folder)"
                @dragover="controller.over($event, volume.key, folder.id)"
                @dragleave="controller.leave"
                @drop.stop.prevent="controller.drop($event, volume.key, folder.id)"
            >
                <button
                    v-if="view.parentsWithChildren.has(folder.id)"
                    type="button"
                    class="touch-target -ml-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-cape-control text-cape-neutral-400 hover:text-cape-neutral-700 dark:hover:text-cape-neutral-200"
                    :aria-label="view.expanded.has(folder.id) ? t('Collapse') : t('Expand')"
                    @click.stop="controller.toggle(folder)"
                >
                    <Icon :name="view.expanded.has(folder.id) ? 'cape:outline:chevron-down' : 'cape:outline:chevron-right'" class="h-3.5 w-3.5" />
                </button>
                <span v-else class="-ml-1 w-5 shrink-0"></span>
                <Icon name="cape:outline:folder" class="shrink-0 text-cape-primary-500" :class="glyph()" />
                <InlineName v-if="renamingId === folder.id" :value="folder.name" :draft="renameDraft" :error="renameError" @save="emit('rename-save', folder, $event)" @cancel="emit('rename-cancel')" />
                <span v-else class="min-w-0 break-words py-1">{{ folder.name }}</span>
            </div>
            <button
                v-if="volume.canWrite && volume.trashCount > 0"
                type="button"
                class="!mt-2 flex w-full cursor-default select-none items-center gap-1.5 rounded-cape-control pr-2 text-left"
                :style="{ paddingLeft: '22px' }"
                :class="[
                    lineHeight(),
                    view.hovered === `${volume.key}:trash` ? 'bg-cape-primary-50 ring-2 ring-inset ring-cape-primary-500 dark:bg-cape-primary-500/10' : '',
                    trashVolume === volume.key ? 'bg-cape-neutral-200/70 font-medium text-cape-neutral-900 dark:bg-white/10 dark:text-white' : 'text-cape-neutral-700 hover:bg-cape-neutral-100 dark:text-cape-neutral-300 dark:hover:bg-white/5',
                ]"
                @click="emit('open-trash', volume.key)"
                @contextmenu.prevent.stop
                @dragover="controller.overTrash($event, volume.key)"
                @dragleave="controller.leave"
                @drop.stop.prevent="controller.dropOnTrash($event, volume.key)"
            >
                <Icon name="cape:outline:trash" class="shrink-0 text-cape-neutral-400" :class="glyph()" />
                <span class="min-w-0 flex-1 break-words py-1">{{ t('Trash') }}</span>
                <span v-if="size === 'lg'" class="shrink-0 text-xs font-normal tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ volume.trashCount }}</span>
            </button>
        </div>
    </nav>
</template>
