<script setup>
import { computed, ref } from 'vue';
import { Icon, IconButton } from '@cape-ui/cape-ui/vue';

const episodes = ['12 · The lighthouse ledger', '13 · Salt roads', '14 · A map of small harbours'];

const index = ref(1);
const playing = ref(false);
const muted = ref(false);
const title = computed(() => episodes[index.value]);
</script>

<template>
    <div class="flex flex-wrap items-center gap-4">
        <div class="flex items-center gap-1">
            <IconButton label="Previous episode" :disabled="index === 0" @click="index--"><Icon name="cape:solid:chevron-left" /></IconButton>
            <IconButton :label="playing ? 'Pause' : 'Play'" size="xl" variant="primary" @click="playing = !playing">
                <Icon name="cape:solid:pause" v-if="playing" />
                <Icon name="cape:solid:play" v-else />
            </IconButton>
            <IconButton label="Next episode" :disabled="index === episodes.length - 1" @click="index++"><Icon name="cape:solid:chevron-right" /></IconButton>
        </div>
        <div class="min-w-0 flex-1">
            <div class="truncate text-sm font-medium text-cape-neutral-900 dark:text-white">{{ title }}</div>
            <div class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ playing ? 'Playing' : 'Paused' }}{{ muted ? ', muted' : '' }}</div>
        </div>
        <IconButton :label="muted ? 'Unmute' : 'Mute'" variant="outlined" size="lg" @click="muted = !muted">
            <Icon name="cape:solid:speaker-x-mark" v-if="muted" />
            <Icon name="cape:solid:speaker-wave" v-else />
        </IconButton>
    </div>
</template>
