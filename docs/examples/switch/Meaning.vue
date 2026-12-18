<script setup>
import { ref } from 'vue';
import { FormField, Switch } from '@cape-ui/cape-ui/vue';

const maintenance = ref(false);
const open = ref(true);
</script>

<template>
    <div class="grid max-w-xl gap-6 sm:grid-cols-2">
        <FormField variant="label" label="Maintenance mode" description="Visitors see a notice instead of the shop.">
            <div class="flex items-center gap-3">
                <Switch v-model="maintenance" variant="danger" />
                <span class="text-sm" :class="maintenance ? 'text-cape-danger-600 dark:text-cape-danger-400' : 'text-cape-neutral-500 dark:text-cape-neutral-400'">
                    {{ maintenance ? 'The shop is closed to visitors' : 'Off' }}
                </span>
            </div>
        </FormField>
        <FormField variant="label" label="Accepting orders" description="Switch off while you are away.">
            <div class="flex items-center gap-3">
                <Switch v-model="open" variant="success" />
                <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ open ? 'Orders come in' : 'Paused' }}</span>
            </div>
        </FormField>
    </div>
</template>
