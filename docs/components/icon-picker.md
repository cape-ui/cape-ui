---
title: IconPicker
group: Icons
order: 2
description: A field that opens a searchable grid of icons to choose one from.
---

# IconPicker

A field that opens a searchable grid of icons to choose one from. It knows no icons itself: the `sets` you pass say which icons there are, and the value is the chosen icon's name.

```js
import { IconPicker } from '@cape-ui/cape-ui/vue';
```

## Examples

```example icon-picker/Category
An icon for a collection
The parts: the field with the chosen icon and its label, the cross that clears it, and the panel with the search field and the grid. The value is the name. A set lists the names it offers; any icon the [Icon](./icon) component knows can be drawn by its name.
```

```example icon-picker/TwoSets
Several sets, loaded when needed
With more than one set the panel gets a switch. A set with `load` instead of `icons` is loaded when it is first shown, and `owns` tells the picker which set a stored value belongs to. `labels` replaces the wording.
```

In HTML a short list fits into the attribute:

```html flavour=html
<cape-icon-picker sets='[{ "value": "marks", "label": "Marks", "icons": ["cape:solid:star", "cape:solid:clock"] }]'></cape-icon-picker>
```

## API

```api
icons/IconPicker
```

A set in `sets`:

| Field | Purpose |
| --- | --- |
| `value` | The key of the set. |
| `label` | Its name on the switch. |
| `icons` | The icons it offers, as names the Icon component knows: `['cape:solid:star']`. The label shown in the field, in the tooltip and to the search is read from the name; write `{ value, label }` for one of your own. |
| `load()` | Instead of `icons`, for a large set: returns a promise of the same list once the set is shown. An entry may carry a Vue `component` that draws it, for icons the Icon component does not know. |
| `owns(value)` | Whether a stored value belongs to this set, so the picker opens on the right one. Needed with `load` only; a set with `icons` knows its own. |

## Notes

- A stored icon of a set with `load` is shown as soon as the set has loaded. To draw it without loading the set, use the `selected` slot, which receives the `value`.
- For Heroicons there is a ready-made picker with all sets wired up, `HeroiconPicker`, and `NamedHeroicon` draws the icon it stored. A page [without a build](/installation#without-a-build) has both already. In an application with a build they come from `@cape-ui/cape-ui/vue/heroicons` and need the package `@heroicons/vue`.

```vue flavour=vue
<script setup>
import { ref } from 'vue';
import { HeroiconPicker, NamedHeroicon } from '@cape-ui/cape-ui/vue/heroicons';

const icon = ref('heroicon-o-home');
</script>

<template>
    <HeroiconPicker v-model="icon" />
    <NamedHeroicon :name="icon" class="size-6" />
</template>
```

```html flavour=html
<cape-heroicon-picker value="heroicon-o-home"></cape-heroicon-picker>
<cape-named-heroicon name="heroicon-o-home" class="size-6"></cape-named-heroicon>
```
