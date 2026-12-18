<script setup>
import { Skeleton } from '@cape-ui/cape-ui/vue';
</script>

<template>
    <div class="flex flex-wrap items-end gap-x-10 gap-y-6">
        <Named name="block"><Skeleton variant="block" :width="160" :height="48" /></Named>
        <Named name="text" class="w-56"><Skeleton variant="text" :lines="3" class="w-full" /></Named>
        <Named name="circle"><Skeleton variant="circle" :width="48" :height="48" /></Named>
    </div>
</template>
