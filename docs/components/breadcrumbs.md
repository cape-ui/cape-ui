---
title: Breadcrumbs
group: Layout
description: The trail from the top of the application down to the current page.
---

# Breadcrumbs

The trail from the top of the application down to the current page. The last entry is the page itself and is never a link.

```js
import { Breadcrumbs } from '@cape-ui/cape-ui/vue';
```

## Examples

```example breadcrumbs/Trail
A trail above a record
`items` is the trail. An entry with `href` is a link, one without is plain text, and the last one is the current page. A click on a link emits `navigate`.
```

```example breadcrumbs/FolderPath
Walking through folders
The trail is built from the path the person has walked. `navigate` hands over the entry, so a click cuts the path back to that folder.
```

```example breadcrumbs/Narrow
Where there is little room
The trail wraps onto further lines, and a label longer than a line is cut off with an ellipsis.
```

## API

```api
layout/Breadcrumbs
```

## Notes

`navigate` is emitted with `(item, event)` for the linked entries only; prevent the default to route by yourself. The item is the object you passed, so it may carry fields of your own, as `depth` does in the folder example.
