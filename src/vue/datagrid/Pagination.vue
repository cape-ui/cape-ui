<script setup>
import Icon from '../icons/Icon.vue';
import Combobox from '../selects/Combobox.vue';
import SelectMenu from '../selects/SelectMenu.vue';
import { computed } from 'vue';
import { vRipple } from '../directives/ripple.js';
import { createPagination, pageChoices } from '../../core/datagrid/pagination.js';
import { useController } from '../composables/useController.js';
import { useTranslator } from '../context/translator.js';

const props = defineProps({
    /** The state of the list: `paginated`, `page`, `lastPage`, `total`, `from` and `to`. Without `paginated` the bar is not drawn. */
    meta: { type: Object, required: true },
    /** How many rows a page holds, shown as the current choice. */
    perPage: { type: [Number, String], required: true },
    /** The page sizes offered. */
    perPageOptions: { type: Array, default: () => [5, 10, 30, 50, 100, 200] },
    /** How many page numbers are on show. The row keeps its width as you page through. */
    pageCount: { type: Number, default: 7 },
    /** How many page numbers stay where the bar itself is narrow, such as on a phone or in a small card. */
    narrowPageCount: { type: Number, default: 5 },
    /** Tighter, for the floating bar — there it is a passenger, not the furniture. */
    compact: { type: Boolean, default: false },
    /** While a page is on its way, the button that asked for it says so. */
    loading: { type: Boolean, default: false },
    /**
     * Where a page change takes the reader. The bar does not know what it turns the pages of,
     * so it stays put unless told: an element brings its top edge back on screen when it has
     * scrolled out above, `'page'` goes to the top of the window.
     */
    scroll: { type: [String, Object, Boolean], default: false },
});

const emit = defineEmits([
    /** A page was asked for, by number, arrow or the jump to a page. Carries the page number. */
    'page-change',
    /** A page size was picked. Carries the chosen number of rows. */
    'per-page-change',
]);

const { t, locale } = useTranslator();

const { controller, view } = useController(createPagination, {
    read: () => props,
    emit,
    elements: { scrollTarget: () => props.scroll?.$el ?? props.scroll },
});

const currentPage = computed(() => view.value.currentPage);
const lastPage = computed(() => view.value.lastPage);
const totalLabel = computed(() => view.value.total.toLocaleString(locale));

const pageOptions = computed(() => pageChoices(lastPage.value));

// The floating bar is as wide as its content, so it cannot be asked for its width and goes by the window.
const look = computed(() => (props.compact
    ? {
        arrow: 'h-cape-control-sm w-cape-control-sm max-sm:h-cape-control-xs max-sm:w-cape-control-xs',
        number: 'h-cape-control-sm min-w-cape-control-sm px-2 text-xs max-sm:h-cape-control-xs max-sm:min-w-cape-control-xs max-sm:px-1.5',
        numbers: 'gap-1.5 max-sm:gap-1',
        stepper: 'gap-4 max-sm:gap-2',
        icon: 'h-4 w-4 max-sm:h-3.5 max-sm:w-3.5',
        far: 'max-sm:hidden',
        outermost: '',
    }
    : {
        arrow: 'h-cape-control w-cape-control @max-[30rem]/pagination:h-cape-control-xs @max-[30rem]/pagination:w-cape-control-xs',
        number: 'h-cape-control min-w-cape-control px-2.5 text-sm @max-[30rem]/pagination:h-cape-control-xs @max-[30rem]/pagination:min-w-cape-control-xs @max-[30rem]/pagination:px-1.5 @max-[30rem]/pagination:text-xs',
        numbers: 'gap-1.5 @max-[30rem]/pagination:gap-1',
        stepper: 'gap-4 @max-[30rem]/pagination:gap-2 @min-[60rem]/pagination:gap-6',
        icon: 'h-4 w-4 @max-[30rem]/pagination:h-3.5 @max-[30rem]/pagination:w-3.5',
        far: '@max-[30rem]/pagination:hidden',
        outermost: '@max-[18rem]/pagination:hidden',
    }));

