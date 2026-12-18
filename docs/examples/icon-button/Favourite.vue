<script setup>
import { ref } from 'vue';
import { Icon, IconButton } from '@cape-ui/cape-ui/vue';

const recipes = ref([
    { name: 'Smoked beetroot soup', minutes: 35, starred: true },
    { name: 'Barley risotto with chard', minutes: 50, starred: false },
    { name: 'Plum and cardamom galette', minutes: 75, starred: false },
]);
</script>

<template>
    <div class="space-y-1">
        <div v-for="recipe in recipes" :key="recipe.name" class="flex items-center gap-3">
            <IconButton
                :label="recipe.starred ? 'Remove from favourites' : 'Add to favourites'"
                :variant="recipe.starred ? 'active' : 'quiet'"
                :aria-pressed="recipe.starred"
                @click="recipe.starred = !recipe.starred"
            >
                <Icon name="cape:solid:star" />
            </IconButton>
            <span class="flex-1 text-sm text-cape-neutral-900 dark:text-white">{{ recipe.name }}</span>
            <span class="text-sm tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ recipe.minutes }} min</span>
        </div>
    </div>
</template>
