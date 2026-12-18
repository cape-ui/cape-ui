<script setup>
import { Icon, NumberField, provideIcons } from '@cape-ui/cape-ui/vue';
import { ref } from 'vue';

provideIcons({
    'cape:solid:x-mark': { box: '0 0 24 24', stroke: 2, html: '<path data-own="x-mark" d="M6 6l12 12M18 6 6 18" />' },
    'cape:solid:plus': { box: '0 0 24 24', stroke: 2, html: '<path data-own="plus" d="M12 5v14M5 12h14" />' },
});

const amount = ref(2);
const showsUnknown = new URLSearchParams(window.location.search).has('unknown-icons');
</script>

<template>
    <div id="icon-override" class="flex items-center gap-3">
        <Icon name="cape:solid:x-mark" class="h-5 w-5" />
        <Icon name="cape:solid:minus" class="h-5 w-5" />
        <template v-if="showsUnknown">
            <Icon name="cape:solid:no-such-glyph" class="h-5 w-5" />
            <Icon name="no-such-icon" class="h-5 w-5" />
        </template>
        <NumberField v-model="amount" stepper class="w-40" />
    </div>
</template>
