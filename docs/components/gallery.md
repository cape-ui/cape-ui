---
title: Gallery
group: Data
description: A carousel with thumbnails and a full-screen lightbox for pictures and videos.
---

# Gallery

Pictures and videos in the page and full screen. `Gallery` is the carousel with its thumbnail strip and brings its own lightbox; `Lightbox` also works alone, and `openLightbox` opens one from anywhere without placing a component. All of them read the same plain list, where only `src` is required.

```js
import { Gallery, Lightbox, Thumbnails, openLightbox } from '@cape-ui/cape-ui/vue';
```

## Examples

The pictures in these examples are drawn placeholders, not photographs.

```example gallery/Basic
A gallery in the page
The parts: the stage, the arrows, the counter, the caption and the `Thumbnails` strip; a click on the stage opens the `Lightbox` with zoom, slideshow and download. `change` reports the picture that came to the front.
```

```example gallery/Fits
How a picture fills the stage
`fit` decides what happens to a picture that is not the shape of the stage. `contain` shows it whole with plain bars beside it. `ambient`, the default, is `contain` with the bars filled from the picture's own edge. `cover` crops it to fill.
```

```example gallery/Ambient
Pictures of different shapes
A gallery shows every picture whole. A portrait or a panorama keeps its frame, and the bars beside it continue the shades of the picture's own edge.
```

```example gallery/FromList
Opened from a list
`openLightbox` shows any list of pictures without placing a component. With `origin` the picture grows out of the thumbnail that was clicked and returns into it. The full picture loads as soon as its thumbnail is on screen, so the lightbox opens sharp.
```

```example gallery/Inspection
A lightbox and a strip of your own
`Lightbox` is closed while `index` is `null`; set it to open, and it reports every step, so the strip follows. `Thumbnails` is the strip on its own.
```

```example gallery/Embeds
A player of another site
An entry with `type: 'embed'` shows its `poster` with a play badge until it is clicked. On the left the player opens in the lightbox, on the right, with `lightbox` set to `false`, it plays on the stage. Stepping away unloads it. The last entry is upright, `aspect: '9 / 16'`.
```

## Notes

