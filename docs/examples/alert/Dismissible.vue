<script setup>
import { ref } from 'vue';
import { Alert, Button } from '@cape-ui/cape-ui/vue';

const visible = ref(true);
</script>

<template>
    <div class="max-w-lg">
        <Alert
            v-if="visible"
            title="Planned maintenance on Sunday"
            description="Exports are unavailable between 02:00 and 03:30. Everything else keeps working."
            close-label="Dismiss"
            @close="visible = false"
        />
        <Button v-else variant="secondary" size="sm" @click="visible = true">Show the notice again</Button>
    </div>
</template>
