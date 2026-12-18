<script setup>
import { ref } from 'vue';
import { Avatar, SwipeRow, SwipeSlide } from '@cape-ui/cape-ui/vue';

const reviews = [
    { name: 'Margit Sørensen', place: 'Guest in cabin 4', text: 'Woke up to fog over the lake and a basket of warm rolls at the door. We stayed two days longer than planned.' },
    { name: 'Teodor Albu', place: 'Guest in the boathouse', text: 'The sauna is fifty steps from the water. The hosts lent us a canoe and a map with their favourite island marked.' },
    { name: 'Priya Raman', place: 'Guest in cabin 1', text: 'Quiet, warm and well kept. The wood stove was laid ready when we arrived after dark.' },
];
const row = ref(null);
</script>

<template>
    <div class="max-w-sm">
        <SwipeRow ref="row" always>
            <SwipeSlide v-for="review in reviews" :key="review.name" class="rounded-cape-card bg-white p-4 ring-1 ring-cape-neutral-200 dark:bg-cape-neutral-900 dark:ring-white/10">
                <div class="text-sm text-cape-neutral-700 dark:text-cape-neutral-300">“{{ review.text }}”</div>
                <div class="mt-3 flex items-center gap-2">
                    <Avatar :name="review.name" size="sm" />
                    <div class="text-xs">
                        <div class="font-medium text-cape-neutral-900 dark:text-cape-neutral-100">{{ review.name }}</div>
                        <div class="text-cape-neutral-500 dark:text-cape-neutral-400">{{ review.place }}</div>
                    </div>
                </div>
            </SwipeSlide>
        </SwipeRow>
        <div class="mt-2 text-center text-xs text-cape-neutral-500 dark:text-cape-neutral-400">Review {{ (row?.active ?? 0) + 1 }} of {{ row?.slides || reviews.length }}</div>
    </div>
</template>
