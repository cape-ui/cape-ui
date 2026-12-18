<script setup>
import { OptionStrip } from '@cape-ui/cape-ui/vue';
import { FLAVOURS, useCodeFlavour } from '../codeFlavour.js';

const chosen = useCodeFlavour();
</script>

<template>
    <div class="doc-api">
        <div class="doc-api__framework" data-prose-reset>
            <OptionStrip v-model="chosen" :options="FLAVOURS" variant="segmented" size="sm" aria-label="Names for" />
        </div>
        <slot />
    </div>
</template>
