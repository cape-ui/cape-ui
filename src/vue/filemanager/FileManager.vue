<script setup>
import { computed, ref, watch } from 'vue';
import { useTranslator } from '../context/translator.js';
import { useHttpClient } from '../context/http.js';
import { useController } from '../composables/useController.js';
import { useViewWidth } from '../composables/useViewWidth.js';
import ConfirmHost from '../overlays/ConfirmHost.vue';
import Icon from '../icons/Icon.vue';
import Button from '../actions/Button.vue';
import IconButton from '../actions/IconButton.vue';
import TextField from '../forms/TextField.vue';
import OptionStrip from '../selects/OptionStrip.vue';
import Skeleton from '../display/Skeleton.vue';
import Slider from '../forms/Slider.vue';
import Sheet from '../overlays/Sheet.vue';
import ToastHost from '../overlays/ToastHost.vue';
import { provideConfirm } from '../overlays/confirm.js';
import { provideIcons, useIcons } from '../icons/icons.js';
import { provideToasts } from '../overlays/toasts.js';
import { createFileManager } from '../../core/filemanager/fileManager.js';
import { formatDate, formatFileSize } from '../../core/format/localised.js';
import { fileIcon } from '../../core/filemanager/items.js';
import CompactList from './components/CompactList.vue';
import ContextMenu from './components/ContextMenu.vue';
import FolderTree from './components/FolderTree.vue';
import InfoPanel from './components/InfoPanel.vue';
import ItemGrid from './components/ItemGrid.vue';
import ItemList from './components/ItemList.vue';
import MoveModal from './components/MoveModal.vue';
import PaneResizer from './components/PaneResizer.vue';
import QuickLook from './components/QuickLook.vue';
import SheetMenu from './components/SheetMenu.vue';
import ShortcutsHelp from './components/ShortcutsHelp.vue';
import TabBar from './components/TabBar.vue';
import TrashView from './components/TrashView.vue';
import UndoBar from './components/UndoBar.vue';
import { itemCount } from './support/counts.js';
import { labelEntries } from './support/menuLabels.js';
import { createMessages } from './support/messages.js';
import { isHydrating } from '../composables/useHydration.js';

// The Files window fills the whole content area, however wide the screen.
const EDGE_TO_EDGE = 10000;

const props = defineProps({
    /** The address of the page showing the file manager. `volume`, `folder`, `file` and `trash` are appended to it, so every place can be linked to. */
    pageUrl: { type: String, required: true },
    /** The addresses of the server, by the names of the file manager contract (`contents`, `folders`, `search`, `itemsMove`, …). An address for one record contains `__ID__` where its id goes. */
    endpoints: { type: Object, required: true },
    /** What to open with, so nothing is fetched to start: `{ contents, volumes, fileId?, preview? }`, the folder shown first, the folder tree, and optionally a file to select and whether to preview it. */
    initial: { type: Object, required: true },
    /** What the person left behind: open tabs, column widths and `infoOpen`, whether the details column on the right is shown (it is unless this says `false`). */
    preferences: { type: Object, default: () => ({ tabs: [], activeTab: 0, infoWidth: 288, infoOpen: true, treeWidth: 224 }) },
    /** The limits of the two side columns in pixels: `{ info: { min, max, default }, tree: { min, max, default } }`. A double click on a divider returns to `default`. */
    paneWidths: { type: Object, default: () => ({ info: { min: 240, max: 640, default: 288 }, tree: { min: 160, max: 480, default: 224 } }) },
    /** The ends of the thumbnail size slider in the grid view, in pixels: `{ min, max }`. */
    tileSize: { type: Object, default: () => ({ min: 96, max: 320 }) },
    /** Whether the person may move or copy between volumes. With `false` items can only be dropped within their own volume. */
    mayTransfer: { type: Boolean, default: false },
    /**
     * For a manager that is part of another page. It then leaves the address and the browser's history alone, keeps Back
     * and Forward to itself, fills the height of the element around it and answers shortcuts only while it is worked in.
     */
    embedded: { type: Boolean, default: false },
    /** Icon definitions of your own that replace built-in glyphs inside the file manager only, by name such as `cape:outline:folder`. */
    icons: { type: Object, default: () => ({}) },
});

