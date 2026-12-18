---
title: FormModal
group: Overlays
order: 2
description: A modal around a form, with Cancel and Save already in place.
---

# FormModal

A modal around a form, with Cancel and Save already in place. Enter in a field and the submit button both emit `submit`; everything that closes it emits `cancel`.

```js
import { FormModal } from '@cape-ui/cape-ui/vue';
```

## Examples

```example form-modal/NewContact
A form in a window
A `FormModal` is a modal around a form: `title`, the fields in the default slot, and a footer with `cancel-label` and `submit-label`. `busy` shows the request running; it emits `submit` and `cancel`.
```

```example form-modal/Sizes
Sizes and the variant of the main button
`size` is `sm`, `md`, `lg`, `xl` or `full`. `submit-variant` takes a button variant, such as `cta` (the default), `primary` or `danger`.
```

```example form-modal/Invite
Submit only when it can work
`submit-disabled` keeps the button off until the address is valid; `submit-label` names what happens.
```

```example form-modal/Archive
A consequential step
`submit-variant="danger"` for what is hard to take back, here guarded by typing the project name.
```

## API

```api
overlays/FormModal
```

## Notes

- It closes nothing by itself: set `open` to false in `cancel`, and in `submit` once the request has succeeded.
- A click on the backdrop does not close it by default, so a half-filled form is not lost to a stray click. Escape and the cross emit `cancel`.
- Slots: default (the fields), `title`, and `footer` to replace both buttons; a button of your own with `type="submit"` still submits the form.
