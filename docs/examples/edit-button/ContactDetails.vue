<script setup>
import { nextTick, ref } from 'vue';
import { EditButton, TextField } from '@cape-ui/cape-ui/vue';

const rows = ref([
    { key: 'email', label: 'Email', value: 'ilse.marchetti@northquay.example' },
    { key: 'phone', label: 'Phone', value: '+43 660 555 0142' },
    { key: 'office', label: 'Office', value: 'Pier 7, second floor' },
]);
const editing = ref('');
const draft = ref('');
const fields = ref({});

async function start(row) {
    draft.value = row.value;
    editing.value = row.key;
    await nextTick();
    fields.value[row.key]?.select();
}

function save(row) {
    row.value = draft.value.trim() || row.value;
    editing.value = '';
}
</script>

<template>
    <dl class="divide-y divide-cape-neutral-200 dark:divide-white/10">
        <div v-for="row in rows" :key="row.key" class="group/edit flex h-11 items-center gap-3">
            <dt class="w-20 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ row.label }}</dt>
            <dd class="flex min-w-0 flex-1 items-center gap-1.5 text-sm text-cape-neutral-900 dark:text-white">
                <TextField
                    v-if="editing === row.key"
                    :ref="(el) => (fields[row.key] = el)"
                    v-model="draft"
                    size="sm"
                    class="w-full max-w-xs"
                    :aria-label="row.label"
                    @keydown.enter="save(row)"
                    @keydown.esc="editing = ''"
                    @blur="save(row)"
                />
                <template v-else>
                    <span class="truncate">{{ row.value }}</span>
                    <EditButton :label="`Edit ${row.label.toLowerCase()}`" size="md" @click="start(row)" />
                </template>
            </dd>
        </div>
    </dl>
</template>
