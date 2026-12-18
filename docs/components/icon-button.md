---
title: IconButton
group: Actions
order: 3
description: A round button that shows only an icon.
---

# IconButton

A round button that shows only an icon. Its required `label` is the accessible name and the tooltip in one, so an icon never stands unexplained.

```js
import { IconButton } from '@cape-ui/cape-ui/vue';
```

## Examples

```looks IconButton
variants: iconButton.variants
sizes: iconButton.boxes
states: disabled
shape: off
icon: cape:solid:star
props: {"label": "Favourite"}
variant-note: `quiet` is the default.
size-note: `size` is `xs`, `sm`, `md` (the default), `lg` or `xl`.
state-note: `disabled` locks the button.
```

```example icon-button/RowActions
Actions of a row
The quiet default keeps a list calm; `variant="danger"` turns red only under the pointer.
```

```example icon-button/Favourite
A toggle
`variant="active"` marks the state that is on; the label says what the next click does.
```

```example icon-button/PlayerControls
Sizes and variants
A larger `primary` button for the main control, smaller quiet ones around it. `disabled` blocks the click and the ripple.
```

```example icon-button/DownloadLink
As a link
With `href` it renders a real link, opened in a new tab unless `target` says otherwise.
```

## API

```api
actions/IconButton
```
