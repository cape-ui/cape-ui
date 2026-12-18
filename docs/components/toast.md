---
title: Toast
group: Overlays
description: A short message that floats over the page and leaves on its own.
---

# Toast

A short message that floats over the page and leaves on its own. The application sets it up once; after that any component reports with `toast.success('…')`.

```js
import { ToastHost, provideToasts, useToast } from '@cape-ui/cape-ui/vue';
```

## Examples

```example toast/Variants
Variants
`toast.neutral`, `toast.info`, `toast.success`, `toast.warning` and `toast.danger` take a message and an optional title; `neutral` is the default; `toast.clear` removes all. `ToastHost` draws them and `close-label` names the close button.
```

```example toast/Saved
After saving
`toast.success(message, title)` once the request is back. The line at the bottom shows how long the message stays.
```

```example toast/FailedUpload
A failed upload, and trying again
The error is told as a toast, the way out stays in the page: the row itself offers the retry. `dismiss` removes the old error when the next attempt starts.
```

```example toast/Undo
Undo
`action: { label, run }` adds one button. A click runs it and takes the message away; the message still leaves on its own after its time.
```

```example toast/LongRunning
A message that waits for the result
`duration: 0` keeps a toast until it is dismissed; the returned id removes it when the work is done.
```

## Setup

Set up once for the whole application:

```vue flavour=vue
<!-- App.vue -->
<script setup>
import { ToastHost, provideToasts } from '@cape-ui/cape-ui/vue';

provideToasts();
</script>

<template>
    <main>…</main>
    <ToastHost />
</template>
```

```html flavour=html
<cape-toast-host></cape-toast-host>
```

After that a message is one call, from anywhere:

```js flavour=vue
import { useToast } from '@cape-ui/cape-ui/vue';

const toast = useToast();

toast.success('The address is now on all invoices.', 'Address saved');
```

```html flavour=html
<script>
    Cape.toast.success('The address is now on all invoices.', 'Address saved');
</script>
```

Without a host the messages are shown nowhere.

## API

```api
overlays/ToastHost
```

`toast` is a function with these members:

| Call | Purpose |
| --- | --- |
| `toast(message)` or `toast({ variant, title, message, duration, action, color })` | Shows a message and returns its id. `duration` is in milliseconds; `0` keeps it until dismissed. `action` is `{ label, run }`: one button that runs `run` and takes the message away. `color` paints the rail and the icon in a name from the theme's `toast.colors` or any CSS colour or gradient, in place of the variant's. |
| `toast.neutral(message, title?)`, `.info`, `.success`, `.warning`, `.danger` | The same, by variant. |
| `toast.dismiss(id)` | Removes one message. |
| `toast.clear()` | Removes all. |
| `toast.items` | The messages on screen. |

## Notes

- The examples set everything up in one file only because each example is its own small application.
- One action at most, for a quick second thought such as Undo. The message leaves after its time, so anything a person must be able to do later, such as a retry, also stays in the page.
- Something that has a place in the view, such as an invalid field, is better shown there than as a toast.
