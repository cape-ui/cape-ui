---
title: Button
group: Actions
order: 1
description: Starts an action or leads somewhere.
---

# Button

Starts an action or leads somewhere. With `href` it renders as a link and keeps the same look.

```js
import { Button } from '@cape-ui/cape-ui/vue';
```

## Examples

```looks Button
variants: button.variants
sizes: button.sizes
states: loading, disabled
content: Save changes
variant-note: How they combine is shown under [In use](#example-button-inuse).
size-note: `size` is `xs`, `sm`, `md` (the default) or `lg`.
state-note: `loading` shows a spinner and blocks a click; `disabled` locks the button.
```

```example button/InUse
In use
The second action beside the main one is `secondary`, whether the main one is `primary` or `cta`. A button that stands alone is `outlined`; one that repeats on every row is `ghost`.
```

```example button/Saving
Saving with feedback
`loading` shows a spinner and blocks a second click until the request is back.
```

```example button/SplitMenu
Main action with alternatives
The `menu` slot turns the button into a split button: the label runs the usual action, the chevron opens the rarer ones.
```

```example button/AsLink
As a link
With `href` the button is a real link and keeps its look: it opens in a new tab on a middle click and shows its address on hover. `target` works as on any link.
```

## API

```api
actions/Button
```
