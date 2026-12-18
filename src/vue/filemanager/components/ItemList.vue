<script setup>
import { useTranslator } from '../../context/translator.js';
import Icon from '../../icons/Icon.vue';
import IconButton from '../../actions/IconButton.vue';
import PersonChip from '../../display/PersonChip.vue';
import { formatDayAndTime, formatFileSize } from '../../../core/format/localised.js';
import { itemCount } from '../support/counts.js';
import { createFolderDrop } from '../../../core/filemanager/dropTargets.js';
import { useController } from '../../composables/useController.js';
import { fileIcon, itemKey } from '../../../core/filemanager/items.js';
import InlineName from './InlineName.vue';
import SearchSnippet from './SearchSnippet.vue';

const INDENT = 18;

defineProps({
    /** What the list shows, in order. Each row: `{ item, depth, parentId, path, group, groupStart }`, where `item` is a folder or a file of the contract and `depth` its indent below an unfolded folder. */
    rows: { type: Array, required: true },
    /** Shows above each name the path of folders it lies in, for search results. */
    showLocation: { type: Boolean, default: false },
    /** The words searched for, marked in names and text snippets. */
    searchTerm: { type: String, default: '' },
    /** The keys of the selected items, such as `file-31` or `folder-7`. */
    selected: { type: Set, required: true },
    /** The ids of the folders that are unfolded in the list. */
    expanded: { type: Set, required: true },
    /** The key of the item whose name is being edited; `null` when none is. */
    renamingKey: { type: String, default: null },
    /** A message shown below the name that is being edited. */
    renameError: { type: String, default: '' },
    /** The name a refused rename was tried with; the field reopens with it. */
    renameDraft: { type: String, default: '' },
    /** The column the list is sorted by: `name`, `owner`, `modified`, `added`, `size` or `kind`. Its heading carries the arrow. */
    sortBy: { type: String, required: true },
    /** `asc` or `desc`, the direction of the arrow in the sorted column's heading. */
    sortDirection: { type: String, required: true },
});

const emit = defineEmits(['select', 'open', 'open-tab', 'toggle', 'contextmenu', 'actions', 'dragstart', 'drop', 'rename-save', 'rename-cancel', 'sort']);
const { t } = useTranslator();

const { controller, view } = useController(createFolderDrop, { emit });

const COLUMNS = [
    { key: 'name', label: 'Name', class: 'w-full pl-3 pr-3 text-left' },
    { key: 'owner', label: 'Owner', class: 'px-3 text-left' },
    { key: 'modified', label: 'Modified', class: 'px-3 text-left' },
    { key: 'added', label: 'Added', class: 'px-3 text-left' },
    { key: 'size', label: 'Size', class: 'px-3 text-right' },
];

function rowClass(item, isSelected) {
    if (item.type === 'folder' && view.value.hoveredFolder === item.id) {
        return 'bg-cape-primary-50 ring-2 ring-inset ring-cape-primary-500 dark:bg-cape-primary-500/10';
    }

    return isSelected ? 'bg-cape-primary-600 dark:bg-cape-primary-500' : 'odd:bg-cape-neutral-50/60 hover:bg-cape-neutral-100 dark:odd:bg-white/[0.02] dark:hover:bg-white/5';
}

const cellVariant = (isSelected) => (isSelected ? 'text-white' : 'text-cape-neutral-500 dark:text-cape-neutral-400');
</script>

