---
title: Collapsible
group: Display
description: A quiet line that folds its details open beneath it.
---

# Collapsible

A quiet line that folds its details open beneath it: a step in a log, an answer, a section of fine print. `open` is yours to hold, and the details are built on first opening, so a long list of closed lines stays cheap.

```js
import { Collapsible } from '@cape-ui/cape-ui/vue';
```

## Examples

```example collapsible/Questions
One open at a time
The parts: `label` is the line, the default slot holds what unfolds, the `icon` slot leads the line. `open` is yours to hold, so opening one line can close the others.
```

```example collapsible/States
States and variants
`open`, an `icon`, `spinning` while a step runs, and the `variant` values `neutral` and `danger`.
```

```example collapsible/FinePrint
Details on demand
The label is the line; the default slot holds what unfolds.
```

```example collapsible/ImportLog
Steps of a running job
`icon` leads the line, `spinning` turns it while the step runs, `variant="danger"` colours it when the step failed. A line without details does not open.
```

## API

```api
display/Collapsible
```

## Notes

A click only asks for the other state; it changes nothing until `open` follows. `icon` names a glyph of the application's [icon set](./icon); the `icon` slot takes any other.
