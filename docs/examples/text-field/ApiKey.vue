<script setup>
import { ref } from 'vue';
import { Button, FormField, Icon, IconButton, TextField } from '@cape-ui/cape-ui/vue';

const key = ref('qb_live_7f3a91c2e84d4b06a5d2');
const shown = ref(false);
const rolling = ref(false);

async function roll() {
    rolling.value = true;
    await new Promise((resolve) => setTimeout(resolve, 900));
    key.value = `qb_live_${Math.random().toString(16).slice(2, 12)}${Math.random().toString(16).slice(2, 12)}`;
    rolling.value = false;
}
</script>

<template>
    <div class="flex max-w-lg flex-wrap items-end gap-2">
        <FormField label="Secret key" class="min-w-72 flex-1">
            <TextField :model-value="key" :type="shown ? 'text' : 'password'" mono readonly>
                <template #trailing>
                    <IconButton size="xs" class="-mr-1" :label="shown ? 'Hide' : 'Show'" @click="shown = !shown">
                        <Icon :name="shown ? 'cape:outline:eye-slash' : 'cape:outline:eye'" />
                    </IconButton>
                </template>
            </TextField>
        </FormField>
        <Button variant="outlined" :loading="rolling" @click="roll">Roll key</Button>
    </div>
</template>
