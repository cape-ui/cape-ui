---
title: NumberField
group: Forms
description: A number, with a unit or a stepper where it helps.
---

# NumberField

A field for a number: right-aligned, in tabular figures. The value is a number, or `null` while the field is empty.

```js
import { NumberField } from '@cape-ui/cape-ui/vue';
```

## Examples

```looks NumberField
sizes: field.sizes
states: disabled, readonly, invalid
options: {"prefix": {"prefix": "€"}, "suffix": {"suffix": "kg"}, "stepper": {"stepper": true, "decreaseLabel": "One less", "increaseLabel": "One more"}, "align=\"left\"": {"align": "left"}}
class: w-28
model: 24
props: {"ariaLabel": "Amount"}
size-note: `size` is `sm`, `md` (the default) or `lg`, the heights of every field.
state-note: `prefix` and `suffix` put a unit inside the field, `stepper` adds minus and plus. `size` is `sm`, `md` or `lg`. States: `disabled`, `readonly`, `invalid`. Figures stand right unless `align` says otherwise.
```

```example number-field/Price
A price with its currency
`prefix` and `suffix` put a short unit inside the field; `step` sets what the arrow keys add.
```

```example number-field/Cart
Small counts with a stepper
`stepper` puts minus and plus beside the value and stops at `min` and `max`. Name the two buttons with `decrease-label` and `increase-label`.
```

```example number-field/Parcel
Limits that are explained
`min` and `max` guide the browser; what is actually refused is said through `FormField`'s `error`.
```

## API

```api
forms/NumberField
```
