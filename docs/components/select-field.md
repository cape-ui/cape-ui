---
title: SelectField
group: Selects
order: 999
description: The browser's own select, for the rare case that needs the system's picker.
---

# SelectField

The browser's own `<select>`, styled like the other fields. It is not the way to pick a value in this library: that is the [Combobox](./combobox), or [SelectMenu](./select-menu) for a short list. The browser's list looks different on every system, cannot be styled, searched or cleared and shows no custom rows. Take `SelectField` only where the system's own picker is asked for by name.

```js
import { SelectField } from '@cape-ui/cape-ui/vue';
```

## Examples

```looks SelectField
sizes: field.sizes
states: disabled
class: w-36
model: "walnut"
props: {"options": [{"value": "oak", "label": "Oak"}, {"value": "walnut", "label": "Walnut"}, {"value": "ash", "label": "Ash"}], "ariaLabel": "Wood"}
size-note: `size` is `sm`, `md` (the default) or `lg`, the heights of every field.
state-note: `disabled` locks it.
```

```example select-field/Country
Country in a checkout form
Options are a `{ value, label }` list, as in a [Combobox](./combobox). The option's own value comes back, so a number stays a number.
```

```example select-field/Required
A required choice
With a `placeholder` the field starts empty, as long as the value is `''`. Inside a `FormField` it picks up the label and the error state on its own.
```

```example select-field/Grouped
Grouped options
Plain `<option>` and `<optgroup>` elements between the tags where a flat list is not enough. An option that is `disabled` shows but cannot be picked. In `options` a group is a `disabled` entry followed by entries with `depth: 1`.
```

## API

```api
selects/SelectField
```

## Notes

- Start the value at `''` to show the `placeholder`; the placeholder row itself cannot be picked again.
- With slotted options the value is the option's `value` attribute, always a string.
