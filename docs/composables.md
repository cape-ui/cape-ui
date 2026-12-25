---
description: The Vue composables of Cape UI for translation, requests, navigation and components of your own.
---

# Composables

Everything below is exported from `@cape-ui/cape-ui/vue` and works inside any Vue component. The Vue
components bind the [controllers of the core](/core) through one composable of their own.

```js
import { useViewWidth, useSortableTiles, useOptionSearch, useTranslator, useHttpClient } from '@cape-ui/cape-ui/vue';
```

The composables of a list (`useDataTable`, `useSelection`, `useViewProfiles`,
`useColumnPicker`, `useAutoMobileMode`, `useFilterPanelDock`) are shown in
[List views in Vue](/vue-list-views); `useConfirm` under
[Confirm](/components/confirm), `useToast` under [Toast](/components/toast); `useIcons` under [Icons](/components/icon).

## Host hooks

What the application handed to the `cape` plugin, or to a provider further up, is read with
these. Each has a working default, so a component of your own can use them without checking.
See [Installation](/installation#setup) for the providing side.

Each option of the setup also has a provider, called in a component's `setup`, that sets it for
the components below:

| Option | Provider | Consumer |
| --- | --- | --- |
| `theme` | `provideTheme(theme)` | `useTheme(section?)` |
| `t`, `locale` | `provideTranslator({ t, locale })` | `useTranslator()` |
| `http` | `provideHttpClient(client)` | `useHttpClient()` |
| `navigate` | `provideNavigator(navigate)` | `useNavigator()` |
| `viewState` | `provideViewState(keeper)` | `useViewState()` |

### `useTranslator()`

```js
const { t, locale } = useTranslator();

t('Delete :count products', { count: 12 });
```

| Returns | Meaning |
| --- | --- |
| `t(key, replace?)` | The application's translator. Without one it returns the key with its `:token` placeholders filled in. |
| `locale` | The application's locale, `'en'` without one. |

`provideTranslator({ t, locale })` sets both for a subtree.

### `useHttpClient()`

```js
const http = useHttpClient();

const { data } = await http.get('/api/brands', { params: { q: 'ac' } });
await http.send('/api/brands/4', 'PATCH', { name: 'Acme' });
```

Returns the request client: the one the application provided, otherwise the built-in `fetch`
client. Its two methods are described under
[The request client](/installation#the-request-client). `provideHttpClient(client)` sets it for
a subtree.

### `useNavigator()`

```js
const navigate = useNavigator();

navigate('/invoices/1042');
```

Returns the function that moves the application to another address. Without one provided it
loads the page. `provideNavigator(navigate)` sets it for a subtree.

### `useViewState()`

Returns the view-state keeper the application provided, or `null`. Its members are listed
under [View state](/installation#view-state). `provideViewState(keeper)` sets it for a
subtree.

### `useTheme(section?)`

```js
const theme = useTheme();
const { variants, sizes } = useTheme('button');
```

Returns the theme in effect, or one section of it. See [Theming](/theming#the-theme-object).
`provideTheme(theme)` layers a theme over it for a subtree.

`provideButtonDefaults()`, `provideCardDefaults()` and the `BUTTON_DEFAULTS_KEY` /
`CARD_DEFAULTS_KEY` symbols from before the theme keep working and win over the theme where
both are set.

### `useTeleportTarget()`

Returns a computed with the element or selector overlays are rendered into, `'body'` by
default. `provideTeleportTarget(target)` changes it for a subtree; it takes a selector, an
element or a ref of either. The `Lightbox` uses it so that menus opened inside it stay inside
it.

## `useViewWidth(options)`

Gives a view a maximum width and tells it how much room its parent offers. Every full-page
view root uses it instead of a `max-w-*` class, so all views share one measure and a view can
widen itself when a side panel docks.

```vue
<script setup>
import { useViewWidth } from '@cape-ui/cape-ui/vue';

const { root, rootStyle, availableWidth } = useViewWidth();
</script>

<template>
    <div ref="root" :style="rootStyle" class="cape-view products-view mx-auto w-full">
        …
    </div>
</template>
```

| Option | Default | Meaning |
| --- | --- | --- |
| `baseWidth` | `1536` (`VIEW_BASE_WIDTH`) | The width the view is designed for, in pixels. |
| `extraWidth` | `null` | A ref of extra pixels to add — a docked panel's width, for example. |

| Returns | Meaning |
| --- | --- |
| `root` | Bind it to the view's root element with `ref="root"`. |
| `rootStyle` | `{ maxWidth, '--table-toolbar-h' }` — bind with `:style`. |
| `availableWidth` | A ref with the parent element's current width, kept current by a `ResizeObserver`. Use it to decide when a layout is "narrow" instead of guessing from media queries. |

`VIEW_BASE_WIDTH` and `VIEW_TOOLBAR_HEIGHT` (`'61px'`) are exported alongside for code
that needs the same constants. See [Layout & Styling](/styling).

## `useSortableTiles(options)`

Pointer-driven reordering for a strip or grid of tiles — photos, cards, chips. The tile
follows the pointer, the others open a gap as a preview, and the list is reordered as the
pointer travels rather than once on release.

```vue
<script setup>
import { ref, computed } from 'vue';
import { useSortableTiles } from '@cape-ui/cape-ui/vue';

const container = ref(null);
const photos = ref([...]);

const tiles = useSortableTiles({
    container,
    list: photos,
    attribute: 'data-tile',
    onReorder: (ordered) => save(ordered.map((photo) => photo.id)),
    enabled: computed(() => photos.value.length > 1),
});
</script>

<template>
    <div ref="container" class="flex gap-2" @pointermove="tiles.move" @pointerup="tiles.drop" @pointercancel="tiles.cancel">
        <div
            v-for="(photo, index) in photos"
            :key="photo.id"
            :data-tile="photo.id"
            :style="tiles.styleFor(index)"
            @pointerdown="tiles.grab(index, $event)"
        >
            <img :src="photo.thumb" alt="">
        </div>
    </div>
</template>
```

| Option | Default | Meaning |
| --- | --- | --- |
| `container` | required | Ref of the element the tiles sit in. Pointer capture is taken here, because a tile that moves loses its own capture. |
| `list` | required | Ref of the array to reorder. It is reordered **in place** during the drag. |
| `attribute` | `'data-tile'` | The attribute that marks a tile. |
| `onReorder(list)` | `null` | Called with the final order once the drop has settled. |
| `enabled` | `null` (always) | A ref or getter; dragging is ignored while it is false. |
| `threshold` | `0` | Pixels the pointer must travel before a press becomes a drag. At `0` the press itself starts the drag and swallows the click; above it, a click on the tile or a button inside it still lands. |

| Returns | Meaning |
| --- | --- |
| `grab(index, event)`, `move(event)`, `drop(event)`, `cancel()` | The handlers to wire to pointer events. |
| `styleFor(index)` | The inline style for a tile: the held one follows the pointer without a transition, the rest may animate. |
| `held(index)`, `settlingAt(index)` | Whether a tile is the one being dragged, or the one settling into place after a drop. |
| `heldIndex`, `heldOffset`, `settling`, `settleIndex` | The underlying refs, for custom rendering. |
| `measureSlots()` | Re-measure the grid, for the rare case where tiles change size mid-drag. |
| `wasDragged()` | Whether the last press became a drag, then resets. A click handler calls it to ignore the click that ends a drag. |

Because the list is reordered before `onReorder` runs, the strip never snaps back while
the save request is in flight. A drag starts with the primary button only. With a
`threshold`, `onReorder` runs only when the press actually became a drag.

The held tile's `translate` is written onto the element directly, not through `styleFor()`,
so the list does not re-render on every pointer move and a surrounding `<TransitionGroup>`
glides instead of jittering.

```vue
<div
    v-for="(card, index) in cards"
    :key="card.id"
    :data-tile="card.id"
    :style="tiles.styleFor(index)"
    @pointerdown="tiles.grab(index, $event)"
    @click="tiles.wasDragged() || open(card)"
>
```

with `useSortableTiles({ container, list: cards, threshold: 3 })`.

## `useSlider(settings)`

The carousel logic behind the stage of the [Gallery](/components/gallery), for a slider of your
own: `useSlider({ count, loop, width, start })`, where `count`, `loop` and `width` are getters.
Returns `index`, `target`, `offset`, `animating`, `prevIndex`, `nextIndex`, `step`, `goTo`,
`drag`, `release`, `reset`, `interrupt` and `wrap`.

## `useOptionSearch(settings, query)`

The searchable list behind the selects, for a select of your own. It normalises the options,
filters and ranks them against the query, keeps the parents of a match in a tree, and asks the
server while typing when `fetchOptions` is given.

```js
import { ref } from 'vue';
import { useOptionSearch } from '@cape-ui/cape-ui/vue';

const props = defineProps({
    options: { type: [Object, Array], default: () => ({}) },
    fetchOptions: { type: Function, default: null },
    fetchDelay: { type: Number, default: 150 },
    searchValues: { type: Boolean, default: false },
    maxOptions: { type: Number, default: 60 },
    keepAncestors: { type: Boolean, default: false },
});

const query = ref('');
const { filtered, known, loadingOptions, reset } = useOptionSearch(props, query);
```

`settings` is read reactively, so a component passes its props.

| Setting | Meaning |
| --- | --- |
| `options` | An array of `{ value, label, … }`, or an object of `value: label` pairs. |
| `fetchOptions(query)` | Optional. Resolves to options for the typed query; the list then comes from the server instead of being filtered locally. |
| `fetchDelay` | Debounce for `fetchOptions`, in milliseconds. |
| `searchValues` | Also match the query against the values. |
| `maxOptions` | Cap on the returned list; `0` or less means no cap. |
| `keepAncestors` | For a flat list in tree order with a `depth` per option: keep the entries a match sits under. |

| Returns | Meaning |
| --- | --- |
| `filtered` | Computed: the options to show for the current query. Local matches are ranked: exact value, exact label, label prefix, value prefix, then the rest. |
| `known` | Computed: the offered options plus what the server sent, for looking up the label of a value. |
| `normalizedOptions` | Computed: `options` as an array of objects. |
| `remoteOptions` | Ref: what the last `fetchOptions` call returned, `null` before the first. |
| `loadingOptions` | Ref: `true` while a fetch is pending. |
| `normalize(raw)` | Turns an array or an object of pairs into an array of option objects. |
| `reset()` | Forgets what the server sent and cancels a pending fetch. |
