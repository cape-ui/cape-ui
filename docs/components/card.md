---
title: Card
group: Display
order: 1
description: A framed surface for one thing, with room for a picture, a header and a footer.
---

# Card

A framed surface for one thing: an order, a product, a plan. `Card` brings the frame and the spacing of its parts; `CardMedia` is the picture area on top. A card reacts to the pointer by default, so set `interactive` to `false` on one that only shows something.

```js
import { Card, CardMedia } from '@cape-ui/cape-ui/vue';
```

## Examples

```example card/OrderSummary
Order summary
The parts of a card: the `media` slot with `CardMedia`, the `header` slot, the body in the default slot and the `footer` slot. Here `header` names it, the body carries the lines, `footer` holds the total and the one action.
```

```example card/States
States
`interactive` answers the pointer and is on by default, `active` rings the chosen card, `href` turns the whole card into a link.
```

```example card/ProductPicker
Cards to choose from
With a `label` the whole card is a button that the keyboard reaches too; `active` rings the chosen one. `CardMedia` keeps every picture in the same `ratio`.
```

```example card/LinkCards
Cards as links
With `href` the whole card is a link and keeps the same look.
```

## API

```api
display/Card
display/CardMedia
```

## Notes

`CardMedia` has no shape of its own. Give it a `ratio`, or name one for the whole application in the [theme](/theming#the-theme-object), `card: { mediaRatio: '3 / 2' }`; without either it is as tall as its content.
