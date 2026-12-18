---
title: EditButton
group: Actions
order: 4
description: A pencil that appears beside a value when the pointer rests on it.
---

# EditButton

A small pencil beside a value that can be edited. It stays hidden until the pointer rests on the value or the keyboard reaches it.

```js
import { EditButton } from '@cape-ui/cape-ui/vue';
```

## Examples

```example edit-button/ProjectName
Renaming in place
Hover the name to see the pencil. The surrounding element carries the class `group/edit`; the click swaps the text for a field. `size` is `sm` (the default) or `md`.
```

```example edit-button/ContactDetails
One pencil per row
Each row is its own `group/edit`, so only the pencil of the row under the pointer shows. `size="md"` matches text of normal size.
```

## Notes

The button shows on hover of its nearest ancestor with the class `group/edit`. Without such an ancestor it is only reachable by keyboard.

## API

```api
actions/EditButton
```
