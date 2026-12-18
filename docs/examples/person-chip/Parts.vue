<script setup>
import { PersonChip } from '@cape-ui/cape-ui/vue';

const face = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#0d9488"/><circle cx="20" cy="16" r="7" fill="#fff"/><ellipse cx="20" cy="38" rx="13" ry="11" fill="#fff"/></svg>')}`;
</script>

<template>
    <div class="flex flex-wrap items-start gap-x-8 gap-y-4">
        <Named name="name"><PersonChip name="Aurélie Fontaine" /></Named>
        <Named name="image"><PersonChip name="Aurélie Fontaine" :image="face" /></Named>
        <Named name="avatar" off><PersonChip name="Aurélie Fontaine" :avatar="false" /></Named>
    </div>
</template>
