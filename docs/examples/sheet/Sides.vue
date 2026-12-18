<script setup>
import { ref } from 'vue';
import { Button, Sheet } from '@cape-ui/cape-ui/vue';

const side = ref(null);
const option = ref('');

function show(nextSide, nextOption = '') {
    side.value = nextSide;
    option.value = nextOption;
}
</script>

<template>
    <div class="flex flex-wrap items-start gap-x-6 gap-y-4">
        <Named name="bottom"><Button variant="outlined" @click="show('bottom')">Open</Button></Named>
        <Named name="right"><Button variant="outlined" @click="show('right')">Open</Button></Named>
        <Named name="full"><Button variant="outlined" @click="show('bottom', 'full')">Open</Button></Named>
        <Named name="divided"><Button variant="outlined" @click="show('right', 'divided')">Open</Button></Named>
        <Named name="handle-only"><Button variant="outlined" @click="show('bottom', 'handle-only')">Open</Button></Named>
    </div>

    <Sheet
        :open="side !== null"
        :side="side ?? 'bottom'"
        :full="option === 'full'"
        :divided="option === 'divided'"
        :handle-only="option === 'handle-only'"
        title="Parcel 4471"
        description="Tidewell Logistics"
        close-label="Close"
        body-class="p-4"
        @close="side = null"
    >
        <p class="text-sm text-cape-neutral-700 dark:text-cape-neutral-300">Out for delivery since 08:14. Three parcels, 12.4 kg.</p>
        <template #footer>
            <Button variant="secondary" @click="side = null">Close</Button>
        </template>
    </Sheet>
</template>
