<script setup>
import { computed, unref } from 'vue';
import Button from '../actions/Button.vue';
import IconButton from '../actions/IconButton.vue';
import Icon from '../icons/Icon.vue';
import { useTranslator } from '../context/translator.js';

const props = defineProps({
    /** The selection whose rows are counted. */
    selection: { type: Object, required: true },
});

const { t } = useTranslator();

const count = computed(() => unref(props.selection.count));
const matched = computed(() => unref(props.selection.matched));
const offersMatching = computed(() => unref(props.selection.allOnPage) && unref(props.selection.canSelectMatching) && !unref(props.selection.isMatchingScope));
</script>

<template>
    <div class="flex w-full items-start gap-2 px-3 py-2">
        <div class="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            <span role="status" class="flex h-cape-control items-center text-sm font-medium tabular-nums text-cape-neutral-900 sm:mr-2 dark:text-white">{{ t(':count selected', { count }) }}</span>
            <Button v-if="offersMatching" variant="ghost" @click="selection.selectMatching()">{{ t('Select all :count', { count: matched }) }}</Button>
            <slot />
        </div>
        <Button variant="ghost" class="shrink-0 max-sm:hidden" @click="selection.clear()">{{ t('Clear selection') }}</Button>
        <span class="shrink-0 sm:hidden"><IconButton :label="t('Clear selection')" size="lg" @click="selection.clear()"><Icon name="cape:outline:x-mark" /></IconButton></span>
    </div>
</template>
