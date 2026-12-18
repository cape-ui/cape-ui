---
title: Components
description: Every component of Cape UI, by topic.
---

# Components

Every component comes from one entry. Nothing is registered globally: import what a view uses
where it uses it.

```js
import { Button, Modal, Combobox } from '@cape-ui/cape-ui/vue';
```

Stylesheet and plugin setup are described under [Installation](/installation).

<ComponentIndex />

## Conventions

- **Wording is yours.** Every visible string is an option with a neutral English default, or
  goes through the translator the application provides.
- **Controlled by default.** Overlays take `open` and emit `close`; they never close
  themselves. That is what lets a view refuse to close a form with unsaved changes.
- **One height for controls.** Inputs, select triggers and buttons share 36 pixels at
  `size="md"`, so a row of mixed controls reads as one line.
- **Icons come from the application.** The library ships a few built-in icons and no icon
  set; components that draw an icon by name take it from a provider, see [Icon](/components/icon).
- **Two services need a host.** [Confirm](/components/confirm) and [Toast](/components/toast)
  are provided once in the root component and used from anywhere below it.
