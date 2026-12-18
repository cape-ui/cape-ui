<script setup>
import { ref } from 'vue';
import { Button, Popover } from '@cape-ui/cape-ui/vue';

const anchors = ref({});
const open = ref('');
const side = ref('bottom');
const align = ref('start');

function show(key, nextSide, nextAlign) {
    side.value = nextSide;
    align.value = nextAlign;
    open.value = open.value === key ? '' : key;
}
</script>

<template>
    <div class="space-y-6 py-10">
        <div class="flex flex-wrap items-start justify-center gap-x-6 gap-y-4">
            <Named v-for="option in ['top', 'bottom', 'left', 'right']" :key="option" :name="option">
                <Button :ref="(element) => (anchors[option] = element)" variant="outlined" @click="show(option, option, 'center')">Open</Button>
            </Named>
        </div>
        <div class="flex flex-wrap items-start justify-center gap-x-6 gap-y-4">
            <Named v-for="option in ['start', 'center', 'end']" :key="option" :name="option">
                <Button :ref="(element) => (anchors[option] = element)" variant="outlined" @click="show(option, 'bottom', option)">Open</Button>
            </Named>
        </div>
    </div>

    <Popover :anchor="anchors[open]" :open="open !== ''" :side="side" :align="align" :width="200" @close="open = ''">
        <p class="p-3 text-sm text-cape-neutral-700 dark:text-cape-neutral-300">side {{ side }}, align {{ align }}</p>
    </Popover>
</template>
