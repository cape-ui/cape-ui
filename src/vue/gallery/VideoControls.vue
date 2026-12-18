<script setup>
import Icon from '../icons/Icon.vue';
import { computed } from 'vue';
import IconButton from '../actions/IconButton.vue';
import { audibleVolume, elapsedText, isSilent, playedShare, seekStep, stepFrameOnKey, volumeText } from '../../core/gallery/videoControls.js';
import ControlSlider from './ControlSlider.vue';

const props = defineProps({
    /** The player these controls drive, as `useVideo()` returns it: `playing`, `time`, `duration`, `buffered`, `volume`, `muted` and the actions `toggle`, `seek`, `toggleMute`, `setVolume`, `stepFrame`. */
    video: { type: Object, required: true },
    /** The wording of the controls: `{ playVideo, pauseVideo, seek, mute, unmute, volume }`. */
    text: { type: Object, required: true },
    /** The size of the play and mute buttons, one of the sizes of `IconButton`. */
    size: { type: String, default: 'lg' },
});

const silent = computed(() => isSilent(props.video));
const elapsed = computed(() => elapsedText(props.video));
</script>

<template>
    <div class="cape-gallery-video-controls flex items-center gap-1" @pointerdown.stop @keydown="stepFrameOnKey($event, video)">
        <IconButton :label="video.playing ? text.pauseVideo : text.playVideo" variant="plain" :size="size" class="cape-gallery-tool shrink-0" @click="video.toggle()">
            <Icon name="cape:solid:pause" v-if="video.playing" />
            <Icon name="cape:solid:play" v-else />
        </IconButton>
        <span class="shrink-0 px-1 text-xs font-medium tabular-nums text-white/85">{{ elapsed }}</span>
        <ControlSlider
            class="min-w-0 flex-1"
            :value="playedShare(video.time, video.duration)"
            :buffered="playedShare(video.buffered, video.duration)"
            :step="seekStep(video.duration)"
            :label="text.seek"
            :value-text="elapsed"
            @input="(fraction) => video.seek(fraction * video.duration)"
        />
        <IconButton :label="silent ? text.unmute : text.mute" variant="plain" :size="size" class="cape-gallery-tool shrink-0" @click="video.toggleMute()">
            <Icon name="cape:solid:speaker-x-mark" v-if="silent" />
            <Icon name="cape:solid:speaker-wave" v-else />
        </IconButton>
        <ControlSlider
            class="cape-gallery-volume mr-2 hidden w-20 shrink-0 sm:flex"
            :value="audibleVolume(video)"
            :step="0.1"
            :label="text.volume"
            :value-text="volumeText(video)"
            @input="video.setVolume"
        />
    </div>
</template>

<style>
/* The last layer: these rules win over the utilities beside them and lose to a plain rule of the application. */
@layer theme, base, components, utilities, cape;

@layer cape {
    @media (hover: none) {
        .cape-gallery-volume {
            display: none;
        }
    }
}
</style>
