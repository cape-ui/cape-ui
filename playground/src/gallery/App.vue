<script setup>
import { ref } from 'vue';
import { Gallery, openLightbox, vPreloadImage } from '@cape-ui/cape-ui/vue';

const photos = [
    [1015, 'Fjord from above', 5000, 3333],
    [1018, 'Green ridge', 3914, 2935],
    [1036, 'Snowfield', 4608, 3072],
    [1039, 'Waterfall', 5000, 3337],
    [1043, 'Valley at noon', 5000, 3333],
    [1044, 'River in the mist', 4032, 2268],
    [1050, 'Coastline', 5000, 3333],
    [1067, 'City at dusk', 5000, 3333],
];

const slugOf = (caption) => caption.toLowerCase().replaceAll(' ', '-');

const images = photos.map(([id, caption, width, height]) => ({
    src: `https://picsum.photos/id/${id}/1500/1000`,
    thumb: `https://picsum.photos/id/${id}/336/224`,
    preview: `https://picsum.photos/id/${id}/336/224`,
    caption,
    downloads: [
        { label: `Original (${width} × ${height})`, src: `https://picsum.photos/id/${id}/${width}/${height}`, filename: `${slugOf(caption)}.jpg` },
        { label: 'Large (1500 × 1000)', src: `https://picsum.photos/id/${id}/1500/1000`, filename: `${slugOf(caption)}-large.jpg` },
        { label: 'Small (750 × 500)', src: `https://picsum.photos/id/${id}/750/500`, filename: `${slugOf(caption)}-small.jpg` },
    ],
}));

const video = { type: 'video', src: './videos/flower.webm', caption: 'Bee on a flower', filename: 'bee-on-a-flower.webm' };

const media = [images[0], { ...video, poster: './videos/flower.jpg' }, images[3]];
const inlineMedia = [{ ...video, poster: './videos/flower.jpg' }, images[6]];
const bareMedia = [video, images[5]];
const foreignMedia = [{ ...video, src: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.webm' }, images[5]];

const tour = { type: 'embed', src: './player.html?autoplay=1', poster: 'https://picsum.photos/id/1011/1280/720', caption: 'Harbour tour' };
const short = { type: 'embed', src: './player.html?autoplay=1', poster: 'https://picsum.photos/id/1025/720/1280', aspect: '9 / 16', caption: 'Pug, upright' };
const embeds = [tour, images[1], images[4], short];

const ambientMedia = [
    [1025, 'Pug in a blanket', 1000, 1500],
    [1062, 'Dog on a sofa', 1000, 1500],
    [1016, 'Canyon panorama', 1800, 600],
    images[2],
].map((item) => (Array.isArray(item) ? { src: `https://picsum.photos/id/${item[0]}/${item[2]}/${item[3]}`, caption: item[1] } : item));

const many = Array.from({ length: 120 }, (_, number) => ({ src: `https://picsum.photos/id/${photos[number % photos.length][0]}/1500/1000?many=${number}`, caption: `Picture ${number + 1}` }));

const thumbs = ref([]);

function openFromList(index) {
    openLightbox(images, {
        start: index,
        origin: (position) => thumbs.value[position]?.getBoundingClientRect() ?? null,
        originRadius: 8,
    });
}
</script>

<template>
    <main class="mx-auto max-w-3xl space-y-6 px-4 py-10">
        <header class="space-y-1">
            <h1 class="text-2xl font-bold tracking-tight">Cape UI Gallery</h1>
            <p class="text-sm text-gray-600 dark:text-gray-400">Click the image to open the lightbox.</p>
        </header>

        <Gallery id="gallery" :images="images" />

        <section class="space-y-2">
            <h2 class="text-base font-semibold">Opened from a list</h2>
            <div id="thumb-list" class="flex flex-wrap gap-2">
                <button
                    v-for="(image, index) in images"
                    :key="image.src"
                    :ref="(element) => (thumbs[index] = element)"
                    type="button"
                    :aria-label="`Open ${image.caption}`"
                    class="cursor-zoom-in overflow-hidden rounded-lg ring-1 ring-gray-200 dark:ring-white/10"
                    @click="openFromList(index)"
                >
                    <img v-preload-image="image.src" :src="image.thumb" alt="" class="aspect-[3/2] h-16 w-auto object-cover" />
                </button>
            </div>
        </section>

        <section class="space-y-2">
            <h2 class="text-base font-semibold">Photos and videos</h2>
            <div class="grid gap-4 sm:grid-cols-2">
                <div class="space-y-1">
                    <p class="text-sm text-gray-600 dark:text-gray-400">Plays in the lightbox</p>
                    <Gallery id="media" :images="media" />
                </div>
                <div class="space-y-1">
                    <p class="text-sm text-gray-600 dark:text-gray-400">Plays in place, lightbox off</p>
                    <Gallery id="inline" :images="inlineMedia" :lightbox="false" />
                </div>
            </div>
        </section>

        <section class="space-y-2">
            <h2 class="text-base font-semibold">Embedded players</h2>
            <div class="grid gap-4 sm:grid-cols-2">
                <div class="space-y-1">
                    <p class="text-sm text-gray-600 dark:text-gray-400">Plays in the lightbox</p>
                    <Gallery id="embeds" :images="embeds" />
                </div>
                <div class="space-y-1">
                    <p class="text-sm text-gray-600 dark:text-gray-400">Plays in place, lightbox off</p>
                    <Gallery id="embeds-inline" :images="embeds" :lightbox="false" />
                </div>
            </div>
        </section>

        <section class="space-y-2">
            <h2 class="text-base font-semibold">Ambient bars</h2>
            <p class="text-sm text-gray-600 dark:text-gray-400">Portrait and panorama pictures fill the bars with their own edge colours</p>
            <Gallery id="ambient" :images="ambientMedia" fit="ambient" />
            <p class="text-sm text-gray-600 dark:text-gray-400">A video without a poster fills them from its first frame: from this server, and from another one without CORS headers</p>
            <div class="grid gap-4 sm:grid-cols-2">
                <Gallery id="ambient-video" :images="bareMedia" />
                <Gallery id="ambient-foreign" :images="foreignMedia" />
            </div>
        </section>

        <section class="space-y-2">
            <h2 class="text-base font-semibold">Many pictures</h2>
            <p class="text-sm text-gray-600 dark:text-gray-400">120 pictures without a small version of their own</p>
            <Gallery id="many" :images="many" />
        </section>

        <p class="text-xs text-gray-500 dark:text-gray-400">
            Sample photos: <a class="underline" href="https://unsplash.com/license">Unsplash</a>, served by
            <a class="underline" href="https://picsum.photos">Lorem Picsum</a>. Sample video:
            <a class="underline" href="https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/video">MDN</a>, CC0.
        </p>
    </main>
</template>