<template>
    <table class="files-list w-full select-none text-sm">
        <thead class="sticky top-0 z-10 bg-white dark:bg-cape-neutral-900">
            <tr class="border-b border-cape-neutral-200 dark:border-white/10">
                <th v-for="column in COLUMNS" :key="column.key" class="h-8 font-normal" :class="column.class">
                    <button
                        type="button"
                        class="touch-target inline-flex items-center gap-1 text-xs font-medium text-cape-neutral-500 hover:text-cape-neutral-900 dark:text-cape-neutral-400 dark:hover:text-white"
                        :class="sortBy === column.key ? 'text-cape-neutral-900 dark:text-white' : ''"
                        @click.stop="emit('sort', column.key)"
                    >
                        {{ t(column.label) }}
                        <Icon v-if="sortBy === column.key" :name="sortDirection === 'asc' ? 'cape:outline:chevron-up' : 'cape:outline:chevron-down'" class="h-3 w-3" />
                    </button>
                </th>
                <th class="w-10 pr-2"><span class="sr-only">{{ t('Actions') }}</span></th>
            </tr>
        </thead>
        <tbody>
            <template v-for="{ item, depth, path, group, groupStart } in rows" :key="itemKey(item)">
                <tr v-if="searchTerm && groupStart" class="files-list__group">
                    <td colspan="6" class="border-b border-cape-neutral-200 bg-cape-neutral-50 px-3 pb-1 pt-3 text-xs font-semibold text-cape-neutral-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-cape-neutral-300">
                        {{ group === 'content' ? t('Found inside files') : t('Name matches') }}
                        <span class="font-normal tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">· {{ rows.filter((row) => row.group === group).length }}</span>
                    </td>
                </tr>
                <tr
                    :data-item-key="itemKey(item)"
                    draggable="true"
                    class="group cursor-default"
                    :class="rowClass(item, selected.has(itemKey(item)))"
                    @click.stop="emit('select', $event, item)"
                    @dblclick.stop="emit('open', item)"
                @mousedown.middle.prevent="item.type === 'folder' && emit('open-tab', item)"
                    @contextmenu.prevent.stop="emit('contextmenu', $event, item)"
                    @dragstart="emit('dragstart', $event, item)"
                    @dragover="controller.over($event, item)"
                    @dragleave="controller.leave"
                    @drop="controller.drop($event, item)"
                >
                    <td class="min-w-40 py-1 pl-1.5 pr-3" :class="selected.has(itemKey(item)) ? 'text-white' : 'text-cape-neutral-900 dark:text-white'">
                        <span class="flex items-center gap-1.5" :style="{ paddingLeft: `${depth * INDENT}px` }">
                            <button
                                v-if="item.type === 'folder'"
                                type="button"
                                class="touch-target flex h-5 w-5 shrink-0 items-center justify-center rounded-cape-control"
                                :class="selected.has(itemKey(item)) ? 'text-white/80 hover:text-white' : 'text-cape-neutral-400 hover:text-cape-neutral-700 dark:hover:text-cape-neutral-200'"
                                :aria-label="expanded.has(item.id) ? t('Collapse') : t('Expand')"
                                :aria-expanded="expanded.has(item.id)"
                                @click.stop="emit('toggle', item)"
                                @dblclick.stop
                            >
                                <Icon :name="expanded.has(item.id) ? 'cape:outline:chevron-down' : 'cape:outline:chevron-right'" class="h-3.5 w-3.5" />
                            </button>
                            <span v-else class="w-5 shrink-0"></span>
                            <Icon :name="fileIcon(item)" class="h-[18px] w-[18px] shrink-0" :class="selected.has(itemKey(item)) ? 'text-white' : item.type === 'folder' ? 'text-cape-primary-500' : 'text-cape-neutral-400'" />
                            <InlineName v-if="renamingKey === itemKey(item)" :value="item.name" :select-base-name="item.type === 'file'" :draft="renameDraft" :error="renameError" @save="emit('rename-save', item, $event)" @cancel="emit('rename-cancel')" />
                            <span v-else-if="showLocation" class="min-w-0 py-1">
                                <span class="block break-words">
                                    <span class="text-xs" :class="selected.has(itemKey(item)) ? 'text-white/80' : 'text-cape-neutral-500 dark:text-cape-neutral-400'">{{ [t('Files'), ...path].join(' › ') }} › </span>
                                    <SearchSnippet class="!text-sm font-semibold" :class="selected.has(itemKey(item)) ? '!text-white' : '!text-cape-neutral-900 dark:!text-white'" :text="item.name" :term="searchTerm" :inverted="selected.has(itemKey(item))" />
                                </span>
                                <SearchSnippet
                                    v-if="item.snippet"
                                    class="mt-1 line-clamp-2 border-l-2 pl-2"
                                    :class="selected.has(itemKey(item)) ? 'border-white/40' : 'border-cape-neutral-200 dark:border-white/15'"
                                    :text="item.snippet"
                                    :term="searchTerm"
                                    :inverted="selected.has(itemKey(item))"
                                />
                            </span>
                            <span v-else class="min-w-0 break-words">{{ item.name }}</span>
                            <span v-if="item.commentCount" class="inline-flex shrink-0 items-center gap-0.5 text-xs tabular-nums opacity-70"><Icon name="cape:outline:chat-bubble-left" class="h-3.5 w-3.5" />{{ item.commentCount }}</span>
                        </span>
                    </td>
                    <td class="whitespace-nowrap px-3 py-1" :class="cellVariant(selected.has(itemKey(item)))">
                        <PersonChip v-if="item.owner" :name="item.owner" :image="item.ownerAvatar" />
                        <template v-else>–</template>
                    </td>
                    <td class="whitespace-nowrap px-3 py-1 tabular-nums" :class="cellVariant(selected.has(itemKey(item)))">{{ formatDayAndTime(item.updatedAt) }}</td>
                    <td class="whitespace-nowrap px-3 py-1 tabular-nums" :class="cellVariant(selected.has(itemKey(item)))">{{ formatDayAndTime(item.createdAt) }}</td>
                    <td class="whitespace-nowrap px-3 py-1 text-right tabular-nums" :class="cellVariant(selected.has(itemKey(item)))">
                        {{ item.type === 'folder' ? itemCount(t, item.itemCount) : formatFileSize(item.size) }}
                    </td>
                    <td class="py-0.5 pr-2 text-right">
                        <IconButton
                            :label="t('Actions')"
                            size="xs"
                            class="opacity-0 transition-opacity duration-[var(--cape-duration-hover)] ease-out focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
                            :class="selected.has(itemKey(item)) ? '!text-white opacity-100 hover:!bg-white/20 focus-visible:!bg-white/20' : 'hover:!bg-cape-neutral-200 dark:hover:!bg-white/10'"
                            @click.stop="emit('actions', $event, item)"
                            @dblclick.stop
                        >
                            <Icon name="cape:outline:ellipsis-horizontal" />
                        </IconButton>
                    </td>
                </tr>
            </template>
        </tbody>
    </table>
</template>
