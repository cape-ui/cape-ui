<script setup>
import { AppShell, PageFooter } from '@cape-ui/cape-ui/vue';

const facts = [
    { term: 'Issue', value: 'No. 41, winter' },
    { term: 'Written by', value: 'Teodor Lindqvist' },
    { term: 'Reading time', value: '6 minutes' },
];
</script>

<template>
    <div class="shell-box relative h-[24rem] overflow-hidden rounded-cape-card ring-1 ring-cape-neutral-200 dark:ring-white/10">
        <div class="h-full overflow-y-auto">
            <AppShell>
                <template #header>
                    <span class="font-semibold text-cape-neutral-950 dark:text-white">The Saltgrass Review</span>
                </template>

                <h4 class="text-xl font-semibold text-cape-neutral-950 dark:text-white">A winter on the ferry line</h4>
                <p v-for="part in 7" :key="part" class="mt-4 text-sm text-cape-neutral-600 dark:text-cape-neutral-400">
                    Part {{ part }}. The first boat leaves before the light does, and the crew of the Alma Reede know every post of the pier by the sound it makes against the hull.
                </p>

                <template #aside>
                    <dl class="flex flex-col gap-3 text-sm">
                        <div v-for="fact in facts" :key="fact.term">
                            <dt class="text-xs font-semibold uppercase tracking-wide text-cape-neutral-500 dark:text-cape-neutral-400">{{ fact.term }}</dt>
                            <dd class="text-cape-neutral-900 dark:text-cape-neutral-100">{{ fact.value }}</dd>
                        </div>
                    </dl>
                </template>

                <template #footer>
                    <PageFooter>The Saltgrass Review is printed four times a year.</PageFooter>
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
</style>
