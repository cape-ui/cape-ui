---
title: Modal
group: Overlays
order: 1
description: A dialog over the page that holds the keyboard until it is closed.
---

# Modal

A dialog over the page that holds the keyboard until it is closed. It only shows what `open` says: closing means answering its `close` event by setting `open` to false.

```js
import { Modal } from '@cape-ui/cape-ui/vue';
```

## Examples

```example modal/Details
A window with details
The parts of a modal: the `title` in the header with its close button, the content in the default slot, the `actions` slot beside the title and the `footer` slot for the buttons.
```

```looks Modal
sizes: modal.sizes
options: {"auto": {"size": "sm", "align": "auto"}, "center": {"size": "sm", "align": "center"}, "top": {"size": "sm", "align": "top"}}
trigger: Open
content: Monday to Saturday, 08:00 to 18:00.
props: {"title": "Opening hours"}
size-note: `size` is `sm`, `md` (the default), `lg`, `xl` or `full`.
option-note: `align` is `auto`, `center` or `top`.
```

```example modal/Rename
A rename dialog that saves
Enter submits the form, the button shows the request running, and `closable` is switched off meanwhile so the dialog cannot be closed under the request.
```

```example modal/Delete
Confirming a deletion
Without a title the dialog is a plain question. `close-on-backdrop` is off, so a stray click beside it does not answer.
```

```example modal/HeaderActions
Actions beside the title
The `actions` slot puts what acts on the content into the title bar, next to the close button.
```

## API

```api
overlays/Modal
```

## Notes

- Slots: default (the content), `title` (replaces the title text), `actions` (in the title bar), `footer` (right-aligned buttons).
- Sizes are `sm`, `md`, `lg`, `xl` and `full`. `xl` and `full` fill the window and leave scrolling to their content; the others grow with the content and scroll themselves.
- Focus moves to the first control when the dialog opens, Tab stays inside it, and closing puts focus back on the control that opened it.
- For a form with Cancel and Save use [FormModal](./form-modal); for a yes-or-no question asked from code use [Confirm](./confirm).
