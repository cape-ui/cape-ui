<script setup>
import { computed, reactive } from 'vue';
import { OptionStrip, ViewProfileMenu, useViewProfiles } from '@cape-ui/cape-ui/vue';
import { createViewsClient } from '../_support/views.js';

const DEFAULTS = { period: 'month', split: 'region', view: '' };
const PERIODS = [{ value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }, { value: 'quarter', label: 'Quarter' }];
const SPLITS = [{ value: 'region', label: 'By region' }, { value: 'product', label: 'By product line' }];
const REVENUE = { week: 18400, month: 76250, quarter: 231900 };
const PARTS = { region: ['North', 'Coast', 'Highlands'], product: ['Tents', 'Stoves', 'Lanterns'] };

const state = reactive({ ...DEFAULTS });

const views = useViewProfiles({
    state,
    defaults: DEFAULTS,
    keys: ['period', 'split'],
    storeUrl: '/api/reports/presets',
    profileUrl: '/api/reports/presets/__REF__',
    apply: () => {},
    http: createViewsClient(),
});

const LABELS = { menu: 'Presets', save: 'Save as preset', yours: 'Your presets', placeholder: 'Name this preset', reset: 'Back to the standard report', empty: 'No presets yet. Change the period or the split, then save it here.' };

const shares = computed(() => PARTS[state.split].map((name, index) => ({ name, amount: Math.round(REVENUE[state.period] * [0.46, 0.33, 0.21][index]) })));
</script>

<template>
    <div class="space-y-4">
        <div class="flex flex-wrap items-center gap-3">
            <OptionStrip v-model="state.period" variant="segmented" aria-label="Period" :options="PERIODS" />
            <OptionStrip v-model="state.split" variant="segmented" aria-label="Split" :options="SPLITS" />
            <ViewProfileMenu class="ml-auto" :profiles="views.profiles.value" :active="views.active.value" :changed="views.changed.value" :dirty="views.dirty.value" :busy="views.busy.value" :labels="LABELS" @apply="views.open" @reset="views.reset" @save="views.save" @update="views.replace" @rename="views.rename" @remove="views.remove" @set-default="views.setDefault(true)" @unset-default="views.setDefault(false)" />
        </div>
        <div class="grid grid-cols-3 gap-3">
            <div v-for="share in shares" :key="share.name" class="rounded-cape-card p-3 ring-1 ring-cape-neutral-200 dark:ring-white/10">
                <div class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ share.name }}</div>
                <div class="text-lg font-semibold tabular-nums">{{ share.amount.toLocaleString('en') }} €</div>
            </div>
        </div>
    </div>
</template>
