<script setup>
import { onMounted, ref, watch } from 'vue';
import { Button, Combobox, OptionStrip, Popover, Tooltip } from '@cape-ui/cape-ui/vue';
import IconSwatch from './IconSwatch.vue';
import { FLAVOURS, useCodeFlavour } from '../codeFlavour.js';
import { ACCENTS, RADIUS_LEVELS, accent, applyDesign, radius, readDesign } from '../design';

const trigger = ref(null);
const open = ref(false);
const framework = useCodeFlavour();
const frameworkNames = Object.fromEntries(FLAVOURS.map((entry) => [entry.value, entry.label]));

onMounted(() => {
    readDesign();
    applyDesign();
    watch([radius, accent], applyDesign);
});
</script>

<template>
    <span ref="trigger" class="inline-flex">
        <Button variant="primary" class="max-sm:w-9 max-sm:px-0" :aria-expanded="open" @click="open = !open">
            <template #icon><IconSwatch /></template>
            <span class="max-sm:sr-only">Configurator</span>
        </Button>
    </span>
    <Popover :anchor="trigger" :open="open" :width="320" @close="open = false">
        <div class="space-y-4 p-4" data-prose-reset>
            <p class="text-sm font-semibold text-cape-neutral-900 dark:text-cape-neutral-100">Configurator</p>
            <div class="space-y-2">
                <p class="text-xs font-medium text-cape-neutral-500 dark:text-cape-neutral-400">Framework</p>
                <OptionStrip v-if="FLAVOURS.length <= 3" v-model="framework" :options="FLAVOURS" variant="segmented" size="md" :marker="false" aria-label="Framework" />
                <Combobox v-else v-model="framework" :options="frameworkNames" :searchable="false" :clear-option="false" :clearable="false" aria-label="Framework" />
            </div>
            <div class="space-y-2">
                <p class="text-xs font-medium text-cape-neutral-500 dark:text-cape-neutral-400">Radius</p>
                <OptionStrip v-model="radius" :options="RADIUS_LEVELS" variant="segmented" size="md" :marker="false" aria-label="Radius" />
            </div>
            <div class="space-y-2">
                <p class="text-xs font-medium text-cape-neutral-500 dark:text-cape-neutral-400">Colour</p>
                <div role="radiogroup" aria-label="Colour" class="doc-design__swatches">
                    <Tooltip v-for="entry in ACCENTS" :key="entry.value" :text="entry.label">
                        <button
                            type="button"
                            role="radio"
                            class="doc-design__swatch"
                            :aria-label="entry.label"
                            :aria-checked="accent === entry.value"
                            :style="{ '--swatch': entry.color, '--swatch-dark': entry.colorDark }"
                            @click="accent = entry.value"
                        >
                            <span class="doc-design__dot"></span>
                        </button>
                    </Tooltip>
                </div>
            </div>
        </div>
    </Popover>
</template>
