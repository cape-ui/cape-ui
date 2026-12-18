---
title: Checkbox
group: Forms
description: A box that is ticked or not.
---

# Checkbox

A box for a yes or no that takes effect when the form is sent, or for picking several items of a list. Wrap it in a `<label>` so the words beside it can be clicked too.

```js
import { Checkbox } from '@cape-ui/cape-ui/vue';
```

## Examples

```looks Checkbox
sizes: choice.sizes
states: indeterminate, round, disabled
shape: off
model: true
props: {"ariaLabel": "Packed"}
size-note: `size` is `sm`, `md` (the default) or `lg`.
state-note: `indeterminate` is for a box standing in for several that disagree, `round` for things that get done, `disabled` locks it.
```

```example checkbox/Consent
Agreeing before going on
Box and words share one `<label>`. The button waits for the box that is required.
```

```example checkbox/SelectAll
One box for a whole list
`indeterminate` shows that only some of the rows are ticked; a click on it ticks them all.
```

```example checkbox/Checklist
Ticking off a checklist
`round` draws a circle, the shape for things that get done. A box without words beside it needs `aria-label`.
```

## API

```api
forms/Checkbox
```
