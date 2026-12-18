<script setup>
import { ref } from 'vue';
import HomePage from '../../../src/blocks/vue/home/HomePage.vue';

const actions = [
    { label: 'Plan a first route', href: '#/routes/new', variant: 'cta' },
    { label: 'See how it works', href: '#/tour', variant: 'secondary' },
];

const features = [
    { title: 'Routes in minutes', details: 'Drop forty stops on the map and get an order that respects every opening hour.' },
    { title: 'Made for small fleets', details: 'Three vans or thirty: each driver gets a list on the phone, no scanner needed.' },
    { title: 'Proof at the door', details: 'A signature or a photo is stored with the stop and sent to the customer.' },
];

const chosen = ref('');

function follow(event) {
    const link = event.target.closest('a');
    if (link) {
        chosen.value = link.textContent.trim();
    }
}
</script>

<template>
    <div class="rounded-cape-card px-6 ring-1 ring-cape-neutral-200 dark:ring-white/10" @click="follow">
        <HomePage name="Wayfarer" tagline="Delivery rounds without the puzzle" description="An invented route planner for bakeries, florists and everyone else who delivers before breakfast." :actions="actions" :features="features">
            <template #image>
                <div class="flex size-44 items-center justify-center rounded-full bg-cape-primary-500/10 text-6xl font-bold text-cape-primary-600 dark:bg-cape-primary-500/15 dark:text-cape-primary-300">W</div>
            </template>
        </HomePage>
        <p class="pb-6 text-center text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ chosen ? `“${chosen}” would lead on from here.` : 'The buttons are links to the pages you name.' }}</p>
    </div>
</template>
