<script setup>
import { ref } from 'vue';
import { Button, Card, TextField } from '@cape-ui/cape-ui/vue';

const shapes = ['sharp', 'compact', 'rounded', 'pill'];
const guest = ref('Ines Okafor');
</script>

<template>
    <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Named v-for="shape in shapes" :key="shape" :name="shape" wide>
            <Card :shape="shape">
                <div class="space-y-3">
                    <TextField v-model="guest" :aria-label="`Guest, ${shape}`" />
                    <Button variant="cta" full-width>Check in</Button>
                    <Button variant="secondary" full-width shape="pill">Print pass</Button>
                </div>
            </Card>
        </Named>
    </div>
</template>
