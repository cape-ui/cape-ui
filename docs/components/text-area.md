---
title: TextArea
group: Forms
description: Several lines of text.
---

# TextArea

Several lines of text: a note, a message, a description. It keeps a fixed height by default and grows with its text when `autoresize` is on.

```js
import { TextArea } from '@cape-ui/cape-ui/vue';
```

## Examples

```looks TextArea
sizes: field.sizes
states: disabled, readonly, invalid, mono
class: w-56
model: "Leave the parcel with the neighbour."
props: {"rows": 2, "ariaLabel": "Note"}
size-note: `size` is `sm`, `md` (the default) or `lg` and sets the type size.
state-note: `disabled`, `readonly`, `invalid`; `mono` sets a fixed-width face.
```

```example text-area/DeliveryNote
A note on a form
`rows` sets the height; the label, the hint and the error come from the surrounding `FormField`.
```

```example text-area/Reply
Growing with the text
With `autoresize` the field starts at `rows` and grows up to `max-rows`, then scrolls.
```

```example text-area/PasteList
Pasted data
`mono` lines up pasted rows. Here every line becomes an invitation.
```

## API

```api
forms/TextArea
```
