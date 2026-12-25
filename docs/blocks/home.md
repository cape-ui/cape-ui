---
description: A start page with hero, actions and features to copy into a project.
---

# Home

```text
node_modules/@cape-ui/cape-ui/src/blocks/vue/home/
└── HomePage.vue
```

The opening page of a product or a documentation site: what it is in one line, where to go next, and what it is
good at. The page only shows what it is given; the start page of this documentation is this block.

```vue
<script setup>
import HomePage from './HomePage.vue';

const actions = [
    { label: 'Get started', href: '/guide', variant: 'cta' },
    { label: 'Browse the components', href: '/components' },
];

const features = [
    { title: 'Small', details: 'One dependency, nothing to configure.' },
    { title: 'Yours', details: 'Copied code that you change as you like.' },
];
</script>

<template>
    <HomePage name="Acme" tagline="One line that says what it is" description="A sentence or two of detail." :actions="actions" :features="features">
        <template #image><img :src="logoUrl" alt="" class="w-full max-w-xs" /></template>
    </HomePage>
</template>
```

Copy the folder into the project, rename it after the page, and replace the wording. The block imports `Button` and
`Card` from `@cape-ui/cape-ui/vue`, so the copy runs as it is. It brings no frame: put it into the content of an
[AppShell](/components/app-shell) without a sidebar, or into a page of your own.

```example home-block/Landing
The start page of an invented product
A name, a line under it, two actions and three features, with a drawn mark in the `#image` slot.
```

| Prop | Default | Purpose |
| --- | --- | --- |
| `name` | required | The name of the product, as the heading of the page. |
| `tagline` | `''` | The one line under the name. |
| `description` | `''` | A sentence or two beneath, in a quieter colour. |
| `actions` | `[]` | Buttons that are links, `{ label, href, variant? }`. The first is the one to take: give it the `cta` variant; the others are `secondary` unless they say otherwise. |
| `features` | `[]` | Cards beneath the header, `{ title, details }`. They fill the row and wrap by themselves. |

Slots: `#image` for a logo or a picture, beside the text from `lg` up and beneath it on smaller screens; without it
the text takes the full width.

The block has no events. Its actions are plain links, and each `href` also serves as the key of its button, so two
actions need two different targets. The name is the `h1` of the page and each feature title an `h2`; keep other
headings on the page below them.
