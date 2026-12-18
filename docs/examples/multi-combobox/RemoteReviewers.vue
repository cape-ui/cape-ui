<script setup>
import { ref } from 'vue';
import { Button, FormField, MultiCombobox } from '@cape-ui/cape-ui/vue';

const staff = [
    { value: 11, label: 'Amara Lindqvist' },
    { value: 12, label: 'Bastien Okoro' },
    { value: 13, label: 'Cleo Varga' },
    { value: 14, label: 'Dario Mendel' },
    { value: 15, label: 'Edda Rasmussen' },
    { value: 16, label: 'Felix Amundsen' },
    { value: 17, label: 'Ines Kovalenko' },
    { value: 18, label: 'Jonah Whitlock' },
    { value: 19, label: 'Mirela Stan' },
    { value: 20, label: 'Tobias Engel' },
];

const team = staff.slice(0, 3);
const reviewers = ref([]);
const message = ref('Nobody asked yet');

async function searchStaff(query) {
    await new Promise((resolve) => setTimeout(resolve, 600));

    return staff.filter((person) => person.label.toLowerCase().includes(query.toLowerCase()));
}

function request() {
    message.value = reviewers.value.length ? `Review requested from ${reviewers.value.length} people` : 'Pick at least one reviewer';
}
</script>

<template>
    <div class="max-w-sm">
        <FormField label="Reviewers" description="Your team is listed first; type to search the whole company.">
            <MultiCombobox v-model="reviewers" :options="team" :fetch-options="searchStaff" placeholder="Choose reviewers" search-placeholder="Search people…" loading-label="Searching people…" all-label="Remove all reviewers" />
        </FormField>
        <div class="mt-3 flex items-center gap-3">
            <Button variant="primary" @click="request">Request review</Button>
            <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ message }}</span>
        </div>
    </div>
</template>
