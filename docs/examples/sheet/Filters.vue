<script setup>
import { computed, ref } from 'vue';
import { Button, Checkbox, FormField, OptionStrip, Sheet, Switch } from '@cape-ui/cape-ui/vue';

const empty = { status: 'all', carriers: [], delayed: false };
const applied = ref({ ...empty });
const draft = ref({ ...empty });
const open = ref(false);

const statuses = [
    { value: 'all', label: 'All' },
    { value: 'packed', label: 'Packed' },
    { value: 'shipped', label: 'Shipped' },
];
const carriers = ['Nordpost', 'Velox Freight', 'Kestrel Express'];

const count = computed(() => (applied.value.status !== 'all') + applied.value.carriers.length + applied.value.delayed);

function start() {
    draft.value = { ...applied.value, carriers: [...applied.value.carriers] };
    open.value = true;
}

function toggle(carrier, on) {
    draft.value.carriers = on ? [...draft.value.carriers, carrier] : draft.value.carriers.filter((entry) => entry !== carrier);
}

function apply(next) {
    applied.value = { ...next, carriers: [...next.carriers] };
    open.value = false;
}
</script>

<template>
    <div class="flex items-center gap-3">
        <Button variant="secondary" @click="start">Filter orders</Button>
        <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ count ? `${count} filters active` : 'No filters' }}</span>
    </div>

    <Sheet :open="open" side="right" title="Filter orders" close-label="Close" divided body-class="p-4" @close="open = false">
        <div class="flex flex-col gap-5">
            <FormField label="Status">
                <OptionStrip v-model="draft.status" :options="statuses" variant="segmented" aria-label="Status" />
            </FormField>
            <FormField label="Carrier">
                <div class="flex flex-col gap-2">
                    <label v-for="carrier in carriers" :key="carrier" class="flex items-center gap-2 text-sm text-cape-neutral-800 dark:text-cape-neutral-200">
                        <Checkbox :model-value="draft.carriers.includes(carrier)" @update:model-value="toggle(carrier, $event)" />
                        {{ carrier }}
                    </label>
                </div>
            </FormField>
            <label class="flex items-center justify-between gap-3 text-sm text-cape-neutral-800 dark:text-cape-neutral-200">
                Only delayed orders
                <Switch v-model="draft.delayed" aria-label="Only delayed orders" />
            </label>
        </div>

        <template #footer>
            <Button variant="ghost" @click="apply(empty)">Reset</Button>
            <Button variant="primary" class="ml-auto" @click="apply(draft)">Show results</Button>
        </template>
    </Sheet>
</template>
