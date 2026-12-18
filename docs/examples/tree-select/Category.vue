<script setup>
import { ref } from 'vue';
import { FormField, TreeSelect } from '@cape-ui/cape-ui/vue';

const outline = [
    [0, 'Garden'], [1, 'Tools'], [2, 'Spades and forks'], [2, 'Pruning shears'], [2, 'Care and sharpening'],
    [1, 'Plants'], [2, 'Seeds'], [2, 'Bulbs'], [2, 'Care and fertiliser'],
    [0, 'Workshop'], [1, 'Hand tools'], [2, 'Hammers'], [2, 'Screwdrivers'], [2, 'Care and sharpening'],
    [1, 'Workwear'], [2, 'Gloves'], [2, 'Boots'],
];

const trail = [];
const categories = outline.map(([depth, name], index) => {
    trail.splice(depth, trail.length, name);
    const path = trail.join(' » ');

    return { id: path, name, path, depth, selectable: (outline[index + 1]?.[0] ?? 0) <= depth };
});

const category = ref('Garden » Tools » Pruning shears');
</script>

<template>
    <div class="max-w-md">
        <FormField label="Category" description="Bypass loppers, 60 cm">
            <TreeSelect
                v-model="category"
                :options="categories"
                clearable
                clear-label="No category"
                placeholder="Choose a category"
                search-placeholder="Search categories…"
                empty-label="No category matches"
                :count-label-for="(count) => `${count} categories`"
                hint-label="Enter picks, Esc closes"
            />
        </FormField>
        <p class="mt-3 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ category ? `Stored as “${category}”` : 'Not listed in the shop' }}</p>
    </div>
</template>
