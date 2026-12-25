---
description: Spacing, layout and class conventions for screens built with Cape UI and Tailwind CSS.
---

# Layout & Styling

The components are styled with Tailwind utility classes, and views built from them follow the
same conventions. The only stylesheet Cape ships is its [design tokens](/theming), which the
components draw from. This page collects what a view root should do so that several views
feel like one application.

## The root element

A full-page view, such as a list, a record page or a settings screen, takes the
width all views share and carries two classes: the shared `cape-view` and its own name.

```vue flavour=vue
<script setup>
import { useViewWidth } from '@cape-ui/cape-ui/vue';

const { root, rootStyle } = useViewWidth();
</script>

<template>
    <div ref="root" :style="rootStyle" class="cape-view products-view mx-auto w-full">
        …
    </div>
</template>
```

```html flavour=html
<div class="cape-view products-view" style="max-width: 1536px; margin-inline: auto">
    …
</div>
```

The base width is 1536px. Because every view uses it, they all line up, and a view that needs
more room, for example for a docked panel, asks for it there instead of overriding a class.

A widget that lives inside a card or a section does not need any of this; it takes the width
its parent gives it.

`FileManager` sets `cape-view` on its own root.

## Typography scope

Scope base typography to the view class rather than styling elements globally, and keep the
scope inside `@layer base` wrapped in `:where()`. An unlayered selector would beat every
utility class in the component, and a `text-xl` on one heading would silently stop working:

```css
@layer base {
    :where(.cape-view) {
        @apply text-sm text-cape-neutral-700 dark:text-cape-neutral-300;
    }

    :where(.cape-view) h1 {
        @apply text-2xl font-bold tracking-tight text-cape-neutral-900 dark:text-white;
    }
}
```

## Dark mode

The components ship both variants of every colour and expect the application to toggle the
`dark` class on `<html>`. Declare the class-based variant once, see
[Installation](/installation#styles). A view that adds its own colours should never ship a
background, text or ring class without its `dark:` counterpart.

## Colours

The components use the `cape-*` colour roles: `bg-cape-primary-600`, `text-cape-neutral-500`,
`ring-cape-danger-500/40`. Use the same roles in your own views so that a theme changes both.
The quietest text is `text-cape-neutral-500 dark:text-cape-neutral-400`, which keeps a contrast of
at least 4.5 : 1 on pages, cards and fields. Fainter greys are for icons.

The primary and neutral roles follow the application's `--color-primary-*` and
`--color-gray-*` when it defines them, and fall back to Cape's teal and Tailwind's gray. To set the
primary colour, define either scale once:

```css
@theme {
    --color-cape-primary-50: oklch(0.97 0.02 260);
    --color-cape-primary-500: oklch(0.62 0.19 260);
    --color-cape-primary-600: oklch(0.55 0.2 260);
    /* … */
}
```

All tokens are listed under [Theming](/theming#tokens).

## Stacking order

The overlays use a fixed ladder so that a new layer never lands under an old one:

| Layer | z-index |
| --- | --- |
| Popover, Menu, Combobox list | 60 |
| Modal, FormModal, ConfirmHost, Lightbox | 70, stepping by 5 for nested modals |
| ToastHost | 80 |
| Tooltip | 9999 |

Overlays are teleported to `<body>`, so an `overflow-hidden` card or a scrolling table never
clips them. A view that draws its own floating layer should slot it into the same ladder: a
side panel beside content belongs below 20, for example, under a table's floating toolbar.
