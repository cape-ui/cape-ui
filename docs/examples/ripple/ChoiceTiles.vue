<script setup>
import { ref } from 'vue';
import { vRipple } from '@cape-ui/cape-ui/vue';

const plans = [
    { key: 'solo', name: 'Solo', price: '€ 9', detail: '1 seat, 5 projects' },
    { key: 'studio', name: 'Studio', price: '€ 29', detail: '8 seats, 40 projects' },
    { key: 'agency', name: 'Agency', price: '€ 79', detail: '30 seats, unlimited projects' },
];

const chosen = ref('studio');
</script>

<template>
    <div class="grid gap-3 sm:grid-cols-3">
        <button
            v-for="plan in plans"
            :key="plan.key"
            v-ripple
            type="button"
            :aria-pressed="chosen === plan.key"
            class="rounded-cape-card p-4 text-left ring-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cape-primary-500"
            :class="chosen === plan.key
                ? 'bg-cape-primary-50 text-cape-primary-700 ring-cape-primary-500 dark:bg-cape-primary-500/10 dark:text-cape-primary-200 dark:ring-cape-primary-400'
                : 'text-cape-neutral-500 ring-cape-neutral-200 hover:bg-cape-neutral-50 dark:text-cape-neutral-400 dark:ring-white/10 dark:hover:bg-white/5'"
            @click="chosen = plan.key"
        >
            <span class="block text-sm font-semibold text-cape-neutral-900 dark:text-white">{{ plan.name }}</span>
            <span class="mt-1 block text-lg font-semibold tabular-nums text-cape-neutral-900 dark:text-white">{{ plan.price }}<span class="text-sm font-normal"> / month</span></span>
            <span class="mt-1 block text-sm">{{ plan.detail }}</span>
        </button>
    </div>
</template>
