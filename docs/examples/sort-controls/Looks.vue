<script setup>
import { ref } from 'vue';
import { SortButton } from '@cape-ui/cape-ui/vue';

const dir = ref('desc');

function flip() {
    dir.value = dir.value === 'desc' ? 'asc' : 'desc';
}
</script>

<template>
    <div class="flex flex-wrap items-start gap-x-10 gap-y-4">
        <Named name="label"><SortButton field="wins" label="Races won" sort="" :dir="dir" @sort="flip" /></Named>
        <Named name="short"><SortButton field="wins" label="Races won" short="W" sort="" :dir="dir" @sort="flip" /></Named>
        <Named name="desc"><SortButton field="wins" label="Races won" sort="wins" dir="desc" @sort="flip" /></Named>
        <Named name="asc"><SortButton field="wins" label="Races won" sort="wins" dir="asc" @sort="flip" /></Named>
    </div>
</template>
