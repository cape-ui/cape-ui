<script setup>
import { reactive, ref } from 'vue';
import { ALL_GROUPS, createGlobalSearch } from '../../core/search/globalSearch.js';
import { useController } from '../composables/useController.js';
import { useHttpClient } from '../context/http.js';
import { useNavigator } from '../context/navigator.js';
import { useTranslator } from '../context/translator.js';
import Button from '../actions/Button.vue';
import Modal from '../overlays/Modal.vue';
import Tabs from '../display/Tabs.vue';
import TextField from '../forms/TextField.vue';
import { provideIcons, useIcons } from '../icons/icons.js';
import SearchResults from './SearchResults.vue';
import SearchTips from './SearchTips.vue';
import SearchTrigger from './SearchTrigger.vue';

const props = defineProps({
    /** The address that answers a search. It is called with `?q=` and the term, and with an empty term for tips and recent hits. */
    searchUrl: { type: String, required: true },
    /** Set, recent hits are kept on the server: each visited hit is posted here. Unset, they are kept in this browser. */
    recentUrl: { type: String, default: null },
    /** The name recent hits are stored under in the browser, one per person or application where several share it. Not used with `recentUrl`. */
    recentKey: { type: String, default: 'cape-ui.search.recent' },
    /** How many recent hits are kept. */
    recentLimit: { type: Number, default: 8 },
    /** Icons for hits, by the name a hit carries in `icon`. They add to the app's icon set; the server can send more with each answer. */
    icons: { type: Object, default: () => ({}) },
    /** The key that opens the search together with Cmd or Ctrl. `false` leaves the keyboard alone, for a page with a second search or a shortcut of its own. */
    shortcut: { type: [String, Boolean], default: 'k' },
});

const { t } = useTranslator();
const http = useHttpClient();
const navigate = useNavigator();

const icons = reactive({ ...useIcons(), ...props.icons });
provideIcons(icons);

const inputFrame = ref(null);
const results = ref(null);

const { controller, view } = useController(createGlobalSearch, {
    read: () => props,
    words: () => ({ all: t('All'), recent: t('Recent') }),
    icons,
    http,
    navigate,
    elements: { input: () => inputFrame.value?.querySelector('input'), results: () => results.value },
});
</script>

<template>
    <div class="cape-global-search">
        <SearchTrigger :shortcut="view.shortcutHint" :label="t('Search')" @open="controller.open" />

        <Modal :open="view.isOpen" :title="t('Search')" size="md" align="top" :close-label="t('Close')" @close="controller.close">
            <div class="-mt-2 space-y-3">
                <div ref="inputFrame" class="relative">
                    <TextField
                        :class="{ 'pe-11': view.tips.length > 0 }"
                        :model-value="view.query"
                        @update:model-value="controller.setQuery"
                        size="lg"
                        autocomplete="off"
                        spellcheck="false"
                        enterkeyhint="search"
                        :placeholder="t('Search modules and records')"
                        :aria-label="t('Search')"
                        @keydown="controller.keydown"
                    />
                    <SearchTips v-if="view.tips.length > 0" class="absolute inset-0 flex items-center justify-end pe-1.5" :tips="view.tips" @pick="controller.applyTip" />
                </div>

                <Tabs v-if="view.showsTabs" :model-value="view.activeGroup" :items="view.tabs" @update:model-value="controller.selectGroup" />

                <div v-if="view.missingGroup" class="space-y-3 py-10 text-center">
                    <p class="text-sm text-cape-neutral-600 dark:text-cape-neutral-400">{{ t('No :group for ":query".', { group: view.missingGroup.label, query: view.term }) }}</p>
                    <Button v-if="view.total > 0" variant="secondary" @click="controller.selectGroup(ALL_GROUPS)">{{ t('Show all :count results', { count: view.total }) }}</Button>
                </div>

                <SearchResults
                    v-else
                    ref="results"
                    :groups="view.visibleGroups"
                    :active-index="view.activeIndex"
                    :query="view.term"
                    :is-loading="view.isLoading"
                    :has-error="view.hasError"
                    @visit="controller.visit"
                    @hover="controller.hover"
                    @retry="controller.retry"
                />
            </div>

            <template #footer>
                <div class="cape-global-search__hints flex items-center gap-4 text-xs text-cape-neutral-500 dark:text-cape-neutral-400">
                    <span><kbd class="font-sans">↑↓</kbd> {{ t('to navigate') }}</span>
                    <span v-if="view.showsTabs"><kbd class="font-sans">←→</kbd> {{ t('to filter') }}</span>
                    <span><kbd class="font-sans">↵</kbd> {{ t('to open') }}</span>
                    <span><kbd class="font-sans">esc</kbd> {{ t('to close') }}</span>
                </div>
            </template>
        </Modal>
    </div>
</template>

<style>
/* The last layer: these rules win over the utilities beside them and lose to a plain rule of the application. */
@layer theme, base, components, utilities, cape;

@layer cape {
    /* The footer holds nothing but keys, which a touch screen does not have. */
    @media (pointer: coarse) {
        .cape-modal__footer:has(> .cape-global-search__hints) {
            display: none;
        }
    }
}
</style>
