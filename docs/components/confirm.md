---
title: Confirm
group: Overlays
description: A yes-or-no question asked from code, answered as a promise.
---

# Confirm

A yes-or-no question asked from code, answered as a promise. The application sets it up once; after that any component asks with `await confirm({ … })` and gets `true` or `false`.

```js
import { ConfirmHost, provideConfirm, useConfirm } from '@cape-ui/cape-ui/vue';
```

## Examples

```example confirm/Variants
Variants
`confirm` takes `title`, `message`, `confirmLabel`, `cancelLabel` and `variant`: `primary` (the default) or `danger`. It resolves to yes or no; `ConfirmHost` draws the question.
```

```example confirm/DeleteRow
Before deleting
`variant="danger"` colours the title and the confirming button. The labels say what happens instead of Yes and No.
```

```example confirm/Publish
Before a step that others will see
The default variant for a question that is not destructive. The action runs only after the promise resolves to `true`.
```

```example confirm/Discard
Discarding changes
A question without a title; line breaks in `message` are kept.
```

## Setup

Set up once for the whole application:

```vue flavour=vue
<!-- App.vue -->
<script setup>
import { ConfirmHost, provideConfirm } from '@cape-ui/cape-ui/vue';

provideConfirm();
</script>

<template>
    <main>…</main>
    <ConfirmHost />
</template>
```

```html flavour=html
<cape-confirm-host></cape-confirm-host>
```

After that a question is one call, from anywhere:

```js flavour=vue
import { useConfirm } from '@cape-ui/cape-ui/vue';

const confirm = useConfirm();

async function removeBerth() {
    if (await confirm({ title: 'Delete berth 4?', variant: 'danger', confirmLabel: 'Delete' })) {
        …
    }
}
```

```html flavour=html
<cape-button id="remove" variant="danger">Delete berth 4</cape-button>

<script>
    document.getElementById('remove').addEventListener('click', async () => {
        if (await Cape.ask({ title: 'Delete berth 4?', variant: 'danger', confirmLabel: 'Delete' })) {
            // Delete it here.
        }
    });
</script>
```

Without a host every question is answered with `false`: a missing dialog must never delete
anything.

## API

```api
overlays/ConfirmHost
```

A question takes:

| Option | Default | Purpose |
| --- | --- | --- |
| `title` | `''` | The question, in bold. |
| `message` | `''` | What follows from saying yes. |
| `confirmLabel` | `'Confirm'` | The confirming button. |
| `cancelLabel` | `'Cancel'` | The declining button, also the name of the close button. |
| `variant` | `'primary'` | `'danger'` for what cannot be undone. |

## Notes

- The examples set everything up in one file only because each example is its own small application.
- Escape, the close button and a click on the backdrop answer `false`. A second question asked while one is open replaces it, and the first counts as declined.
