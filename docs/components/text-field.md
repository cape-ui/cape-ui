---
title: TextField
group: Forms
order: 2
description: A single line of text.
---

# TextField

A single line of text: names, addresses, search terms, passwords. Native input attributes such as `autocomplete` or `maxlength` pass straight through to the input.

```js
import { TextField } from '@cape-ui/cape-ui/vue';
```

## Examples

```looks TextField
sizes: field.sizes
states: disabled, readonly, invalid, loading, mono
class: w-36
model: "Rotterdam"
props: {"ariaLabel": "City"}
size-note: `size` is `sm`, `md` (the default) or `lg`, the heights of every field.
state-note: `disabled`, `readonly`, `invalid`, `loading`; `mono` sets a fixed-width face.
```

```example text-field/Profile
Fields of a form
Inside a `FormField` the label points at the field; `type` picks the keyboard and the browser's own help.
```

```example text-field/CustomerSearch
Filtering a list
The `leading` slot holds a magnifier; the list answers every keystroke.
```

```example text-field/Subdomain
Checking a value while typing
`loading` puts a spinner at the end of the field until the lookup is back; the answer shows through the surrounding `FormField`.
```

```example text-field/ApiKey
Something to click inside the field
The `trailing` slot takes a small control, here an `IconButton` in `size="xs"` that reveals a secret. A `Button` with a word fits as well; the text ends before it, however wide it is. `mono` and `readonly` suit a value that is copied, not typed.
```

## Notes

`icon` names an icon of the application's [icon set](./icon); without a set, use the `leading` slot.

## API

```api
forms/TextField
```
