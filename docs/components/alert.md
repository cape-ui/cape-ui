---
title: Alert
group: Display
order: 3
description: A message inside the view, beside what it talks about.
---

# Alert

A message inside the view, beside what it talks about. The first line names the state, a muted sentence says what follows. Use it for something that stays true while the reader looks at the page; a passing result belongs in a toast.

```js
import { Alert } from '@cape-ui/cape-ui/vue';
```

## Examples

```looks Alert
variants: alert.variants
sizes: alert.sizes
wide: true
props: {"title": "Storage is 92% full", "description": "Uploads stop when the last 8 GB are used."}
variant-note: `neutral` is the default. The parts: `title`, `description` (or the default slot), the `icon` slot, the `actions` slot and the close button that `close-label` adds.
size-note: `size` is `sm` for a dense view or a side panel, or `md` (the default).
```

```example alert/FormWarning
A warning above a form
The alert stands where the problem is and goes away once the problem does.
```

```example alert/WithAction
With an action
The `actions` slot puts buttons under the text, for a message the reader can act on at once.
```

```example alert/Dismissible
Dismissible
`close-label` adds a close button and names it. The alert only emits `close`; hiding it is up to you.
```

## API

```api
display/Alert
```

## Notes

`warning` and `danger` are announced at once by screen readers (`role="alert"`), the other variants politely (`role="status"`). Do not use the loud variants for decoration.
