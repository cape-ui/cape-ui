# Cape UI

Refined interfaces for elegant apps. A UI library with a framework-free core, styled with Tailwind CSS 4. Its
components come as Vue components and as HTML elements for any page. It knows no backend.

## In any page

No build and nothing to install:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@cape-ui/cape-ui/dist/cape.css" />
<script src="https://cdn.jsdelivr.net/npm/@cape-ui/cape-ui/dist/html/cape.js"></script>

<cape-button variant="cta">Book berth</cape-button>
```

See `docs/elements.md`.

## In a page with Vue from a CDN

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@cape-ui/cape-ui/dist/cape.css" />
<script src="https://cdn.jsdelivr.net/npm/vue@3/dist/vue.global.prod.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@cape-ui/cape-ui/dist/vue/cape.js"></script>

<div id="app">
    <cape-button variant="cta">Book berth</cape-button>
</div>

<script>
    Vue.createApp({ components: { CapeButton: Cape.Button } }).use(Cape.cape).mount('#app');
</script>
```

Each script holds one flavour only and is complete, with the text editor and all Heroicons. The addresses load the newest version; the files can also be
copied from the folder `dist` of the package and served by the application.

## In a Vue application with a build

Needs Vue 3.4 or newer and Tailwind CSS 4.

```bash
npm install @cape-ui/cape-ui
```

```css
@import 'tailwindcss';
@import '@cape-ui/cape-ui/css/theme.css';

@source '../node_modules/@cape-ui/cape-ui/src';

@custom-variant dark (&:where(.dark, .dark *));
```

The line `optimizeDeps` is required: without it Vite's development server loads the package twice.

```js
// vite.config.js
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [vue(), tailwindcss()],
    optimizeDeps: { exclude: ['@cape-ui/cape-ui'] },
});
```

```js
import { createApp } from 'vue';
import { cape } from '@cape-ui/cape-ui/vue';
import App from './App.vue';

createApp(App).use(cape).mount('#app');
```

```vue
<script setup>
import { Button, TextField } from '@cape-ui/cape-ui/vue';
</script>
```

## The core alone

State, keyboard, positioning and requests without markup and without a framework, for components of
your own. See `docs/core.md`.

```js
import { createCombobox } from '@cape-ui/cape-ui';
```

## Entries

| Import | Contents |
| --- | --- |
| `@cape-ui/cape-ui` | the core: controllers, theme, style tables, colour and date formatting, the request client |
| `@cape-ui/cape-ui/vue` | every Vue component, composable and provider |
| `@cape-ui/cape-ui/vue/wysiwyg` | the rich-text editor, needs TipTap |
| `@cape-ui/cape-ui/vue/heroicons` | Heroicon picker and named icons, needs `@heroicons/vue` |
| `@cape-ui/cape-ui/elements` | the HTML elements for a project with a build |
| `@cape-ui/cape-ui/dist/html/cape.js` | the HTML elements for a page without a build |
| `@cape-ui/cape-ui/dist/vue/cape.js` | the Vue components for a page without a build, needs Vue on the page |
| `@cape-ui/cape-ui/dist/cape.css` | the look for both |
| `@cape-ui/cape-ui/css/theme.css` | design tokens (`cape-*`) |

## Blocks

Layout presets built from the components, under `src/blocks`. They are not exported: copy a
block into your project and adapt it.

| Block | Path |
| --- | --- |
| Sign-in | `src/blocks/vue/sign-in` |
| List view | `src/blocks/vue/list-view` |
| Free view | `src/blocks/vue/free-view` |

## Server contracts

A component that needs a server describes the endpoints it expects. Any backend answering
them works; requests go through the client the application provides.

| Component | Contract |
| --- | --- |
| Datagrid | `docs/contracts/datagrid.md` |
| Search | `docs/contracts/search.md` |
| File manager | `docs/contracts/file-manager.md` |

## AI agents

`AGENTS.md` ships with the package: the rules, the inventory, the contracts and the blocks
with their paths, for an agent working in a project that uses Cape.

## Playground

```bash
cd playground
npm install
npm run dev
npm test
```

## License

[MIT](LICENSE.md)
