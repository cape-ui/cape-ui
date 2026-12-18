---
title: Ripple
group: Actions
order: 5
description: A directive that answers a press with a spreading circle.
---

# Ripple

A directive that answers a press with a circle that spreads from the pointer, the feedback `Button` and `IconButton` already have. Use it on a clickable surface of your own.

```js
import { vRipple } from '@cape-ui/cape-ui/vue';
```

## Examples

```example ripple/ChoiceTiles
Clickable tiles
The directive stands on each tile; the circle takes the tile's text colour and is clipped to its shape.
```

```example ripple/Conditional
Switched off by a value
The value `false` keeps the element still, here for a slot that is already taken.
```

## Notes

The directive goes on the element that is pressed:

```vue flavour=vue
<button v-ripple class="rounded-cape-card p-4">Berth 4</button>
<button v-ripple="!taken" class="rounded-cape-card p-4">Berth 5</button>
```

```html flavour=html
<!-- Buttons answer a press on their own. On a surface of your own the ripple needs a framework. -->
<cape-button>Berth 4</cape-button>
```

Pass `false` to switch it off, any other value or none leaves it on. The element becomes `position: relative` and `overflow: hidden` on its first press if it was neither, and nothing is drawn for people who ask for reduced motion.