- An entry of the list is `{ src, thumb?, caption?, alt?, filename?, downloads?, type?, poster? }`; map whatever the data source sends into that shape.
- A player of another site, such as YouTube or Vimeo, is `{ type: 'embed', src, poster, aspect? }`, with the address of the player as `src` and its shape as `aspect`; see [Embedded players](#embedded-players).
- The gallery does not read the plugin's translator. Pass translated wording through `labels`; `GALLERY_LABELS` holds the English originals.
- `openLightbox` mounts a separate application, so pass `labels` with the call as well.

## Guide

An image and video gallery: an inline carousel with thumbnails and a full-screen lightbox
with zoom, pan, pinch, swipe, keyboard control, slideshow, fullscreen and video playback, in
light and dark. It needs no server; the application passes in a list of images.

Two components share one image list. `Gallery` sits in the page; `Lightbox` takes over the
screen. The gallery brings its own lightbox, and the lightbox also works alone, opened from
anything you like.


```vue flavour=vue
<script setup>
import { Gallery } from '@cape-ui/cape-ui/vue';

const images = [{ src: '/photos/1.jpg', thumb: '/photos/1-small.jpg', caption: 'Front' }];
</script>

<template>
    <Gallery :images="images" />
</template>
```

```html flavour=html
<cape-gallery images='[{ "src": "/photos/1.jpg", "thumb": "/photos/1-small.jpg", "caption": "Front" }]'></cape-gallery>
```

### Images


Every image is a plain object; only `src` is required.

```js
{ src: 'https://…/full.jpg', thumb: 'https://…/336.jpg', caption: 'Front view', alt: 'Die cutter, front' }
```

| Key | Purpose |
| --- | --- |
| `src` | The full-size image, also what the download saves. For an embedded player, its address. |
| `thumb` | A small version for the thumbnail strip. Without it the strip draws small copies of `poster` or `src`, see [Many pictures](#many-pictures). |
| `preview` | An already loaded version the lightbox opens with at once; `src` replaces it once decoded. |
| `caption` | Shown on the stage and in the lightbox. |
| `alt` | Alternative text; falls back to the caption. |
| `filename` | Name of the saved file; falls back to the last part of the URL. |
| `downloads` | Sizes to choose from, see [Download](#download). |
| `type` | `'video'` for a video, `'embed'` for a player of another site. When unset, a `.mp4`, `.m4v`, `.mov`, `.webm` or `.ogv` file counts as a video. |
| `poster` | Still image of a video or a player, shown before it plays; see [Videos](#videos) and [Embedded players](#embedded-players). |
| `aspect` | The shape of an embedded player, such as `'9 / 16'`; `16 / 9` when unset. See [Embedded players](#embedded-players). |
| `ambient` | The picture's stored size for `fit="ambient"`, see [Ambient bars](#ambient-bars). |

Map whatever your data source sends into this shape.

The stage swipes on touch and by pointer drag. While the pointer rests on a gallery, or the focus is
inside it, <kbd>←</kbd> <kbd>→</kbd> step it. The gallery holding the focus goes first; the one under
the pointer only steps while nothing else on the page has the focus. A field, a modifier key or an
open lightbox keeps the keys.

### Many pictures

A list may hold hundreds of pictures. The stage holds the current one and its two neighbours, and prepares the
ambient bars of these three only. The strip renders the thumbnails in sight and a few beyond, and loads them once
scrolling pauses.

An entry without a `thumb` shows a small copy in the strip. It is made once from the full picture, a few at a time,
and the full picture is let go right after. It still has to be downloaded for that, so give every entry a `thumb`
of about 336 pixels in width where the source offers one: the strip is then there at once and costs almost nothing.
A picture from another server without a `thumb` is unpacked beside the page too, as long as that server allows it with
CORS headers (`Access-Control-Allow-Origin`). Otherwise the page has to unpack it itself, which costs the most, and the
browser notes in its console that the first picture was refused.

### Ambient bars


`fit="ambient"`, the default, is `contain` with bars that continue the picture: a picture that does
not fit the stage keeps its whole frame, and each bar continues the shades of the
picture's outermost edge as a soft gradient. A portrait gets bars left and right, a panorama above and below. A
picture within 5% of the stage ratio is cropped to fill instead.

A video and an embedded player get the same bars from their `poster`, before and while they play on
the stage. A video without a `poster` takes them from its first frame, which is drawn and never read,
so a video from any server gets them too; an embedded player without a `poster` has none. A video's
bars follow the video's own shape once it has loaded.

The bars are drawn once, from a tiny copy of the picture, so a picture from any server gets them,
with or without CORS headers. Which bars a picture needs is known once it has loaded. To know it
before, pass the stored size:

```js
{ src: '…', ambient: { width: 900, height: 1600 } }
```

### `Lightbox`


Use `Lightbox` alone when the trigger is something else, such as a table thumbnail or a
button:

```vue flavour=vue
<Button variant="secondary" @click="openIndex = 0">View photos</Button>

<Lightbox v-model:index="openIndex" :images="images" />
```

```html flavour=html
<cape-button id="view" variant="secondary">View photos</cape-button>
<cape-lightbox images='[{ "src": "/photos/1.jpg", "caption": "Front" }]'></cape-lightbox>

<script>
    document.getElementById('view').addEventListener('click', () => {
        document.querySelector('cape-lightbox').index = 0;
    });
</script>
```

`index` is `null` while closed. Set it to open; the lightbox writes it back on every step.


| Input | Effect |
| --- | --- |
| <kbd>←</kbd> <kbd>→</kbd>, swipe | Previous / next image |
| Click, double tap | Zoom in at the pointer, again to zoom out |
| Wheel, pinch, <kbd>+</kbd> <kbd>-</kbd> | Zoom |
| Drag | Pan a zoomed image |
| <kbd>Esc</kbd> | Zoom out first, then close |
| Drag down (touch) | Close |
| Tap | Hide or show the controls |
| <kbd>Space</kbd> | Start or pause the slideshow |

The toolbar carries the counter, zoom, slideshow, fullscreen, download and close. The lightbox
sits on the modal layer (z-index 70) and is rendered into `body`, so it also opens from inside
a modal. While open it takes the keys it handles before the page sees them, keeps focus inside
itself and locks the page scroll.

Inside a shadow root, point `teleport` at an element of that root and add the application's
stylesheet to it.

#### Open from anywhere

`openLightbox` opens one shared lightbox without placing a component, for a photo in a table
cell, a card or a list:

```js flavour=vue
import { openLightbox } from '@cape-ui/cape-ui/vue';

openLightbox(images, {
    start: index,
    origin: (position) => thumbs[position]?.getBoundingClientRect() ?? null,
    labels,
});
```

The picture is taken to fill the place `origin` returns. Where a thumbnail shows it whole with room beside it, return
`{ left, top, width, height, fit: 'contain' }`, so it lands exactly on what is seen there.

```html flavour=html
<img src="/photos/1-small.jpg" alt="Front" width="80" height="60" />

<script>
    const thumb = document.querySelector('img');

    thumb.addEventListener('click', () => {
        Cape.openLightbox([{ src: '/photos/1.jpg', caption: 'Front' }], {
            start: 0,
            origin: () => thumb.getBoundingClientRect(),
        });
    });
</script>
```

`start` is the image shown first; every other option is one of `Lightbox`. The lightbox mounts
on first use and is reused after that. It is drawn apart from the application, so it does not
see what the setup provided: pass translated `labels` with the call.

A thumbnail only has the small version loaded. Load the full picture as soon as the thumbnail is
on screen, and the lightbox opens with it at once:

```vue flavour=vue
<img v-preload-image="image.src" :src="image.thumb" alt="" />
```

```html flavour=html
<img src="/photos/1-small.jpg" alt="Front" data-cape-lightbox width="80" height="60" />

<script>
    const thumb = document.querySelector('img');

    new IntersectionObserver(([entry], observer) => {
        if (entry.isIntersecting) {
            new Image().src = '/photos/1.jpg';
            observer.disconnect();
        }
    }).observe(thumb);
</script>
```

Whatever opens this lightbox carries `data-cape-lightbox`: the gallery on its root, and the
thumbnails of the examples above. A browser extension or script that brings a viewer of its own can
test `image.closest('[data-cape-lightbox]')` and stay out of the way.

### Videos


A video sits in the same list as the images:

```js
{ type: 'video', src: 'https://…/demo.mp4', poster: 'https://…/demo.jpg', thumb: 'https://…/demo-336.jpg', caption: 'Running at full speed' }
```

The gallery stage and the thumbnail strip show the poster with a play badge; without a
`poster` they show the video's first frame. A click on the stage opens the lightbox, where the
video starts playing. With `lightbox` set to `false` the video plays in place on the stage instead.

In the lightbox the video takes the image's place and keeps its gestures: swipe to step, drag
down to close. Zoom is off. A control bar below the video carries play and pause, the time, a
seek bar, mute and volume.

| Input | Effect |
| --- | --- |
| Click on the video, <kbd>Space</kbd>, <kbd>K</kbd> | Play / pause |
| <kbd>M</kbd> | Mute / unmute |
| <kbd>,</kbd> <kbd>.</kbd> | One frame back / forward |
| <kbd>←</kbd> <kbd>→</kbd> | Previous / next item, as with images |
| <kbd>←</kbd> <kbd>→</kbd> on the focused seek bar | Seek |

- The controls fade out during playback and return when the pointer moves or the screen is
  tapped.
- Leaving a video pauses it; coming back resumes where it stopped.
- The slideshow plays a video to its end before it moves on.
- Download saves the video file, like an image.

Prefer MP4 (H.264) or WebM: every browser plays them. A video on another domain plays without
CORS headers, but needs them to be saved in place by the download button.

### Embedded players

A player of another site, such as YouTube or Vimeo, sits in the same list with `type: 'embed'`.
`src` is the address the site gives for embedding:

```js
{
    type: 'embed',
    src: 'https://www.youtube-nocookie.com/embed/<id>?autoplay=1&rel=0',
    poster: 'https://…/tour-1280.jpg',
    caption: 'Walk along the cliffs',
}
```

The gallery knows no site. It builds no address and loads nothing from the site until someone
starts the player: before that, the stage and the thumbnail strip show the `poster` with a play
badge, as for a video. Without a `poster` they show a dark frame.

- A click on the stage opens the lightbox, where the player starts at once while `autoplay` is on,
  and behind a play button otherwise. With `lightbox` set to `false` the player starts on the stage.
- The player is loaded only to be played, so its address should start playback by itself
  (`autoplay=1` for YouTube and Vimeo).
- The player stands in a frame of its own shape, 16:9 unless the entry gives another as `aspect`
  in the notation of the stage, such as `'9 / 16'` for an upright video. The site's address does not
  tell it, so the gallery cannot find out by itself. The poster fills the same frame, cropped where
  its shape differs, so nothing moves when the player replaces it.
- On the stage the frame stands inside the stage, which keeps its shape. With `fit="ambient"` the
  space beside the frame is filled from the poster's edge, as for a picture; with `cover` the frame
  takes the stage's shape.
- Stepping away, closing the lightbox or changing the list unloads the player, which stops it.
- Swipe, the arrows, the counter and the strip keep working around the player. Over the player
  itself, pointer and keys belong to it.
- The slideshow does not start a player; its poster stands for the interval like a picture.
- There is no zoom and no download for a player.

### Download


The download button saves `src` under `filename`. To offer several sizes, give the image a
`downloads` list. The button then opens a menu with one entry per size:

```js
{
    src: 'https://…/1500.jpg',
    filename: 'die-cutter-front.jpg',
    downloads: [
        { label: 'Original', src: 'https://…/original.jpg', filename: 'die-cutter-front.jpg' },
        { label: 'Web (1500 px)', src: 'https://…/1500.jpg', filename: 'die-cutter-front-1500.jpg' },
    ],
}
```

An entry without `filename` takes the image's. Name files after the record, not the position,
so two downloads never collide.

The file is fetched and saved in place. When the server refuses that, for example another
domain without CORS headers, the browser opens the file in a new tab instead, where it can
still be saved by hand.

### Wording


The gallery ships English fallbacks only, exported as `GALLERY_LABELS`. Unlike the other
components it does not read the translator of the setup; pass your own strings
through `labels`, here with `t` as the application's translator:

```js
const labels = {
    dialog: t('Image viewer'),
    counter: t(':current / :total'),
    image: t('Image :number'),
    video: t('Video :number'),
    open: t('Open image'),
    previous: t('Previous image'),
    next: t('Next image'),
    close: t('Close'),
    zoomIn: t('Zoom in'),
    zoomActualSize: t('Zoom in (1:1)'),
    zoomOut: t('Zoom out'),
    play: t('Start slideshow'),
    pause: t('Pause slideshow'),
    fullscreen: t('Full screen'),
    exitFullscreen: t('Exit full screen'),
    download: t('Download'),
    playVideo: t('Play'),
    pauseVideo: t('Pause'),
    seek: t('Seek'),
    mute: t('Mute'),
    unmute: t('Unmute'),
    volume: t('Volume'),
};
```

`:current`, `:total` and `:number` are filled in by the gallery, so the translator must leave
them in place. Keys you leave out keep their English fallback.

### Other exports


| Export | Purpose |
| --- | --- |
| `isVideo(item)` | Whether an entry of the list counts as a video. |
| `isEmbed(item)` | Whether an entry of the list is an embedded player. |
| `GALLERY_LABELS` | The English labels. |

The gallery's own classes start with `cape-gallery-`.

## API

```api
gallery/Gallery
gallery/Lightbox
gallery/Thumbnails
```
