<script setup>
import { computed, ref } from 'vue';
import { NavTree } from '@cape-ui/cape-ui/vue';

const groups = [
    {
        label: 'Clinic',
        items: [
            { label: 'Appointments', href: '#/appointments' },
            { label: 'Patients', href: '#/patients' },
            { label: 'Prescriptions', href: '#/prescriptions' },
        ],
    },
    {
        label: 'Practice',
        items: [
            { label: 'Opening hours', href: '#/opening-hours' },
            { label: 'Staff rota', href: '#/staff-rota' },
        ],
    },
];

const current = ref('#/appointments');
const loading = ref(false);
const chosen = computed(() => groups.flatMap((group) => group.items).find((item) => item.href === current.value));

async function open(item, event) {
    event.preventDefault();
    if (loading.value || item.href === current.value) {
        return;
    }
    loading.value = true;
    await new Promise((resolve) => setTimeout(resolve, 500));
    current.value = item.href;
    loading.value = false;
}
</script>

<template>
    <div class="flex flex-wrap items-start gap-8">
        <NavTree :groups="groups" :current="current" class="w-64" @navigate="open" />
        <div class="min-w-48 flex-1 rounded-cape-card p-4 text-sm ring-1 ring-cape-neutral-200 dark:ring-white/10">
            <p class="font-semibold text-cape-neutral-950 dark:text-white">{{ loading ? 'Loading…' : chosen.label }}</p>
            <p class="mt-1 text-cape-neutral-500 dark:text-cape-neutral-400">The handler received the item <code>{{ chosen.href }}</code> and the click event, kept the browser from following the link and loaded the screen itself.</p>
        </div>
    </div>
</template>
