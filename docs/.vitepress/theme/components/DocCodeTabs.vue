<script setup>
import { computed, useSlots } from 'vue';
import { CodeBlock, OptionStrip } from '@cape-ui/cape-ui/vue';
import { FLAVOURS, SERVER_FLAVOURS, useCodeFlavour, useServerFlavour } from '../codeFlavour.js';

const props = defineProps({
    /** The language each tab's code is shown in, keyed by framework or server language; a missing key shows none. */
    languages: { type: Object, default: () => ({}) },
});

const slots = useSlots();
const onServer = SERVER_FLAVOURS.some((flavour) => slots[flavour.value]);
const chosen = onServer ? useServerFlavour() : useCodeFlavour();

const present = computed(() => (onServer ? SERVER_FLAVOURS : FLAVOURS).filter((flavour) => slots[flavour.value]));
const shown = computed(() => (present.value.some((flavour) => flavour.value === chosen.value) ? chosen.value : present.value[0]?.value));
</script>

<template>
    <div class="doc-code-tabs" data-prose-reset>
        <div v-if="present.length > 1" class="doc-code-tabs__flavours">
            <OptionStrip v-model="chosen" :options="present" variant="segmented" size="sm" aria-label="Code for" />
        </div>
        <CodeBlock v-for="flavour in present" v-show="flavour.value === shown" :key="flavour.value" :language="props.languages[flavour.value]">
            <slot :name="flavour.value" />
        </CodeBlock>
    </div>
</template>
