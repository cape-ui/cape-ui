---
title: CodeBlock
group: Layout
description: Source code on a dark panel with a button that copies it.
---

# CodeBlock

Source code on a dark panel with a button that copies it. It does not highlight anything itself: it shows the text of `code`, or the markup a highlighter of your choice produced.

```js
import { CodeBlock } from '@cape-ui/cape-ui/vue';
```

## Examples

```example code-block/FileAndLanguage
With a file name and a language
The parts: a header with `filename` and `language`, the copy button, and the body with the `code`. A long line scrolls sideways inside the panel instead of wrapping.
```

```example code-block/Plain
A command to copy
`code` is the text. The button in the corner copies it and shows a check mark for two seconds.
```

```example code-block/Highlighted
Highlighted markup
The default slot takes a `pre` with coloured spans, here written by hand; a highlighter's output goes in the same way. Keep passing `code` so the button copies the plain source.
```

```example code-block/Output
Output that is not for copying
`copyable` set to `false` leaves the button out, for a log that grows while a job runs.
```

## API

```api
layout/CodeBlock
```

## Notes

The panel is dark in both schemes, so highlighting colours have to be picked for a dark background only.

Without `code` the button copies the text of whatever the slot rendered. `language` is a caption and a `data-language` attribute, nothing more. The block carries `data-prose-reset`, so it keeps its look inside `Prose`.
