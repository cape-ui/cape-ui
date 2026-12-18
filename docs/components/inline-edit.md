---
title: InlineEdit
group: Inline editing
order: 1
description: Edit a value in the place where it is shown.
---

# InlineEdit

Edit a single value where it is shown, without a form around it: the pencil opens the field, Enter saves, Esc cancels. The component never saves on its own; it hands you the new value and you report back through `saving` and `error`.

```js
import { InlineEdit } from '@cape-ui/cape-ui/vue';
```

## Examples

```example inline-edit/Types
Types, sizes and wording
`type` is `text`, `decimal`, `integer` or `textarea`; `size` is `sm` or `lg`. `empty-label` words a missing value, `prefix` and `suffix` stand around it. Click a pencil to see the editor.
```

```example inline-edit/Price
A price in a product sheet
Enter emits `save` with the parsed number, Esc emits `cancel`. While `saving` is true the field is locked; when it turns false without an `error` the editor closes. This server refuses a price below the purchase cost, try 25.
```

```example inline-edit/ProjectName
A heading that can be renamed
`size="lg"` suits a title, and a part's `width` takes a width class for a longer field. The server refuses a name that is taken (try "Atlas"): the editor stays open with the message, so the name can be corrected or given up with Esc.
```

```example inline-edit/Dimensions
Several numbers in one edit
`parts` names the keys of an object value, `separator` and `suffix` are drawn between and after them. `show-previous` keeps the old value in view after a save.
```

```example inline-edit/Note
A longer text
`type="textarea"` saves on Ctrl+Enter (⌘+Enter on a Mac), because Enter starts a new line. `empty-label` stands in for a missing value.
```

## API

```api
editing/InlineEdit
```

## Notes

The contract between the component and the code that saves:

- `save(value)` fires only when the value changed. Enter on an unchanged value simply closes the editor.
- Set `saving` to true while the request runs. When it returns to false and `error` is empty, the editor closes; with an `error` it stays open and shows the message.
- Set `error` before, or together with, turning `saving` off. Clear it on the next `save` and on `cancel`.
- The types `decimal` and `integer` accept a comma or a point, and refuse negative numbers and anything that is not a number: Enter then does nothing. An emptied field saves `null`.
