<p align="center">
  <a href="https://github.com/cape-ui/cape-ui">
    <img src="https://cape-ui.github.io/cape-ui/logo.svg" alt="Cape UI Logo" width="200">
  </a>
</p>

<h1 align="center">Cape UI</h1>

<p align="center">
Refined interfaces for elegant apps.<br>
A UI library with a framework-free core, styled with Tailwind CSS 4.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@cape-ui/cape-ui"><img src="https://img.shields.io/npm/v/@cape-ui/cape-ui.svg?style=flat-square" alt="Latest Version on npm"></a>
  <a href="https://www.npmjs.com/package/@cape-ui/cape-ui"><img src="https://img.shields.io/npm/dm/@cape-ui/cape-ui.svg?style=flat-square" alt="Monthly Downloads"></a>
  <a href="https://github.com/cape-ui/cape-ui/blob/main/LICENSE.md"><img src="https://img.shields.io/npm/l/@cape-ui/cape-ui.svg?style=flat-square" alt="License"></a>
</p>

---

Everything an application's interface needs, from buttons and fields to a data table, a gallery, a global search and a file manager. Use it as Vue components or as HTML elements on any page.

## Highlights

- **The whole interface** — controls, overlays, data table, gallery, global search and file manager in one look
- **One shared core** — state, keyboard, positioning and requests live in a core without a framework, ready for components of your own
- **No backend built in** — components that need a server describe their requests in a contract; any backend that answers them works
- **Themed with tokens** — colours, radii and control heights are CSS variables, with native dark mode
- **Ready for AI agents** — `AGENTS.md` ships with the package and holds the rules, the inventory and the contracts

## Installation

**With a build**

Needs Vue 3.4 or newer and Tailwind CSS 4.

```bash
npm install @cape-ui/cape-ui
```

Then add the styles and the Vite option from the [installation guide](https://cape-ui.github.io/cape-ui/installation).

**Without a build**

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@cape-ui/cape-ui/dist/cape.css" />
<script src="https://cdn.jsdelivr.net/npm/@cape-ui/cape-ui/dist/html/cape.js"></script>
```

## A Quick Look

**Vue**

```vue
<script setup>
import { ref } from 'vue';
import { Button, Modal, TextField } from '@cape-ui/cape-ui/vue';

const boat = ref('');
const open = ref(false);
</script>

<template>
    <TextField v-model="boat" aria-label="Boat name" />
    <Button variant="cta" @click="open = true">Book berth</Button>
    <Modal :open="open" title="Booked" @close="open = false">{{ boat }}</Modal>
</template>
```

**HTML**

```html
<cape-text-field aria-label="Boat name"></cape-text-field>
<cape-button variant="cta">Book berth</cape-button>
```

## Documentation

Full guide, every component with live examples and the server contracts: **[cape-ui.github.io/cape-ui](https://cape-ui.github.io/cape-ui/)**

## Testing

```bash
cd playground
npm install
npm test
```

## License

[MIT](LICENSE.md)
