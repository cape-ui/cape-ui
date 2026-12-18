<script setup>
import { Button, ButtonGroup } from '@cape-ui/cape-ui/vue';
</script>

<template>
    <div class="flex flex-wrap items-start gap-x-10 gap-y-4">
        <Named name="ButtonGroup">
            <ButtonGroup aria-label="Calendar range">
                <Button variant="outlined">Day</Button>
                <Button variant="outlined">Week</Button>
                <Button variant="outlined">Month</Button>
            </ButtonGroup>
        </Named>
        <Named name="Button" off>
            <div class="flex gap-2">
                <Button variant="outlined">Day</Button>
                <Button variant="outlined">Week</Button>
                <Button variant="outlined">Month</Button>
            </div>
        </Named>
    </div>
</template>
