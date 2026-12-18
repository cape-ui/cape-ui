<script setup>
import { ref } from 'vue';
import { Button, SearchInput } from '@cape-ui/cape-ui/vue';

const code = ref('');
const field = ref(null);
const parcels = ref(['PX-20417', 'PX-20388']);

function add() {
    const scanned = code.value.trim().toUpperCase();

    if (scanned && !parcels.value.includes(scanned)) {
        parcels.value = [scanned, ...parcels.value];
    }
}

function restart() {
    parcels.value = [];
    code.value = '';
    field.value.focus();
}
</script>

<template>
    <div class="space-y-3">
        <div class="flex items-center gap-3">
            <SearchInput ref="field" v-model="code" placeholder="Scan or type a parcel code, then Enter" clear-label="Clear code" @keydown.enter="add" @clear="code = ''" />
            <Button variant="secondary" @click="restart">New pallet</Button>
        </div>
        <div class="text-sm text-cape-neutral-600 dark:text-cape-neutral-300">
            {{ parcels.length }} parcels on this pallet<span v-if="parcels.length">: </span>
            <span class="tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ parcels.join(', ') }}</span>
        </div>
    </div>
</template>
