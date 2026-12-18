<script setup>
import { computed, ref } from 'vue';
import { AppShell, Avatar, Badge, Breadcrumbs, NavTree, PageFooter } from '@cape-ui/cape-ui/vue';

const shipments = [
    { number: 'MF-20418', to: 'Brightwater Ceramics', pallets: 4, state: 'loading' },
    { number: 'MF-20419', to: 'Osk & Thistle Furniture', pallets: 11, state: 'loading' },
    { number: 'MF-20420', to: 'Calloway Seed Company', pallets: 2, state: 'on-the-road' },
    { number: 'MF-20421', to: 'Pendrell Instruments', pallets: 1, state: 'on-the-road' },
    { number: 'MF-20422', to: 'Harrowgate Paper Mill', pallets: 18, state: 'on-the-road' },
    { number: 'MF-20423', to: 'Lumen & Wren Lighting', pallets: 6, state: 'delivered' },
];

const count = (state) => String(shipments.filter((shipment) => shipment.state === state).length);

const groups = [
    {
        label: 'Dispatch',
        items: [
            { label: 'Loading', href: '#/loading', badge: count('loading') },
            { label: 'On the road', href: '#/on-the-road', badge: count('on-the-road') },
            { label: 'Delivered', href: '#/delivered' },
        ],
    },
    {
        label: 'Depot',
        items: [
            { label: 'Drivers', href: '#/drivers' },
            { label: 'Vehicles', href: '#/vehicles' },
        ],
    },
];

const current = ref('#/on-the-road');
const navigationOpen = ref(false);

const group = computed(() => groups.find((entry) => entry.items.some((item) => item.href === current.value)));
const page = computed(() => group.value.items.find((item) => item.href === current.value));
const rows = computed(() => shipments.filter((shipment) => `#/${shipment.state}` === current.value));

function open(item, event) {
    event.preventDefault();
    current.value = item.href;
    navigationOpen.value = false;
}
</script>

<template>
    <div class="shell-box relative h-[30rem] overflow-hidden rounded-cape-card ring-1 ring-cape-neutral-200 dark:ring-white/10">
        <div class="h-full overflow-y-auto">
            <AppShell v-model:navigation-open="navigationOpen">
                <template #header>
                    <div class="flex items-center gap-3">
                        <span class="font-semibold text-cape-neutral-950 dark:text-white">Marrowby Freight</span>
                        <Badge variant="neutral">Depot Halden</Badge>
                        <div class="ml-auto flex items-center gap-2 text-sm text-cape-neutral-600 dark:text-cape-neutral-300">
                            <span class="hidden sm:inline">Ines Varga</span>
                            <Avatar name="Ines Varga" size="sm" />
                        </div>
                    </div>
                </template>

                <template #sidebar>
                    <NavTree :groups="groups" :current="current" label="Back office" @navigate="open" />
                </template>

                <Breadcrumbs :items="[{ label: group.label }, { label: page.label }]" />
                <h4 class="mt-3 text-xl font-semibold text-cape-neutral-950 dark:text-white">{{ page.label }}</h4>

                <div v-if="rows.length" class="mt-4 divide-y divide-cape-neutral-200 dark:divide-white/10">
                    <div v-for="shipment in rows" :key="shipment.number" class="flex items-center gap-4 py-2.5 text-sm">
                        <span class="w-20 tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ shipment.number }}</span>
                        <span class="min-w-0 flex-1 truncate text-cape-neutral-900 dark:text-cape-neutral-100">{{ shipment.to }}</span>
                        <span class="tabular-nums text-cape-neutral-700 dark:text-cape-neutral-300">{{ shipment.pallets }} {{ shipment.pallets === 1 ? 'pallet' : 'pallets' }}</span>
                    </div>
                </div>
                <p v-else class="mt-4 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">Nothing to show under {{ page.label.toLowerCase() }} yet.</p>

                <template #footer>
                    <PageFooter>
                        Marrowby Freight back office
                        <template #end>Release 8.3</template>
                    </PageFooter>
                </template>
            </AppShell>
        </div>
    </div>
</template>

<style scoped>
.shell-box {
    transform: translateZ(0);
}

.shell-box :deep(.cape-app-shell) {
    min-height: 100%;
}

.shell-box :deep(.cape-app-shell__sidebar) {
    height: calc(30rem - 3.5rem);
}
</style>