const { t } = useTranslator();
const http = useHttpClient();
const { root, rootStyle } = useViewWidth({ baseWidth: EDGE_TO_EDGE });

provideIcons({ ...useIcons(), ...props.icons });
const toast = provideToasts();
const confirmDialog = provideConfirm();

const messages = createMessages(t);
const searchField = ref(null);
const contentPane = ref(null);
const fileInput = ref(null);
const folderInput = ref(null);

const { controller, view } = useController(createFileManager, {
    read: () => props,
    emit: (name, report) => toast[report.level](messages.toast(report)),
    http,
    ask: (code, params) => confirmDialog.ask(messages.question(code, params)),
    elements: { root: () => root.value, pane: () => contentPane.value, search: () => searchField.value, fileInput: () => fileInput.value, folderInput: () => folderInput.value },
    hydrating: isHydrating(),
});

const modeOptions = computed(() => [
    { value: 'list', label: t('List'), icon: 'cape:solid:mode-list', hideLabel: true },
    { value: 'grid', label: t('Thumbnails'), icon: 'cape:solid:mode-cards', hideLabel: true },
]);

const menu = computed(() => view.value.menu);
const menuEntries = computed(() => labelEntries(t, menu.value?.entries ?? []));
const offered = computed(() => view.value.undoNotice);
const undoNotice = computed(() => (offered.value ? { id: offered.value.id, message: messages.notice(offered.value.message) } : null));

// A sheet keeps what it showed while it slides away.
const shownSheet = ref(null);
watch(() => view.value.sheet, (sheet) => {
    if (sheet) {
        shownSheet.value = sheet;
    }
});

const sheetKind = computed(() => view.value.sheet?.kind ?? null);
const sheetEntries = computed(() => labelEntries(t, shownSheet.value?.entries ?? []));
const sheetTitle = computed(() => {
    const sheet = shownSheet.value;

    if (sheet?.item) {
        return sheet.item.name;
    }

    return sheet?.kind === 'add' ? t('Add') : t('Options');
});
const detailItems = computed(() => (shownSheet.value?.kind === 'details' ? [shownSheet.value.item] : []));
const nothingSelected = new Set();
const itemFacts = (item) => (item.type === 'folder' ? itemCount(t, item.itemCount) : [formatDate(item.updatedAt), formatFileSize(item.size), item.owner].filter(Boolean).join(' · '));

const selectionActions = computed(() => [
    { action: 'download', label: t('Download'), icon: 'cape:outline:arrow-down-tray' },
    ...(view.value.canWrite ? [{ action: 'moveTo', label: t('Move to'), icon: 'cape:outline:arrows-right-left' }] : []),
    { action: 'copy', label: t('Copy'), icon: 'cape:outline:document-duplicate' },
    ...(view.value.canWrite ? [{ action: 'trash', label: t('Trash'), icon: 'cape:outline:trash', danger: true }] : []),
]);
</script>

