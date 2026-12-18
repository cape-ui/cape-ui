<script setup>
import { computed, ref, watch } from 'vue';
import { useTranslator } from '../../context/translator.js';
import { useHttpClient } from '../../context/http.js';
import Button from '../../actions/Button.vue';
import Icon from '../../icons/Icon.vue';
import IconButton from '../../actions/IconButton.vue';
import PersonChip from '../../display/PersonChip.vue';
import Skeleton from '../../display/Skeleton.vue';
import Sheet from '../../overlays/Sheet.vue';
import { useConfirm } from '../../overlays/confirm.js';
import { useToast } from '../../overlays/toasts.js';
import { formatDate, formatDayAndTime, formatFileSize } from '../../../core/format/localised.js';
import { fileIcon, itemKey } from '../../../core/filemanager/items.js';
import { createTrash } from '../../../core/filemanager/trash.js';
import { useController } from '../../composables/useController.js';
import ContextMenu from './ContextMenu.vue';
import SheetMenu from './SheetMenu.vue';

const props = defineProps({
    /** The key of the volume whose trash is shown. */
    volume: { type: String, required: true },
    /** The addresses of the server; the trash uses `trash`, `trashRestore`, `trashPurge` and `trashEmpty`. */
    endpoints: { type: Object, required: true },
    /** Shows two-line rows whose actions open as a sheet, for a finger. */
    compact: { type: Boolean, default: false },
});

const emit = defineEmits(['restored', 'count']);
const { t } = useTranslator();
const confirm = useConfirm();
const toast = useToast();

const TOASTS = {
    restored: ({ count }) => (count === 1 ? t('Put back') : t(':count items put back', { count })),
    notRestored: () => t('Could not put the items back'),
    purged: () => t('Deleted permanently'),
    notPurged: () => t('Could not delete the items'),
};

const QUESTIONS = {
    purge: ({ count, name }) => ({
        title: count === 1 ? t('Delete :name permanently?', { name }) : t('Delete :count items permanently?', { count }),
        message: t('This cannot be undone.'),
        variant: 'danger',
        confirmLabel: t('Delete permanently'),
        cancelLabel: t('Cancel'),
    }),
    empty: ({ count }) => ({
        title: t('Empty the trash?'),
        message: t(':count items are deleted permanently. This cannot be undone.', { count }),
        variant: 'danger',
        confirmLabel: t('Empty trash'),
        cancelLabel: t('Cancel'),
    }),
};

const MENU_LINES = {
    restore: ({ count }) => ({ label: count === 1 ? t('Put back') : t('Put back :count items', { count }), icon: 'cape:outline:arrow-uturn-left' }),
    purge: ({ count }) => ({ label: count === 1 ? t('Delete permanently') : t('Delete :count items permanently', { count }), icon: 'cape:outline:trash', variant: 'danger' }),
};

const { controller, view } = useController(createTrash, {
    read: () => props,
    emit: (name, payload) => (name === 'toast' ? toast[payload.level](payload.detail ?? TOASTS[payload.code](payload.params)) : emit(name, payload)),
    http: useHttpClient(),
    ask: (code, params) => confirm(QUESTIONS[code](params)),
});

const menu = computed(() => view.value.menu);
const menuEntries = computed(() => (menu.value?.entries ?? []).map((entry) => (entry.divider ? entry : { ...entry, ...MENU_LINES[entry.name](entry) })));

watch(() => controller.observed(), () => controller.sync(), { immediate: true });

// A sheet keeps what it showed while it slides away.
const shownSheet = ref(null);
watch(() => view.value.sheet, (sheet) => {
    if (sheet) {
        shownSheet.value = sheet;
    }
});

const sheetEntries = computed(() => (shownSheet.value?.entries ?? []).map((entry) => (entry.divider ? entry : { ...entry, ...MENU_LINES[entry.name](entry) })));
const rowFacts = (entry) => [entry.originalPath.join(' › '), formatDate(entry.deletedAt)].filter(Boolean).join(' · ');
const sheetFacts = (entry) => [entry.originalPath.join(' › '), formatDate(entry.deletedAt), entry.size === null ? '' : formatFileSize(entry.size)].filter(Boolean).join(' · ');

