<script setup>
import { computed, ref } from 'vue';
import { AppShell, NavTree, PageFooter } from '@cape-ui/cape-ui/vue';

const groups = [
    {
        label: 'Catalogue',
        items: [
            { label: 'Books', href: '#/books' },
            { label: 'Periodicals', href: '#/periodicals' },
            { label: 'Maps and charts', href: '#/maps' },
        ],
    },
    {
        label: 'Members',
        items: [
            { label: 'Loans', href: '#/loans' },
            { label: 'Reservations', href: '#/reservations' },
        ],
    },
];

const current = ref('#/books');
const navigationOpen = ref(false);
const title = computed(() => groups.flatMap((group) => group.items).find((item) => item.href === current.value).label);

function open(item, event) {
    event.preventDefault();
    current.value = item.href;
    navigationOpen.value = false;
}
</script>

<template>
    <div class="shell-box relative h-[26rem] overflow-hidden rounded-cape-card ring-1 ring-cape-neutral-200 dark:ring-white/10">
        <div class="h-full overflow-y-auto">
            <AppShell v-model:navigation-open="navigationOpen">
                <template #header>
                    <span class="font-semibold text-cape-neutral-950 dark:text-white">Fennick Public Library</span>
                </template>

                <template #sidebar>
                    <NavTree :groups="groups" :current="current" @navigate="open" />
                </template>

                <h4 class="text-xl font-semibold text-cape-neutral-950 dark:text-white">{{ title }}</h4>
                <p v-for="shelf in 9" :key="shelf" class="mt-4 text-sm text-cape-neutral-600 dark:text-cape-neutral-400">
                    Shelf {{ shelf }} of {{ title.toLowerCase() }}: the header stays in place while this column scrolls past it, and the navigation keeps its own position beside it.
                </p>

                <template #footer>
                    <PageFooter>
                        Fennick Public Library, Quay Street 4
                        <template #end>Open Tuesday to Saturday</template>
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
    height: calc(26rem - 3.5rem);
}
</style>
