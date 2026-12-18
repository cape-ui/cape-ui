<script setup>
import { ref } from 'vue';
import { Badge, Card, CardMedia } from '@cape-ui/cape-ui/vue';

const lamps = [
    { id: 'fjord', name: 'Fjord table lamp', price: '€ 89', stock: 'In stock', colours: 'from-sky-300 to-indigo-500' },
    { id: 'ember', name: 'Ember floor lamp', price: '€ 149', stock: 'In stock', colours: 'from-amber-300 to-rose-500' },
    { id: 'moss', name: 'Moss pendant', price: '€ 119', stock: '3 weeks', colours: 'from-emerald-300 to-teal-600' },
];
const chosen = ref('ember');
</script>

<template>
    <div class="grid max-w-2xl gap-4 sm:grid-cols-3">
        <Card v-for="lamp in lamps" :key="lamp.id" :label="lamp.name" :active="chosen === lamp.id" @click="chosen = lamp.id">
            <template #media>
                <CardMedia ratio="3 / 2">
                    <div class="h-full w-full bg-gradient-to-br" :class="lamp.colours"></div>
                </CardMedia>
            </template>
            <h4 class="text-sm font-medium text-cape-neutral-900 dark:text-cape-neutral-100">{{ lamp.name }}</h4>
            <div class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ lamp.price }}</div>
            <template #footer>
                <Badge :variant="lamp.stock === 'In stock' ? 'success' : 'neutral'">{{ lamp.stock }}</Badge>
            </template>
        </Card>
    </div>
</template>
