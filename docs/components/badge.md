---
title: Badge
group: Display
order: 2
description: A short label for a state or a count.
---

# Badge

A short label for a state or a count. The variant says how to read it; the words still have to stand on their own, because colour alone is not seen by everyone.

```js
import { Badge } from '@cape-ui/cape-ui/vue';
```

## Examples

```looks Badge
variants: badge.variants
sizes: badge.sizes
content: Published
variant-note: `neutral` is the default. Any other colour comes from `color`, see [Any colour](#example-badge-anycolour).
size-note: `size` is `sm`, `md` (the default) or `lg`.
```

```example badge/ShipmentStatus
Status in a list
One variant per state: `success` is done, `warning` waits, `danger` went wrong, `info` is under way, `neutral` has not started.
```

```example badge/AnyColour
Any colour
`color` takes any CSS colour and tints the badge from it, light and dark alike. It is for categories that carry no verdict, such as boat classes; a status stays a variant, so it follows the theme.
```

```example badge/Palette
A palette of your own
The theme names the colours once under `badge.colors`; a badge takes the name as `color`. A colour changes in one place for the whole application.
```

```example badge/UnreadCounts
Counts
`numeric` sets tabular figures, so a count does not shift its neighbours when it changes.
```

```example badge/WithIcon
With an icon
`icon` names a glyph of the application's own icon set and puts it before the label.
```

## API

```api
display/Badge
```

## Notes

The variants are `neutral`, `primary` and `filled`, which carry no verdict, then `info`, `success`, `warning` and `danger`, the same words as in `Alert` and `Progress`.

A palette is set once with the rest of the theme; every coloured component has one, see [Colours of your own](../theming#colours-of-your-own):

```js flavour=vue
app.use(cape, { theme: { badge: { colors: { dinghy: '#0ea5e9', keelboat: '#6366f1' } } } });
```

```html flavour=html
<script>
    Cape.configure({ theme: { badge: { colors: { dinghy: '#0ea5e9', keelboat: '#6366f1' } } } });
</script>
```

Icons are not shipped with the package: `icon` shows nothing until the application has handed over a set, see [Icon](./icon).
