<script setup>
import { computed } from 'vue';
import { withBase } from 'vitepress';
import { Card, Icon } from '@cape-ui/cape-ui/vue';
import { useCodeFlavour } from '../codeFlavour.js';
import { FRAMEWORKS } from '../frameworks.js';

const props = defineProps({
    /** The topic, a key of `topics` in the framework list. */
    topic: { type: String, required: true },
});

const chosen = useCodeFlavour();
const guide = computed(() => FRAMEWORKS.find((framework) => framework.value === chosen.value).topics[props.topic]);
</script>

<template>
    <Card :href="withBase(guide.link)" class="doc-guide" data-prose-reset>
        <span class="flex items-center gap-4">
            <span class="min-w-0 flex-1">
                <span class="block text-sm font-semibold text-cape-neutral-900 dark:text-white">{{ guide.text }}</span>
                <span class="mt-1 block text-sm text-cape-neutral-600 dark:text-cape-neutral-300">{{ guide.note }}</span>
            </span>
            <Icon name="cape:solid:chevron-right" class="size-5 shrink-0 text-cape-neutral-400 dark:text-cape-neutral-500" />
        </span>
    </Card>
</template>