const perPageChoices = computed(() => props.perPageOptions.map((count) => ({ value: count, label: `${count} / ${t('page')}` })));
</script>

<template>
    <!--
        The bar lays itself out by its own width, not by that of the window: beside a sidebar or
        in a small card it has less room than the window says. With room the three parts are a
        grid, so the stepper sits in the middle of the row no matter how wide the text beside it
        is; with less the stepper takes a row of its own. The floating bar is only as wide as its
        content, where equal outer columns would stretch the narrower side into a gap, so there
        the parts simply line up.
    -->
    <div
        v-if="meta.paginated"
        class="cape-pagination border-t border-cape-neutral-200 px-4 dark:border-white/10"
        :class="compact ? 'py-2' : 'w-full py-3 @container/pagination'"
    >
        <div
            class="items-center"
            :class="compact
                ? 'flex flex-wrap justify-center gap-x-5 gap-y-2'
                : 'grid grid-cols-[1fr_auto] gap-x-3 gap-y-4 @min-[53rem]/pagination:grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)]'"
        >
            <!-- Left: range + items per page -->
            <div class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-cape-neutral-500 dark:text-cape-neutral-400" :class="compact ? '' : 'order-1'">
                <span v-if="meta.total" class="whitespace-nowrap tabular-nums">{{ meta.from }} – {{ meta.to }} {{ t('of') }} {{ totalLabel }}</span>
                <SelectMenu
                    :model-value="Number(perPage)"
                    :options="perPageChoices"
                    size="sm"
                    :clearable="false"
                    :clear-option="false"
                    :menu-min-width="128"
                    :aria-label="t('Per page')"
                    class="cape-pagination__per-page"
                    @update:model-value="emit('per-page-change', $event)"
                />
            </div>

            <!-- Center: stepper. The arrows keep their distance from the numbers — same shape and
                 size, so without the gap they get hit by mistake when paging without looking. -->
            <div
                class="flex items-center justify-center"
                :class="[look.stepper, compact ? '' : 'order-3 col-span-2 @min-[53rem]/pagination:order-2 @min-[53rem]/pagination:col-span-1']"
            >
                <div class="flex items-center">
                    <button
                        type="button"
                        :disabled="currentPage <= 1"
                        v-ripple
                        @click="controller.goToPage(1)"
                        :aria-label="t('First page')"
                        :class="[look.arrow, look.outermost]"
                        class="cape-pagination__arrow relative flex items-center justify-center overflow-hidden rounded-[var(--radius-cape-pagination,var(--radius-cape-control))] text-cape-neutral-600 transition-colors hover:bg-cape-neutral-100 active:bg-cape-neutral-200 disabled:opacity-40 disabled:hover:bg-transparent disabled:active:bg-transparent dark:text-cape-neutral-300 dark:hover:bg-white/10 dark:active:bg-white/20"
                    >
                        <Icon name="cape:outline:first-page" :class="look.icon" />
                    </button>

                    <button
                        type="button"
                        :disabled="currentPage <= 1"
                        v-ripple
                        @click="controller.goToPage(currentPage - 1)"
                        :aria-label="t('Previous')"
                        :class="look.arrow"
                        class="cape-pagination__arrow relative flex items-center justify-center overflow-hidden rounded-[var(--radius-cape-pagination,var(--radius-cape-control))] text-cape-neutral-600 transition-colors hover:bg-cape-neutral-100 active:bg-cape-neutral-200 disabled:opacity-40 disabled:hover:bg-transparent disabled:active:bg-transparent dark:text-cape-neutral-300 dark:hover:bg-white/10 dark:active:bg-white/20"
                    >
                        <Icon name="cape:outline:chevron-left" :class="look.icon" />
                    </button>
                </div>

                <div class="flex items-center" :class="look.numbers">
                    <button
                        v-for="p in view.pages"
                        :key="p"
                        type="button"
                        v-ripple
                        @click="controller.goToPage(p)"
                        :data-state="p === currentPage ? 'active' : undefined"
                        class="cape-pagination__number relative flex items-center justify-center overflow-hidden rounded-[var(--radius-cape-pagination,var(--radius-cape-control))] font-medium tabular-nums ring-1 ring-inset transition-colors"
                        :class="[
                            look.number,
                            view.narrowPages.includes(p) ? '' : look.far,
                            p === currentPage
                                ? 'bg-cape-primary-600 text-white ring-cape-primary-600 hover:bg-cape-primary-500 active:bg-cape-primary-700'
                                : 'text-cape-neutral-600 ring-cape-neutral-200 hover:bg-cape-neutral-50 active:bg-cape-neutral-200 dark:text-cape-neutral-300 dark:ring-white/10 dark:hover:bg-white/5 dark:active:bg-white/15',
                        ]"
                    >
                        <Icon name="cape:outline:spinner-ring" v-if="loading && view.pendingPage === p" class="animate-spin" :class="compact ? 'h-3 w-3' : 'h-3.5 w-3.5'" />
                        <template v-else>{{ p }}</template>
                    </button>
                </div>

                <div class="flex items-center">
                    <button
                        type="button"
                        :disabled="currentPage >= lastPage"
                        v-ripple
                        @click="controller.goToPage(currentPage + 1)"
                        :aria-label="t('Next')"
                        :class="look.arrow"
                        class="cape-pagination__arrow relative flex items-center justify-center overflow-hidden rounded-[var(--radius-cape-pagination,var(--radius-cape-control))] text-cape-neutral-600 transition-colors hover:bg-cape-neutral-100 active:bg-cape-neutral-200 disabled:opacity-40 disabled:hover:bg-transparent disabled:active:bg-transparent dark:text-cape-neutral-300 dark:hover:bg-white/10 dark:active:bg-white/20"
                    >
                        <Icon name="cape:outline:chevron-right" :class="look.icon" />
                    </button>

                    <button
                        type="button"
                        :disabled="currentPage >= lastPage"
                        v-ripple
                        @click="controller.goToPage(lastPage)"
                        :aria-label="t('Last page')"
                        :class="[look.arrow, look.outermost]"
                        class="cape-pagination__arrow relative flex items-center justify-center overflow-hidden rounded-[var(--radius-cape-pagination,var(--radius-cape-control))] text-cape-neutral-600 transition-colors hover:bg-cape-neutral-100 active:bg-cape-neutral-200 disabled:opacity-40 disabled:hover:bg-transparent disabled:active:bg-transparent dark:text-cape-neutral-300 dark:hover:bg-white/10 dark:active:bg-white/20"
                    >
                        <Icon name="cape:outline:last-page" :class="look.icon" />
                    </button>
                </div>
            </div>

            <!-- Right: jump to page -->
            <div
                class="flex min-w-0 items-center gap-1.5 whitespace-nowrap text-xs text-cape-neutral-500 dark:text-cape-neutral-400"
                :class="compact ? '' : 'order-2 justify-end @min-[53rem]/pagination:order-3'"
            >
                <span>{{ t('Page') }}</span>
                <Combobox
                    :model-value="currentPage"
                    :options="pageOptions"
                    size="sm"
                    :searchable="lastPage > 12"
                    :search-placeholder="t('Page')"
                    :clearable="false"
                    :clear-option="false"
                    :max-options="0"
                    :menu-min-width="96"
                    :aria-label="t('Page')"
                    class="cape-pagination__page tabular-nums"
                    @update:model-value="controller.goToPage(Number($event))"
                />
                <span class="tabular-nums">/ {{ lastPage }}</span>
            </div>
        </div>
    </div>
</template>
