---
description: Install Cape UI with a build or from a CDN and set up theme, translation and requests.
---

# Installation

Every step shows its code in tabs, one per framework. The choice holds on every page.

## Install

```bash flavour=vue
# Needs Vue 3.4 or newer and Tailwind CSS 4.
npm install @cape-ui/cape-ui
```

```html flavour=html
<!-- Nothing to install: the page loads its files, see below. -->
```

Installed with a build, the package ships its source; the application's bundler compiles it
together with the application.

## Without a build

A page can load everything from a CDN. This is a whole page: save it as a file and open it.

```html flavour=vue
<!doctype html>
<html lang="en">
    <head>
        <meta charset="utf-8" />
        <title>Berth booking</title>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@cape-ui/cape-ui/dist/cape.css" />
        <script src="https://cdn.jsdelivr.net/npm/vue@3/dist/vue.global.prod.js"></script>
        <script src="https://cdn.jsdelivr.net/npm/@cape-ui/cape-ui/dist/vue/cape.js"></script>
    </head>
    <body>
        <div id="app">
            <cape-text-field v-model="boat" aria-label="Boat name"></cape-text-field>
            <cape-button variant="cta" @click="open = true">Book berth</cape-button>
            <cape-modal :open="open" title="Booked" @close="open = false">{{ boat }}</cape-modal>
        </div>

        <script>
            Vue.createApp({
                components: { CapeButton: Cape.Button, CapeModal: Cape.Modal, CapeTextField: Cape.TextField },
                data: () => ({ boat: '', open: false }),
            }).use(Cape.cape).mount('#app');
        </script>
    </body>
</html>
```

```html flavour=html
<!doctype html>
<html lang="en">
    <head>
        <meta charset="utf-8" />
        <title>Berth booking</title>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@cape-ui/cape-ui/dist/cape.css" />
        <script src="https://cdn.jsdelivr.net/npm/@cape-ui/cape-ui/dist/html/cape.js"></script>
    </head>
    <body>
        <cape-text-field aria-label="Boat name"></cape-text-field>
        <cape-button variant="cta">Book berth</cape-button>
        <cape-modal title="Booked">Berth 4</cape-modal>

        <script>
            const modal = document.querySelector('cape-modal');

            document.querySelector('cape-button').addEventListener('click', () => (modal.open = true));
            modal.addEventListener('close', () => (modal.open = false));
        </script>
    </body>
</html>
```

Every flavour has a script of its own, and a page loads only the one it names. The stylesheet is the
same for all.

| File | Contents |
| --- | --- |
| `dist/cape.css` | The look of every component |
| `dist/html/cape.js` | The HTML elements, complete |
| `dist/vue/cape.js` | The Vue components; the page loads Vue 3.4 or newer before it |

The addresses carry no version and therefore load the newest one. A new version can take a few days
to arrive, because the CDN and browsers keep files for a while. To stay on one version, write it into the
address: `@cape-ui/cape-ui@1.4.0`. The files can also be copied from the package and served by the
application.

For a layout of its own the page can add Tailwind CSS as well. Cape tells it its tokens, so
`bg-cape-primary-600` or `rounded-cape-card` work in the page's own markup, and `dark:` follows the
`dark` class on `<html>`:

```html
<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
```

Both scripts are complete: the text editor and all Heroicons are part of them. The licences of the
packages inside stand in `dist/THIRD-PARTY-LICENSES.txt`.

