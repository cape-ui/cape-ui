<script setup>
import { Button, Card } from '@cape-ui/cape-ui/vue';

const berths = ['Berth 2 · Heron', 'Berth 4 · Low Tide', 'Berth 7 · Saltmarsh'];
</script>

<template>
    <div class="grid gap-4 md:grid-cols-2">
        <Named name="Toolbar: secondary beside primary" wide>
            <Card class="w-full">
                <div class="flex items-center gap-2">
                    <span class="mr-auto text-sm font-semibold text-cape-neutral-900 dark:text-white">Moorings</span>
                    <Button variant="secondary">Export</Button>
                    <Button variant="primary">New mooring</Button>
                </div>
            </Card>
        </Named>

        <Named name="Dialog: secondary beside cta" wide>
            <Card class="w-full">
                <p class="text-sm font-semibold text-cape-neutral-900 dark:text-white">Assign berth 14 to the Petrel?</p>
                <p class="mt-1 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">The berth is held until Sunday noon.</p>
                <div class="mt-4 flex items-center justify-end gap-2 border-t border-cape-neutral-200 pt-4 dark:border-white/10">
                    <Button variant="secondary">Cancel</Button>
                    <Button variant="cta">Assign berth</Button>
                </div>
            </Card>
        </Named>

        <Named name="Alone: outlined" wide>
            <Card class="w-full">
                <div class="flex items-center gap-3">
                    <p class="mr-auto text-sm text-cape-neutral-600 dark:text-cape-neutral-300">The tide table could not be loaded.</p>
                    <Button variant="outlined">Retry</Button>
                </div>
            </Card>
        </Named>

        <Named name="On every row: ghost" wide>
            <Card class="w-full">
                <ul class="divide-y divide-cape-neutral-200 dark:divide-white/10">
                    <li v-for="berth in berths" :key="berth" class="flex items-center justify-between py-1.5 text-sm text-cape-neutral-700 dark:text-cape-neutral-200">
                        {{ berth }}
                        <Button variant="ghost" size="sm">Release</Button>
                    </li>
                </ul>
            </Card>
        </Named>
    </div>
</template>
