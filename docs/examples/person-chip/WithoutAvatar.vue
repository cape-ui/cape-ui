<script setup>
import { Avatar, PersonChip } from '@cape-ui/cape-ui/vue';

const face = (colour) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="${colour}"/><circle cx="20" cy="16" r="7" fill="#fff"/><ellipse cx="20" cy="38" rx="13" ry="11" fill="#fff"/></svg>`)}`;
</script>

<template>
    <div class="space-y-5">
        <div class="flex flex-wrap items-center gap-2 text-sm text-cape-neutral-700 dark:text-cape-neutral-300">
            Reviewed by
            <PersonChip name="Aurélie Fontaine" :image="face('#0d9488')" />
            <PersonChip name="Dmitri Volkov" :image="face('#7c3aed')" />
            <PersonChip name="Hana Sato" />
        </div>
        <div class="flex items-center gap-3">
            <Avatar name="Aurélie Fontaine" :src="face('#0d9488')" size="lg" />
            <div class="text-sm text-cape-neutral-700 dark:text-cape-neutral-300">
                <div>Approved the quarterly report on 3 March</div>
                <PersonChip name="Aurélie Fontaine" :avatar="false" />
            </div>
        </div>
    </div>
</template>
