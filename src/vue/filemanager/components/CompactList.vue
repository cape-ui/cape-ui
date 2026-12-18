<script setup>
import { useTranslator } from '../../context/translator.js';
import Icon from '../../icons/Icon.vue';
import IconButton from '../../actions/IconButton.vue';
import { formatDate, formatFileSize } from '../../../core/format/localised.js';
import { itemCount } from '../support/counts.js';
import { fileIcon, itemKey } from '../../../core/filemanager/items.js';
import InlineName from './InlineName.vue';
import SearchSnippet from './SearchSnippet.vue';

defineProps({
    /** What the list shows, in order. Each row: `{ item, path, group, groupStart }`, where `item` is a folder or a file of the contract. */
    rows: { type: Array, required: true },
    /** Shows under each name the path of folders it lies in, for search results. */
    showLocation: { type: Boolean, default: false },
    /** The words searched for, marked in names and text snippets. */
    searchTerm: { type: String, default: '' },
    /** The keys of the selected items, such as `file-31` or `folder-7`. */
    selected: { type: Set, required: true },
    /** Shows a check box on every row instead of the actions button. */
    selecting: { type: Boolean, default: false },
    /** The key of the item whose name is being edited; `null` when none is. */
    renamingKey: { type: String, default: null },
    /** A message shown below the name that is being edited. */
    renameError: { type: String, default: '' },
    /** The name a refused rename was tried with; the field reopens with it. */
    renameDraft: { type: String, default: '' },
});

const emit = defineEmits(['select', 'contextmenu', 'actions', 'rename-save', 'rename-cancel']);
const { t } = useTranslator();

const facts = (item) => (item.type === 'folder' ? itemCount(t, item.itemCount) : [formatDate(item.updatedAt), formatFileSize(item.size)].filter(Boolean).join(' · '));
</script>

<template>
    <ul class="cape-file-manager__compact-list select-none py-1 [-webkit-touch-callout:none]" :role="selecting ? 'listbox' : undefined" :aria-multiselectable="selecting || undefined" :aria-label="selecting ? t('Selected items') : undefined">
        <template v-for="{ item, path, group, groupStart } in rows" :key="itemKey(item)">
            <li v-if="searchTerm && groupStart" role="presentation" class="px-4 pb-1 pt-3 text-xs font-semibold text-cape-neutral-600 dark:text-cape-neutral-300">
                {{ group === 'content' ? t('Found inside files') : t('Name matches') }}
                <span class="font-normal tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">· {{ rows.filter((row) => row.group === group).length }}</span>
            </li>
            <li
                :data-item-key="itemKey(item)"
                :role="selecting ? 'option' : undefined"
                :aria-selected="selecting ? selected.has(itemKey(item)) : undefined"
                class="flex min-h-14 cursor-default items-center gap-3 py-1.5 pl-4 pr-2"
                :class="selecting && selected.has(itemKey(item)) ? 'bg-cape-primary-50 dark:bg-cape-primary-500/15' : 'active:bg-cape-neutral-100 dark:active:bg-white/5'"
                @click.stop="emit('select', $event, item)"
                @contextmenu.prevent.stop="emit('contextmenu', $event, item)"
            >
                <span
                    v-if="selecting"
                    class="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full"
                    :class="selected.has(itemKey(item)) ? 'bg-cape-primary-600 text-white dark:bg-cape-primary-500' : 'ring-1 ring-inset ring-cape-neutral-300 dark:ring-white/25'"
                    aria-hidden="true"
                >
                    <Icon v-if="selected.has(itemKey(item))" name="cape:solid:check-mark" class="h-3.5 w-3.5" />
                </span>
                <Icon :name="fileIcon(item)" class="h-6 w-6 shrink-0" :class="item.type === 'folder' ? 'text-cape-primary-500' : 'text-cape-neutral-400'" />
                <span class="min-w-0 flex-1">
                    <InlineName v-if="renamingKey === itemKey(item)" :value="item.name" :select-base-name="item.type === 'file'" :draft="renameDraft" :error="renameError" @save="emit('rename-save', item, $event)" @cancel="emit('rename-cancel')" />
                    <SearchSnippet v-else-if="searchTerm" class="block break-words !text-[15px] !text-cape-neutral-900 dark:!text-white" :text="item.name" :term="searchTerm" />
                    <span v-else class="block break-words text-[15px] text-cape-neutral-900 dark:text-white">{{ item.name }}</span>
                    <span class="block text-xs tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ showLocation ? [t('Files'), ...path].join(' › ') : facts(item) }}</span>
                    <SearchSnippet v-if="item.snippet" class="mt-1 line-clamp-2 border-l-2 border-cape-neutral-200 pl-2 dark:border-white/15" :text="item.snippet" :term="searchTerm" />
                </span>
                <span v-if="item.commentCount && !selecting" class="inline-flex shrink-0 items-center gap-0.5 text-xs tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400"><Icon name="cape:outline:chat-bubble-left" class="h-3.5 w-3.5" />{{ item.commentCount }}</span>
                <IconButton v-if="!selecting" :label="t('Actions')" size="lg" @click.stop="emit('actions', $event, item)">
                    <Icon name="cape:outline:ellipsis-horizontal" />
                </IconButton>
            </li>
        </template>
    </ul>
</template>
