<script setup>
import { defineAsyncComponent, ref } from 'vue';
import { IconButton } from '@cape-ui/cape-ui/vue';
import DocCodeTabs from './DocCodeTabs.vue';
import IconCode from './IconCode.vue';
import { FRAMEWORKS } from '../frameworks.js';

const props = defineProps({
    /** Without a file the card shows what its `stage` slot holds. */
    file: { type: String, default: '' },
    anchor: { type: String, default: '' },
    title: { type: String, default: '' },
    hero: { type: Boolean, default: false },
});

const examples = import.meta.glob('../../../examples/**/*.vue');
const Example = props.file ? defineAsyncComponent(examples[`../../../examples/${props.file}.vue`]) : null;

// The prose examples style their own content, which a reset around them would switch off.
const resetsProse = !props.file.startsWith('prose/');

const codeOpen = ref(false);
const frameworkKeys = FRAMEWORKS.map((framework) => framework.value);
const languages = Object.fromEntries(FRAMEWORKS.map((framework) => [framework.value, framework.language]));
</script>

<template>
    <section class="doc-example" :data-hero="hero ? '' : null">
        <header v-if="!hero" class="doc-example__header" data-prose-reset>
            <div class="min-w-0">
                <h3 v-if="title" :id="`example-${(file || anchor).replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`" class="doc-example__title">{{ title }}</h3>
                <p v-if="$slots.description" class="doc-example__description"><slot name="description" /></p>
            </div>
        </header>
        <div class="doc-example__stage" :data-prose-reset="resetsProse ? '' : null">
            <slot v-if="!Example" name="stage" />
            <Example v-else />
        </div>
        <p v-if="hero && $slots.description" class="doc-example__caption" data-prose-reset><slot name="description" /></p>
        <div class="doc-example__toggle" data-prose-reset>
            <IconButton size="sm" :label="codeOpen ? 'Hide code' : 'Show code'" :aria-expanded="codeOpen" @click="codeOpen = !codeOpen">
                <IconCode class="size-4" />
            </IconButton>
        </div>
        <div v-show="codeOpen" class="doc-example__code" data-prose-reset>
            <DocCodeTabs :languages="languages">
                <template v-for="name in frameworkKeys.filter((key) => $slots[key])" :key="name" #[name]><slot :name="name" /></template>
            </DocCodeTabs>
        </div>
    </section>
</template>
