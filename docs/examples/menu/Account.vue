<script setup>
import { ref } from 'vue';
import { Avatar, Menu, MenuItem, MenuSeparator } from '@cape-ui/cape-ui/vue';

const last = ref('Nothing chosen yet');
</script>

<template>
    <div class="flex items-center gap-3">
        <Menu width="content" :min-width="240" label="Account">
            <template #trigger="{ toggle, open }">
                <button
                    type="button"
                    class="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 text-sm font-medium text-cape-neutral-900 ring-1 ring-cape-neutral-200 dark:text-cape-neutral-100 dark:ring-white/10"
                    :class="open ? 'bg-cape-neutral-100 dark:bg-white/10' : ''"
                    @click="toggle"
                >
                    <Avatar name="Ines Varga" size="sm" />
                    Ines Varga
                </button>
            </template>

            <MenuItem description="ines@pinecrest-labs.example" @click="last = 'Opened the profile'">Profile</MenuItem>
            <MenuItem description="Plan, seats and invoices" @click="last = 'Opened billing'">Billing</MenuItem>
            <MenuItem href="#api" target="_self" description="Opens the API section of this page">Documentation</MenuItem>
            <MenuItem disabled description="Only owners can switch">Switch workspace</MenuItem>
            <MenuSeparator />
            <MenuItem @click="last = 'Signed out'">Sign out</MenuItem>
        </Menu>
        <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ last }}</span>
    </div>
</template>