The steps [Build](#build) and [Styles](#styles) are for an application with a build; a page without
one skips them.

## Build

```js flavour=vue
// vite.config.js
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [vue(), tailwindcss()],
    optimizeDeps: { exclude: ['@cape-ui/cape-ui'] },
});
```

```html flavour=html
<!-- Nothing to add: the page has no build. -->
```

With Vite, the line `optimizeDeps` is required. Without it the development server loads the package
twice, and toasts, confirmations and provided icons do not arrive.

## Styles

```css flavour=vue
@import 'tailwindcss';
@import '@cape-ui/cape-ui/css/theme.css';

@source '../node_modules/@cape-ui/cape-ui/src';

@custom-variant dark (&:where(.dark, .dark *));
```

```html flavour=html
<!-- Nothing to add: cape.css brings every class the components use. -->
<html class="dark">
```

With a build, the stylesheet that imports Tailwind CSS 4 adds these lines:

| Line | Purpose |
| --- | --- |
| `@import '@cape-ui/cape-ui/css/theme.css'` | Declares the design tokens. The components use the utilities generated from them (`bg-cape-primary-500`, `rounded-cape-control`, `h-cape-control`). |
| `@source '…/node_modules/@cape-ui/cape-ui/src'` | Lets Tailwind see the classes inside the package. The path is relative to the stylesheet. Without it the components render unstyled. |
| `@custom-variant dark …` | Switches dark mode by a class instead of the system setting. |

The components switch to dark mode with the `dark` class on an ancestor, usually `<html>`.
Changing tokens is covered in [Theming](/theming).

## Setup

```js flavour=vue
import { createApp } from 'vue';
import { cape } from '@cape-ui/cape-ui/vue';
import { createHttpClient } from '@cape-ui/cape-ui';
import App from './App.vue';

createApp(App)
    .use(cape, {
        theme: { button: { size: 'sm' } },
        t: (key, replace) => i18n.translate(key, replace),
        locale: 'de',
        http: createHttpClient({ headers: { 'X-Tenant': tenantId } }),
        navigate: (url) => router.push(url),
        viewState: keeper,
    })
    .mount('#app');
```

```html flavour=html
<script src="https://cdn.jsdelivr.net/npm/@cape-ui/cape-ui/dist/html/cape.js"></script>
<script>
    Cape.configure({
        t: (key, replace) => i18n.translate(key, replace),
        locale: 'de',
        navigate: (url) => (window.location.href = url),
    });
</script>
```

Every option is optional. Without them the components use the default theme, their English
wording, the built-in request client and a full page load for navigation.

| Option | Type | Default | Purpose |
| --- | --- | --- | --- |
| `theme` | object | `defaultTheme` | Layered over the default theme key by key. See [Theming](/theming#the-theme-object). |
| `t` | `(key, replace?) => string` | returns the key with `:token` placeholders filled | Translates the wording the components bring. See [Translations](#translations). |
| `locale` | string | `'en'` | Used where a component formats a number for display. |
| `http` | `{ get, send }` | the built-in `fetch` client | Every request of a component goes through it. See [The request client](#the-request-client). |
| `navigate` | `(url) => void` | `window.location.href = url` | How a component opens another address, for example a search hit. |
| `viewState` | object | none | Lets a router that swaps pages without a reload keep what a view had on screen. See [View state](#view-state). |

## Translations

Every wording a component brings on its own is an English source string. It is passed through
`t` as its own key, with `:token` placeholders:

```js
t('Show all :count results', { count: 12 });
```

Without a translator the English string is shown as it is. A translator maps the key to the
application's language and fills the placeholders:

```js
const messages = { Retry: 'Erneut versuchen', 'Per page': 'Pro Seite' };

function t(key, replace = {}) {
    return Object.entries(replace).reduce(
        (line, [token, value]) => line.replaceAll(`:${token}`, String(value)),
        messages[key] ?? key,
    );
}
```

Wording that belongs to the application, such as a placeholder or a button label, is an option
of the component and is passed in already translated.

## The request client

The datagrid, the search and the file manager talk to a server. They never call `fetch`
themselves; they use a client with two methods:

```js
get(url, { params, signal })               // resolves to { data }
send(url, method, body, { keepalive })     // resolves to { data }
```

Both reject on a response outside 2xx, with an error carrying `status` and, where the server
answered in JSON, `payload`. `send` posts a `FormData` body as it is and everything else as
JSON.

The built-in client is `httpClient`. `createHttpClient(options)` builds one with the
application's headers:

```js
import { createHttpClient } from '@cape-ui/cape-ui';

const http = createHttpClient({
    headers: () => ({
        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content ?? '',
    }),
    credentials: 'same-origin',
});
```

It goes to the [setup](#setup) as `http`.

| Option | Default | Purpose |
| --- | --- | --- |
| `headers` | `{}` | An object, or a function returning one, read on every request. Added to `Accept: application/json` and `X-Requested-With: XMLHttpRequest`. |
| `credentials` | `'same-origin'` | The `credentials` setting of `fetch`. |

`get` leaves out parameters that are `null` or `undefined` and writes booleans as `1` and `0`.
A response with status 204 resolves to `{ data: null }`.

Any object with the same two methods works as a client, for example a wrapper around the
HTTP library the application already uses:

```js
const http = {
    get: (url, { params, signal } = {}) => api.get(url, { params, signal }),
    send: (url, method, body) => api.request({ url, method, data: body }),
};
```

What the server has to answer is described per component under
[Server contracts](/contracts/datagrid).

## View state

`viewState` is for an application whose router swaps pages without a reload and wants a view
to come back as it was left. The data table is the consumer: it hands over the rows of the
views it has shown and takes them back on the next mount.

| Member | Purpose |
| --- | --- |
| `restored` | What was kept from the last visit, keyed as the views registered it, or `null`. |
| `register(key, snapshot)` | Called by a view on mount. `snapshot` is a function returning what to keep. |
| `unregister(key)` | Called by a view before it unmounts. |
| `navigateEvent` | Optional. The name of a cancellable `document` event the router fires before a history move, with `detail.history` and `detail.url`. A view cancels it for moves it handles itself. |
| `historyState(url, current)` | Optional. Returns the history entry state a view writes for `url`, for a router that keeps its own bookkeeping there. |

An application with full page loads, or with a router that needs none of this, leaves the
option out.

## Icons

Cape renders icons but ships no icon set, only the glyphs its own components draw. Provide
your set once, and replace any built-in glyph in the same place, see [Icons](/components/icon).

## Hosts for confirm and toasts

Questions and notices need their host once on the page. See [Hosts](/components/confirm).

```vue flavour=vue
<ConfirmHost />
<ToastHost />
```

```html flavour=html
<cape-confirm-host></cape-confirm-host>
<cape-toast-host></cape-toast-host>
```
