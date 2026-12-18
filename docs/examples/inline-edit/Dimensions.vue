<script setup>
import { ref } from 'vue';
import { InlineEdit } from '@cape-ui/cape-ui/vue';

const parts = [
    { key: 'length', label: 'Length', placeholder: 'L' },
    { key: 'width', label: 'Width', placeholder: 'W' },
    { key: 'height', label: 'Height', placeholder: 'H' },
];

const size = ref({ length: 60, width: 40, height: 25 });
const saving = ref(false);
const error = ref('');

async function save(next) {
    saving.value = true;
    error.value = '';
    await new Promise((resolve) => setTimeout(resolve, 800));

    if (Object.values(next).some((side) => side === null)) {
        error.value = 'All three sides are needed.';
    } else if (Math.max(...Object.values(next)) > 120) {
        error.value = 'No side of a parcel may be longer than 120 cm.';
    } else {
        size.value = next;
    }

    saving.value = false;
}
</script>

<template>
    <div class="flex min-h-8 max-w-lg items-center gap-3 text-sm">
        <span class="w-24 shrink-0 text-cape-neutral-500 dark:text-cape-neutral-400">Parcel size</span>
        <InlineEdit :value="size" type="integer" :parts="parts" separator="×" suffix="cm" show-previous label="Edit parcel size" :saving="saving" :error="error" @save="save" @cancel="error = ''">
            <template #previous="{ value }">
                <span class="text-xs tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">was {{ value.length }} × {{ value.width }} × {{ value.height }} cm</span>
            </template>
        </InlineEdit>
    </div>
</template>