<template>
    <div ref="root" class="cape-view cape-file-manager w-full" :class="embedded ? 'h-full' : ''" :style="rootStyle" :data-embedded="embedded || undefined" @pointerenter="controller.setWorkedIn(true)" @pointerleave="controller.setWorkedIn(false)">
        <section class="flex flex-col overflow-hidden bg-white dark:bg-cape-neutral-900" :style="{ height: view.windowHeight, minHeight: '480px' }">
            <TabBar v-if="view.tabs.length > 1 && !view.compact" :tabs="view.tabs" :active="view.activeTab" :label-of="controller.tabLabel" @select="controller.switchTab" @close="controller.closeTab" @add="controller.openTab()" @drop="controller.dropOnTab" />

            <div v-if="view.compact" class="cape-file-manager__compact-header shrink-0 border-b border-cape-neutral-200 px-2 dark:border-white/10" :class="view.selecting || view.trashVolume ? '' : 'pb-3'">
                <div v-if="view.selecting" class="flex h-14 items-center gap-2">
                    <IconButton :label="t('End selection')" size="lg" @click="controller.endSelecting"><Icon name="cape:outline:x-mark" /></IconButton>
                    <span class="min-w-0 flex-1 truncate text-base font-semibold tabular-nums text-cape-neutral-900 dark:text-white">{{ t(':count selected', { count: view.selectedItems.length }) }}</span>
                    <Button variant="ghost" @click="controller.selectAll">{{ t('Select all') }}</Button>
                </div>
                <div v-else class="flex h-14 items-center gap-1">
                    <IconButton v-if="view.canGoUp" :label="t('Up')" size="lg" @click="controller.goUp"><Icon name="cape:outline:chevron-left" /></IconButton>
                    <span v-else class="w-2 shrink-0"></span>
                    <button type="button" class="flex min-w-0 flex-1 flex-col items-start rounded-cape-control px-1 py-1 text-left active:bg-cape-neutral-100 dark:active:bg-white/5" aria-haspopup="dialog" @click="controller.openPlaces">
                        <span class="flex max-w-full items-center gap-1 text-[17px] font-semibold text-cape-neutral-900 dark:text-white">
                            <span class="truncate">{{ view.trashVolume ? t('Trash') : view.folderName }}</span>
                            <Icon name="cape:outline:chevron-down" class="h-4 w-4 shrink-0" />
                        </span>
                        <span v-if="view.trailAbove" class="max-w-full truncate text-xs text-cape-neutral-500 dark:text-cape-neutral-400">{{ view.trailAbove }}</span>
                    </button>
                    <template v-if="!view.trashVolume">
                        <IconButton :label="t('Options')" size="lg" @click="controller.openOptions"><Icon name="cape:outline:ellipsis-vertical" /></IconButton>
                        <IconButton v-if="view.canWrite" :label="t('Add')" size="lg" variant="primary" @click="controller.openAdding"><Icon name="cape:outline:plus" /></IconButton>
                    </template>
                </div>
                <label v-if="!view.selecting && !view.trashVolume" class="block px-2">
                    <span class="sr-only">{{ t('Search in this folder') }}</span>
                    <TextField
                        ref="searchField"
                        :model-value="view.query"
                        class="w-full"
                        shape="pill"
                        type="search"
                        icon="cape:outline:search"
                        :placeholder="t('Search in :folder', { folder: view.folderName })"
                        @update:model-value="controller.setQuery"
                        @keydown="controller.searchKey"
                    />
                </label>
            </div>

            <div v-else class="flex h-12 shrink-0 items-center gap-2 border-b border-cape-neutral-200 px-3 dark:border-white/10">
                <div class="flex items-center">
                    <IconButton :label="t('Back')" size="lg" :disabled="!view.canGoBack" @click="controller.goBack"><Icon name="cape:outline:chevron-left" /></IconButton>
                    <IconButton :label="t('Forward')" size="lg" :disabled="!view.canGoForward" @click="controller.goForward"><Icon name="cape:outline:chevron-right" /></IconButton>
                </div>

                <nav class="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto text-sm" :aria-label="t('Folder path')">
                    <button
                        type="button"
                        class="inline-flex h-7 shrink-0 items-center rounded-cape-control px-2 focus-visible:-outline-offset-2 hover:bg-cape-neutral-100 dark:hover:bg-white/5"
                        :class="view.contents.path.length || view.trashVolume ? 'text-cape-neutral-600 dark:text-cape-neutral-300' : 'font-semibold text-cape-neutral-900 dark:text-white'"
                        @click="controller.openFolder(null, null, view.currentVolume)"
                        @dragover="controller.allowDrop"
                        @drop.prevent="controller.dropOn($event, null, view.currentVolume)"
                    >
                        {{ view.currentVolumeName }}
                    </button>
                    <template v-if="view.trashVolume">
                        <Icon name="cape:outline:chevron-right" class="h-3.5 w-3.5 shrink-0 text-cape-neutral-400" />
                        <span class="inline-flex h-7 shrink-0 items-center px-2 font-semibold text-cape-neutral-900 dark:text-white">{{ t('Trash') }}</span>
                    </template>
                    <template v-for="(step, index) in view.trashVolume ? [] : view.contents.path" :key="step.id">
                        <Icon name="cape:outline:chevron-right" class="h-3.5 w-3.5 shrink-0 text-cape-neutral-400" />
                        <button
                            type="button"
                            class="inline-flex h-7 shrink-0 items-center rounded-cape-control px-2 focus-visible:-outline-offset-2 hover:bg-cape-neutral-100 dark:hover:bg-white/5"
                            :class="index === view.contents.path.length - 1 ? 'font-semibold text-cape-neutral-900 dark:text-white' : 'text-cape-neutral-600 dark:text-cape-neutral-300'"
                            @click="controller.openFolder(step.id)"
                            @dragover="controller.allowDrop"
                            @drop.prevent="controller.dropOn($event, step.id)"
                        >
                            {{ step.name }}
                        </button>
                    </template>
                </nav>

                <template v-if="!view.trashVolume">
                <div class="hidden w-28 md:block" :class="view.listing.mode === 'grid' ? '' : 'invisible'">
                    <Slider :model-value="view.listing.tileSize" :min="props.tileSize.min" :max="props.tileSize.max" :step="8" :aria-label="t('Thumbnail size')" @update:model-value="controller.setTileSize" @commit="controller.saveView" />
                </div>
                <OptionStrip :model-value="view.listing.mode" :options="modeOptions" variant="segmented" size="md" :marker="false" :aria-label="t('View')" @update:model-value="controller.setMode" />
                <IconButton
                    class="cape-file-manager__info-toggle hidden xl:inline-flex"
                    size="lg"
                    :variant="view.infoOpen ? 'active' : 'quiet'"
                    :label="view.infoOpen ? t('Hide details') : t('Show details')"
                    :aria-pressed="view.infoOpen"
                    @click="controller.toggleInfo"
                >
                    <Icon name="cape:outline:information-circle" />
                </IconButton>
                <label class="relative hidden sm:block">
                    <span class="sr-only">{{ t('Search in this folder') }}</span>
                    <TextField
                        ref="searchField"
                        :model-value="view.query"
                        class="w-52"
                        shape="pill"
                        type="search"
                        icon="cape:outline:search"
                        :placeholder="t('Search in :folder', { folder: view.folderName })"
                        @update:model-value="controller.setQuery"
                        @keydown="controller.searchKey"
                    />
                </label>
                </template>
            </div>

            <div class="relative flex min-h-0 flex-1">
                <div class="pointer-events-none absolute bottom-4 z-20 -translate-x-1/2" :style="{ left: `${view.undoAnchor}px` }">
                    <UndoBar :notice="undoNotice" @undo="controller.undoLast" @close="controller.dismissUndo" />
                </div>

                <aside v-if="!view.compact" class="relative hidden shrink-0 border-r border-cape-neutral-200 bg-cape-neutral-50/70 lg:block dark:border-white/10 dark:bg-white/[0.02]" :style="{ width: `${view.shownTreeWidth}px` }">
                    <div class="h-full overflow-y-auto">
                        <FolderTree
                            :volumes="view.volumes"
                            :current-volume="view.currentVolume"
                            :current-id="view.contents.folderId"
                            :path="view.contents.path"
                            :renaming-id="view.treeRenamingId"
                            :rename-error="messages.renameError(view.renameError)"
                            :rename-draft="view.renameDraft"
                            :trash-volume="view.trashVolume"
                            @open="(folderId, volume) => controller.openFolder(folderId, null, volume)"
                            @open-tab="(folderId, volume) => controller.openTab({ volume, folderId })"
                            @drop="controller.dropOn"
                            @contextmenu="controller.treeContextMenu"
                            @rename-save="controller.saveTreeRename"
                            @rename-cancel="controller.cancelTreeRename"
                            @open-trash="controller.openTrash"
                            @drop-trash="controller.dropOnTrash"
                        />
                    </div>
                    <PaneResizer
                        :model-value="view.shownTreeWidth"
                        :min="view.limits.tree.min"
                        :max="view.treeMax"
                        :reset="view.limits.tree.default"
                        :label="t('Resize the folder column')"
                        edge="right"
                        @update:model-value="controller.setTreeWidth"
                        @commit="controller.savePaneWidth('tree')"
                    />
                </aside>

                <div
                    ref="contentPane"
                    tabindex="0"
                    class="relative min-w-0 flex-1 overflow-y-auto outline-none"
                    :class="view.filesOver ? 'bg-cape-primary-50/50 ring-2 ring-inset ring-cape-primary-500 dark:bg-cape-primary-500/10' : ''"
                    @mousedown="controller.startMarquee"
                    @pointerdown="controller.pressStart"
                    @pointermove="controller.pressMove"
                    @pointerup="controller.pressEnd"
                    @pointercancel="controller.pressEnd"
                    @click.capture="controller.pressClick"
                    @click="controller.paneClick"
                    @contextmenu.prevent="controller.backgroundContextMenu"
                    @dragenter="controller.paneDragEnter"
                    @dragleave="controller.paneDragLeave"
                    @dragover="controller.paneDragOver"
                    @drop="controller.paneDrop"
                >
                    <div
                        v-if="view.marqueeBox"
                        class="pointer-events-none absolute z-10 rounded-sm border border-white/90 bg-cape-primary-500/10 ring-1 ring-cape-primary-600 dark:border-cape-neutral-950/90 dark:ring-cape-primary-400"
                        :style="{ left: `${view.marqueeBox.left}px`, top: `${view.marqueeBox.top}px`, width: `${view.marqueeBox.width}px`, height: `${view.marqueeBox.height}px` }"
                    ></div>

                    <TrashView
                        v-if="view.trashVolume"
                        :volume="view.trashVolume"
                        :endpoints="endpoints"
                        :compact="view.compact"
                        @restored="controller.onTrashRestored"
                        @count="controller.onTrashCount"
                    />

                    <div v-else-if="view.loading" class="space-y-1 p-3">
                        <Skeleton v-for="row in 8" :key="row" variant="block" height="28px" />
                    </div>

                    <div v-else-if="!view.totalCount" class="flex h-full flex-col items-center justify-center gap-1.5 p-6 text-center">
                        <Icon name="cape:outline:folder-open" class="h-10 w-10 text-cape-neutral-300 dark:text-cape-neutral-600" />
                        <p class="font-medium text-cape-neutral-900 dark:text-white">{{ t('This folder is empty') }}</p>
                        <p v-if="view.canWrite && !view.compact" class="text-cape-neutral-500 dark:text-cape-neutral-400">{{ t('Drop files here, or right-click for more.') }}</p>
                    </div>

                    <div v-else-if="!view.items.length" class="flex h-full flex-col items-center justify-center gap-1.5 p-6 text-center">
                        <p class="font-medium text-cape-neutral-900 dark:text-white">{{ t('Nothing in :folder matches “:query”', { folder: view.folderName, query: view.query }) }}</p>
                        <Button variant="secondary" size="sm" class="mt-1.5" @click.stop="controller.setQuery('')">{{ t('Clear search') }}</Button>
                    </div>

                    <CompactList
                        v-else-if="view.compact && view.listing.mode === 'list'"
                        :rows="view.rows"
                        :show-location="view.searching"
                        :search-term="view.searchTerm"
                        :selected="view.selected"
                        :selecting="view.selecting"
                        :renaming-key="view.renamingKey"
                        :rename-error="messages.renameError(view.renameError)"
                        :rename-draft="view.renameDraft"
                        @select="controller.itemClick"
                        @contextmenu="controller.itemContextMenu"
                        @actions="controller.itemActions"
                        @rename-save="controller.saveRename"
                        @rename-cancel="controller.cancelRename"
                    />

                    <ItemList
                        v-else-if="view.listing.mode === 'list'"
                        :rows="view.rows"
                        :show-location="view.searching"
                        :search-term="view.searchTerm"
                        :selected="view.selected"
                        :expanded="view.expanded"
                        :renaming-key="view.renamingKey"
                        :rename-error="messages.renameError(view.renameError)"
                        :rename-draft="view.renameDraft"
                        :sort-by="view.listing.sortBy"
                        :sort-direction="view.listing.sortDirection"
                        @select="controller.itemClick"
                        @open="controller.itemDoubleClick"
                        @open-tab="(item) => controller.openTab({ volume: view.currentVolume, folderId: item.id })"
                        @toggle="controller.toggleExpand"
                        @contextmenu="controller.itemContextMenu"
                        @actions="controller.itemActions"
                        @dragstart="controller.itemDragStart"
                        @drop="controller.dropOn"
                        @rename-save="controller.saveRename"
                        @rename-cancel="controller.cancelRename"
                        @sort="controller.sortBy"
                    />

                    <ItemGrid
                        v-else
                        :rows="view.rows"
                        :selected="view.compact && !view.selecting ? nothingSelected : view.selected"
                        :renaming-key="view.renamingKey"
                        :rename-error="messages.renameError(view.renameError)"
                        :rename-draft="view.renameDraft"
                        :tile-size="view.compact ? Math.min(view.listing.tileSize, 128) : view.listing.tileSize"
                        :search-term="view.searchTerm"
                        :draggable="!view.compact"
                        @select="controller.itemClick"
                        @open="controller.itemDoubleClick"
                        @open-tab="(item) => controller.openTab({ volume: view.currentVolume, folderId: item.id })"
                        @contextmenu="controller.itemContextMenu"
                        @dragstart="controller.itemDragStart"
                        @drop="controller.dropOn"
                        @rename-save="controller.saveRename"
                        @rename-cancel="controller.cancelRename"
                    />
                </div>

                <aside v-if="!view.compact && !view.trashVolume && view.infoOpen" class="cape-file-manager__info relative hidden shrink-0 border-l border-cape-neutral-200 xl:block dark:border-white/10" :style="{ width: `${view.shownInfoWidth}px` }">
                    <PaneResizer
                        :model-value="view.shownInfoWidth"
                        :min="view.limits.info.min"
                        :max="view.infoMax"
                        :reset="view.limits.info.default"
                        :label="t('Resize the info column')"
                        @update:model-value="controller.setInfoWidth"
                        @commit="controller.savePaneWidth('info')"
                    />
                    <div class="h-full overflow-y-auto">
                        <InfoPanel
                            :can-write="view.canWrite"
                            :items="view.selectedItems"
                            :folder-name="view.folderName"
                            :folder-item-count="view.totalCount"
                            :location="view.location"
                            :version="view.infoVersion"
                            :endpoints="endpoints"
                            @changed="controller.fileChanged"
                            @quick-look="controller.openQuickLook"
                        />
                    </div>
                </aside>
            </div>

            <div v-if="view.selecting" class="cape-file-manager__selection-bar flex shrink-0 border-t border-cape-neutral-200 pb-[env(safe-area-inset-bottom)] dark:border-white/10">
                <button
                    v-for="entry in selectionActions"
                    :key="entry.action"
                    type="button"
                    class="flex h-16 flex-1 flex-col items-center justify-center gap-1 text-xs active:bg-cape-neutral-100 dark:active:bg-white/5"
                    :class="entry.danger ? 'text-cape-danger-600 dark:text-cape-danger-400' : 'text-cape-neutral-700 dark:text-cape-neutral-200'"
                    @click="controller.actOnSelection(entry.action)"
                >
                    <Icon :name="entry.icon" class="h-6 w-6" />
                    {{ entry.label }}
                </button>
            </div>

            <div v-else class="flex h-7 shrink-0 items-center justify-between gap-3 border-t border-cape-neutral-200 px-3 text-xs tabular-nums text-cape-neutral-500 dark:border-white/10 dark:text-cape-neutral-400">
                <span>
                    <template v-if="view.trashVolume">{{ itemCount(t, view.trashCount) }}</template>
                    <template v-else-if="view.selectedItems.length">{{ t(':selected of :count selected', { selected: view.selectedItems.length, count: view.items.length }) }}</template>
                    <template v-else>{{ itemCount(t, view.items.length) }}</template>
                    <template v-if="view.selectedSize"> · {{ formatFileSize(view.selectedSize) }}</template>
                </span>
                <span class="flex items-center gap-3">
                    <span v-if="!view.canWrite">{{ t('Read-only') }}</span>
                    <span v-if="view.clipboard">{{ t(':count copied', { count: view.clipboard.items.length }) }}</span>
                    <span v-if="view.uploading" class="tabular-nums">{{ view.uploadProgress ? t('Uploading :done of :total', view.uploadProgress) : t('Uploading…') }}</span>
                    <button v-if="!view.compact" type="button" class="touch-target inline-flex items-center gap-1 hover:text-cape-neutral-900 dark:hover:text-white" @click="controller.openHelp">
                        <Icon name="cape:outline:question-mark-circle" class="h-3.5 w-3.5" />
                        {{ t('Keyboard shortcuts') }}
                    </button>
                </span>
            </div>
        </section>

        <input ref="fileInput" type="file" multiple class="hidden" @change="controller.filesChosen" />
        <input ref="folderInput" type="file" webkitdirectory class="hidden" @change="controller.filesChosen" />

        <Sheet :open="Boolean(view.sheet?.entries)" :title="sheetTitle" body-class="px-0 pt-1" :divided="Boolean(shownSheet?.item)" @close="controller.closeSheet">
            <template v-if="shownSheet?.item" #title>
                <span class="flex items-center gap-3">
                    <Icon :name="fileIcon(shownSheet.item)" class="h-7 w-7 shrink-0" :class="shownSheet.item.type === 'folder' ? 'text-cape-primary-500' : 'text-cape-neutral-400'" />
                    <span class="min-w-0">
                        <span class="block break-words text-base font-semibold text-cape-neutral-900 dark:text-white">{{ shownSheet.item.name }}</span>
                        <span class="block text-xs tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ itemFacts(shownSheet.item) }}</span>
                    </span>
                </span>
            </template>
            <SheetMenu :entries="sheetEntries" @run="controller.runSheetEntry" />
        </Sheet>
        <Sheet :open="sheetKind === 'places'" :title="t('Go to')" body-class="px-0" @close="controller.closeSheet">
            <FolderTree
                size="lg"
                :volumes="view.volumes"
                :current-volume="view.currentVolume"
                :current-id="view.contents.folderId"
                :path="view.contents.path"
                :trash-volume="view.trashVolume"
                @open="controller.goTo"
                @open-trash="controller.goToTrash"
            />
        </Sheet>
        <Sheet :open="sheetKind === 'details'" :title="sheetTitle" full divided :close-label="t('Close')" body-class="p-0" @close="controller.closeSheet">
            <InfoPanel
                v-if="shownSheet?.kind === 'details'"
                :can-write="view.canWrite"
                :items="detailItems"
                :folder-name="view.folderName"
                :folder-item-count="view.totalCount"
                :location="view.location"
                :version="view.infoVersion"
                :endpoints="endpoints"
                @changed="controller.fileChanged"
                @quick-look="controller.openQuickLook"
            />
        </Sheet>
        <ContextMenu :position="menu?.position ?? null" :entries="menuEntries" @close="controller.closeMenu" />
        <MoveModal :open="view.moving.length > 0" :items="view.moving" :folders-url="endpoints.folders" :current-volume="view.currentVolume" :error="messages.moveError(view.moveError)" :busy="view.busy" @close="controller.closeMove" @submit="controller.submitMove" />
        <QuickLook :file="view.quickLookOpen ? view.singleFile : null" @close="controller.closeQuickLook" />
        <ShortcutsHelp :open="view.helpOpen" @close="controller.closeHelp" />

        <ConfirmHost />
        <ToastHost />
    </div>
</template>