const cellVariant = (entry) => (view.value.selected.has(itemKey(entry)) ? 'text-white' : 'text-cape-neutral-500 dark:text-cape-neutral-400');
</script>

<template>
    <div class="flex min-h-full flex-col" @click="controller.clearSelection">
        <div class="flex shrink-0 items-center justify-between gap-3 border-b border-cape-neutral-200 bg-cape-neutral-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-white/[0.03]">
            <p class="text-cape-neutral-600 dark:text-cape-neutral-300">
                {{ view.retentionDays === null ? t('Items stay here until the trash is emptied.') : t('Items are deleted permanently after :days days.', { days: view.retentionDays }) }}
            </p>
            <Button variant="secondary" size="sm" :disabled="!view.entries.length || view.busy" @click.stop="controller.emptyTrash">{{ t('Empty trash') }}</Button>
        </div>

        <div v-if="view.loading && !view.entries.length" class="space-y-1 p-3">
            <Skeleton v-for="row in 6" :key="row" variant="block" height="28px" />
        </div>

        <div v-else-if="view.failed" class="flex flex-1 flex-col items-center justify-center gap-1.5 p-6 text-center">
            <p class="font-medium text-cape-neutral-900 dark:text-white">{{ t('The trash could not be loaded') }}</p>
            <Button variant="secondary" size="sm" class="mt-1.5" @click.stop="controller.load">{{ t('Try again') }}</Button>
        </div>

        <div v-else-if="!view.entries.length" class="flex flex-1 flex-col items-center justify-center gap-1.5 p-6 text-center">
            <Icon name="cape:outline:trash" class="h-10 w-10 text-cape-neutral-300 dark:text-cape-neutral-600" />
            <p class="font-medium text-cape-neutral-900 dark:text-white">{{ t('The trash is empty') }}</p>
        </div>

        <ul v-else-if="compact" class="cape-file-manager__compact-trash select-none py-1 [-webkit-touch-callout:none]">
            <li
                v-for="entry in view.entries"
                :key="itemKey(entry)"
                class="flex min-h-14 cursor-default items-center gap-3 py-1.5 pl-4 pr-2 active:bg-cape-neutral-100 dark:active:bg-white/5"
                @click.stop="controller.openSheet(entry)"
                @contextmenu.prevent.stop
            >
                <Icon :name="fileIcon(entry)" class="h-6 w-6 shrink-0" :class="entry.type === 'folder' ? 'text-cape-primary-500' : 'text-cape-neutral-400'" />
                <span class="min-w-0 flex-1">
                    <span class="block break-words text-[15px] text-cape-neutral-900 dark:text-white">{{ entry.name }}</span>
                    <span class="block text-xs tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ rowFacts(entry) }}</span>
                </span>
                <IconButton :label="t('Actions')" size="lg" @click.stop="controller.openSheet(entry)">
                    <Icon name="cape:outline:ellipsis-horizontal" />
                </IconButton>
            </li>
        </ul>

        <table v-else class="files-list w-full select-none text-sm">
            <thead class="sticky top-0 z-10 bg-white dark:bg-cape-neutral-900">
                <tr class="whitespace-nowrap border-b border-cape-neutral-200 text-left text-xs text-cape-neutral-500 dark:border-white/10 dark:text-cape-neutral-400 [&>th]:font-medium [&>th]:normal-case [&>th]:tracking-normal">
                    <th class="h-8 w-full pl-3 pr-3 font-medium">{{ t('Name') }}</th>
                    <th class="px-3 font-medium">{{ t('Original location') }}</th>
                    <th class="px-3 font-medium">{{ t('Deleted') }}</th>
                    <th class="px-3 font-medium">{{ t('Deleted by') }}</th>
                    <th class="px-3 text-right font-medium">{{ t('Size') }}</th>
                    <th class="w-10 pr-2"><span class="sr-only">{{ t('Actions') }}</span></th>
                </tr>
            </thead>
            <tbody>
                <tr
                    v-for="entry in view.entries"
                    :key="itemKey(entry)"
                    class="group cursor-default"
                    :class="view.selected.has(itemKey(entry)) ? 'bg-cape-primary-600 dark:bg-cape-primary-500' : 'odd:bg-cape-neutral-50/60 hover:bg-cape-neutral-100 dark:odd:bg-white/[0.02] dark:hover:bg-white/5'"
                    @click.stop="controller.rowClick($event, entry)"
                    @dblclick.stop="controller.restore([entry])"
                    @contextmenu.prevent.stop="controller.openMenu($event, entry)"
                >
                    <td class="min-w-40 py-1 pl-3 pr-3" :class="view.selected.has(itemKey(entry)) ? 'text-white' : 'text-cape-neutral-900 dark:text-white'">
                        <span class="flex items-center gap-1.5">
                            <Icon :name="fileIcon(entry)" class="h-[18px] w-[18px] shrink-0" :class="view.selected.has(itemKey(entry)) ? 'text-white' : entry.type === 'folder' ? 'text-cape-primary-500' : 'text-cape-neutral-400'" />
                            <span class="min-w-0 break-words">{{ entry.name }}</span>
                        </span>
                    </td>
                    <td class="whitespace-nowrap px-3 py-1" :class="cellVariant(entry)">{{ entry.originalPath.join(' › ') }}</td>
                    <td class="whitespace-nowrap px-3 py-1 tabular-nums" :class="cellVariant(entry)">{{ formatDayAndTime(entry.deletedAt) }}</td>
                    <td class="whitespace-nowrap px-3 py-1" :class="cellVariant(entry)">
                        <PersonChip v-if="entry.deletedBy" :name="entry.deletedBy" :image="entry.deletedByAvatar" />
                        <template v-else>–</template>
                    </td>
                    <td class="whitespace-nowrap px-3 py-1 text-right tabular-nums" :class="cellVariant(entry)">{{ entry.size === null ? '–' : formatFileSize(entry.size) }}</td>
                    <td class="py-0.5 pr-2 text-right">
                        <IconButton
                            :label="t('Actions')"
                            size="xs"
                            class="opacity-0 transition-opacity duration-[var(--cape-duration-hover)] ease-out focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
                            :class="view.selected.has(itemKey(entry)) ? '!text-white opacity-100 hover:!bg-white/20 focus-visible:!bg-white/20' : 'hover:!bg-cape-neutral-200 dark:hover:!bg-white/10'"
                            @click.stop="controller.openMenu($event, entry, true)"
                            @dblclick.stop
                        >
                            <Icon name="cape:outline:ellipsis-horizontal" />
                        </IconButton>
                    </td>
                </tr>
            </tbody>
        </table>

        <ContextMenu :position="menu?.position ?? null" :entries="menuEntries" @close="controller.closeMenu" />
        <Sheet :open="Boolean(view.sheet)" :title="shownSheet?.entry.name ?? ''" body-class="px-0 pt-1" divided @close="controller.closeSheet">
            <template v-if="shownSheet" #title>
                <span class="flex items-center gap-3">
                    <Icon :name="fileIcon(shownSheet.entry)" class="h-7 w-7 shrink-0" :class="shownSheet.entry.type === 'folder' ? 'text-cape-primary-500' : 'text-cape-neutral-400'" />
                    <span class="min-w-0">
                        <span class="block break-words text-base font-semibold text-cape-neutral-900 dark:text-white">{{ shownSheet.entry.name }}</span>
                        <span class="block text-xs tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ sheetFacts(shownSheet.entry) }}</span>
                    </span>
                </span>
            </template>
            <SheetMenu :entries="sheetEntries" @run="controller.runSheetEntry" />
        </Sheet>
    </div>
</template>
