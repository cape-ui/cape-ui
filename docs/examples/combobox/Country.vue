<script setup>
import { ref } from 'vue';
import { Combobox, FormField } from '@cape-ui/cape-ui/vue';

const countries = {
    AT: 'Austria', BE: 'Belgium', BG: 'Bulgaria', HR: 'Croatia', CZ: 'Czechia', DK: 'Denmark',
    EE: 'Estonia', FI: 'Finland', FR: 'France', DE: 'Germany', GR: 'Greece', HU: 'Hungary',
    IE: 'Ireland', IT: 'Italy', LV: 'Latvia', LT: 'Lithuania', LU: 'Luxembourg', NL: 'Netherlands',
    NO: 'Norway', PL: 'Poland', PT: 'Portugal', RO: 'Romania', SK: 'Slovakia', SI: 'Slovenia',
    ES: 'Spain', SE: 'Sweden', CH: 'Switzerland',
};

const country = ref('');
</script>

<template>
    <div class="max-w-xs">
        <FormField label="Country" description="Where should we send the parcel?">
            <Combobox v-model="country" :options="countries" empty-value="" placeholder="Choose a country" search-placeholder="Search countries…" all-label="No country" />
        </FormField>
        <p class="mt-3 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">
            {{ country ? `Delivery address in ${countries[country]} (${country})` : 'No country chosen yet' }}
        </p>
    </div>
</template>
