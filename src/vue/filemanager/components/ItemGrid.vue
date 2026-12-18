<script setup>
import { computed } from 'vue';
import { useTranslator } from '../../context/translator.js';
import Icon from '../../icons/Icon.vue';
import { itemCount } from '../support/counts.js';
import { createFolderDrop } from '../../../core/filemanager/dropTargets.js';
import { useController } from '../../composables/useController.js';
import { fileIcon, itemKey } from '../../../core/filemanager/items.js';
import InlineName from './InlineName.vue';
import SearchSnippet from './SearchSnippet.vue';

const props = defineProps({
    /** What the grid shows, in order. Each row: `{ item, group, groupStart }`, where `item` is a folder or a file of the contract. */
    rows: { type: Array, required: true },
    /** The words searched for. While set, results are grouped under headings and the term is marked in text snippets. */
    searchTerm: { type: String, default: '' },
    /** The keys of the selected items, such as `file-31` or `folder-7`. */
    selected: { type: Set, required: true },
    /** The key of the item whose name is being edited; `null` when none is. */
    renamingKey: { type: String, default: null },
    /** A message shown below the name that is being edited. */
    renameError: { type: String, default: '' },
    /** The name a refused rename was tried with; the field reopens with it. */
    renameDraft: { type: String, default: '' },
    /** The smallest width of a tile in pixels; the grid fits as many per row as there is room for. */
    tileSize: { type: Number, required: true },
    /** Whether tiles can be dragged onto folders, tabs and the trash. */
    draggable: { type: Boolean, default: true },
});

const emit = defineEmits(['select', 'open', 'open-tab', 'contextmenu', 'dragstart', 'drop', 'rename-save', 'rename-cancel']);
const { t } = useTranslator();

const { controller, view } = useController(createFolderDrop, { emit });

const gridStyle = computed(() => ({ gridTemplateColumns: `repeat(auto-fill, minmax(${props.tileSize}px, 1fr))` }));
const glyphStyle = computed(() => ({ width: `${Math.round(props.tileSize * 0.42)}px`, height: `${Math.round(props.tileSize * 0.42)}px` }));
</script>

<template>
    <div class="grid select-none gap-2 p-3" :style="gridStyle">
        <template v-for="{ item, group, groupStart } in rows" :key="itemKey(item)">
            <div v-if="searchTerm && groupStart" class="col-span-full border-b border-cape-neutral-200 pb-1 pt-2 text-xs font-semibold text-cape-neutral-600 dark:border-white/10 dark:text-cape-neutral-300">
                {{ group === 'content' ? t('Found inside files') : t('Name matches') }}
                <span class="font-normal tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">· {{ rows.filter((row) => row.group === group).length }}</span>
            </div>
            <div
                :data-item-key="itemKey(item)"
                :draggable="draggable ? 'true' : 'false'"
                class="flex cursor-default flex-col items-center gap-1.5 rounded-cape-menu p-2"
                :class="item.type === 'folder' && view.hoveredFolder === item.id ? 'bg-cape-primary-50 ring-2 ring-cape-primary-500 dark:bg-cape-primary-500/10' : ''"
                @click.stop="emit('select', $event, item)"
                @dblclick.stop="emit('open', item)"
                @mousedown.middle.prevent="item.type === 'folder' && emit('open-tab', item)"
                @contextmenu.prevent.stop="emit('contextmenu', $event, item)"
                @dragstart="emit('dragstart', $event, item)"
                @dragover="controller.over($event, item)"
                @dragleave="controller.leave"
                @drop="controller.drop($event, item)"
            >
                <div
                    class="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-cape-control"
                    :class="[
                        selected.has(itemKey(item)) ? 'bg-cape-neutral-200/80 ring-2 ring-cape-primary-500 dark:bg-white/10' : '',
                        item.thumbnailUrl ? 'bg-cape-neutral-50 ring-1 ring-cape-neutral-200 dark:bg-white/5 dark:ring-white/10' : '',
                    ]"
                >
                    <img v-if="item.thumbnailUrl" :src="item.thumbnailUrl" :alt="item.name" loading="lazy" draggable="false" class="h-full w-full object-contain" />
                    <div v-else class="flex flex-col items-center gap-1">
                        <Icon :name="fileIcon(item)" :class="item.type === 'folder' ? 'text-cape-primary-500' : 'text-cape-neutral-400'" :style="glyphStyle" />
                        <span v-if="item.type === 'file' && item.extension" class="text-[10px] font-semibold uppercase tracking-wide text-cape-neutral-500 dark:text-cape-neutral-400">{{ item.extension }}</span>
                    </div>
                </div>
                <InlineName v-if="renamingKey === itemKey(item)" :value="item.name" :select-base-name="item.type === 'file'" :draft="renameDraft" :error="renameError" @save="emit('rename-save', item, $event)" @cancel="emit('rename-cancel')" />
                <span
                    v-else
                    class="max-w-full break-all rounded-cape-control px-1.5 text-center text-sm"
                    :class="[selected.has(itemKey(item)) ? 'bg-cape-primary-600 text-white dark:bg-cape-primary-500' : 'text-cape-neutral-900 dark:text-white', searchTerm ? 'font-medium' : '']"
                >{{ item.name }}</span>
                <SearchSnippet v-if="item.snippet" class="line-clamp-2 text-center" :text="item.snippet" :term="searchTerm" />
                <span v-if="item.type === 'folder'" class="text-xs tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ itemCount(t, item.itemCount) }}</span>
                <span v-else-if="item.commentCount" class="inline-flex items-center gap-0.5 text-xs tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400"><Icon name="cape:outline:chat-bubble-left" class="h-3.5 w-3.5" />{{ item.commentCount }}</span>
            </div>
        </template>
    </div>
</template>
