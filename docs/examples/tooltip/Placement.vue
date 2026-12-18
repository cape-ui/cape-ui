<script setup>
import { Button, Tooltip } from '@cape-ui/cape-ui/vue';
</script>

<template>
    <div class="flex flex-wrap items-start gap-x-6 gap-y-4">
        <Named v-for="placement in ['top', 'right', 'bottom', 'left']" :key="placement" :name="placement">
            <Tooltip :text="`Opens at the ${placement}`" :placement="placement"><Button variant="outlined">Hover</Button></Tooltip>
        </Named>
        <Named name="delay">
            <Tooltip text="Shows at once" :delay="0"><Button variant="outlined">Hover</Button></Tooltip>
        </Named>
    </div>
</template>
