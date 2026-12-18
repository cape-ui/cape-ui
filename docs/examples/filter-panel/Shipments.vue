<script setup>
import { computed, reactive } from 'vue';
import { Button, Combobox, FilterPanel, FormField, Icon, IconButton, NumberField, Switch, useFilterPanelDock } from '@cape-ui/cape-ui/vue';

const shipments = [
    { id: 'SH-7731', to: 'Bluebird Cycles, Utrecht', carrier: 'Kestrel Parcel', weight: 12, late: false },
    { id: 'SH-7732', to: 'Marlowe Ceramics, Bristol', carrier: 'Northway Freight', weight: 240, late: true },
    { id: 'SH-7733', to: 'Halden Outdoor, Bergen', carrier: 'Tidewater Express', weight: 38, late: false },
    { id: 'SH-7734', to: 'Pippin Toys, Ghent', carrier: 'Kestrel Parcel', weight: 6, late: true },
    { id: 'SH-7735', to: 'Quillon Optics, Graz', carrier: 'Northway Freight', weight: 96, late: false },
    { id: 'SH-7736', to: 'Tamarind Home, Lyon', carrier: 'Tidewater Express', weight: 154, late: true },
];

const CARRIERS = { 'Kestrel Parcel': 'Kestrel Parcel', 'Northway Freight': 'Northway Freight', 'Tidewater Express': 'Tidewater Express' };
const NONE = { carrier: '', minWeight: null, late: false };

const filters = reactive({ ...NONE });
const activeCount = computed(() => Object.keys(NONE).filter((key) => filters[key] !== NONE[key]).length);
const found = computed(() => shipments.filter((shipment) => (!filters.carrier || shipment.carrier === filters.carrier) && shipment.weight >= (filters.minWeight ?? 0) && (!filters.late || shipment.late)));

const { root, rootStyle, filtersOpen, panelRendered, docked, toggleFilters } = useFilterPanelDock('docs.shipments.filters', { baseWidth: 440, panelWidth: 288 });
</script>

<template>
    <div ref="root" :style="rootStyle" class="relative w-full">
        <div class="flex items-start gap-4">
            <div class="min-w-0 flex-1 overflow-hidden rounded-cape-card text-sm ring-1 ring-cape-neutral-200 dark:ring-white/10">
                <div class="flex items-center justify-between border-b border-cape-neutral-200 p-3 dark:border-white/10">
                    <span class="font-medium">{{ found.length }} of {{ shipments.length }} shipments</span>
                    <span class="flex items-center gap-1 tabular-nums text-cape-primary-600 dark:text-cape-primary-400">
                        {{ activeCount || '' }}
                        <IconButton label="Filters" size="lg" :variant="filtersOpen ? 'active' : 'quiet'" @click="toggleFilters"><Icon name="cape:solid:filter" /></IconButton>
                    </span>
                </div>
                <div v-for="shipment in found" :key="shipment.id" class="flex justify-between gap-3 border-t border-cape-neutral-100 px-3 py-2 first:border-t-0 dark:border-white/10">
                    <span><span class="font-medium">{{ shipment.id }}</span> · {{ shipment.to }}</span>
                    <span class="shrink-0 tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ shipment.weight }} kg</span>
                </div>
                <div v-if="found.length === 0" class="px-3 py-8 text-center text-cape-neutral-500 dark:text-cape-neutral-400">No shipment matches these filters.</div>
            </div>

            <FilterPanel v-if="panelRendered" v-show="filtersOpen" title="Filter shipments" class="w-72 shrink-0" :class="docked ? '' : 'absolute right-3 top-16 z-10 shadow-xl'" @close="toggleFilters">
                <div class="space-y-4">
                    <FormField label="Carrier">
                        <Combobox v-model="filters.carrier" :options="CARRIERS" empty-value="" placeholder="Any carrier" all-label="Any carrier" />
                    </FormField>
                    <FormField label="Weight from">
                        <NumberField v-model="filters.minWeight" :min="0" suffix="kg" />
                    </FormField>
                    <label class="flex items-center justify-between text-sm">Running late only <Switch v-model="filters.late" aria-label="Running late only" /></label>
                </div>
                <template #footer>
                    <Button variant="secondary" size="sm" :disabled="!activeCount" @click="Object.assign(filters, NONE)">Reset filters</Button>
                </template>
            </FilterPanel>
        </div>
    </div>
</template>
