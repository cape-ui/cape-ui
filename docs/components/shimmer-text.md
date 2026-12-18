---
title: ShimmerText
group: Display
description: Text a soft shine runs across while something is in progress.
---

# ShimmerText

Text a soft shine runs across while something is in progress: "Thinking …", "Loading the report …". It says that work is going on where a spinner would be too loud. With reduced motion the text stays still.

```js
import { ShimmerText } from '@cape-ui/cape-ui/vue';
```

## Examples

```example shimmer-text/Assistant
Waiting for an answer
The shimmer holds the place of the reply until it arrives.
```

```example shimmer-text/ReportSteps
Naming what is going on
Changing `text` while the work moves on tells the reader which step is running.
```

## API

```api
display/ShimmerText
```

## Notes

The text is a single line and is cut off with an ellipsis when it does not fit. Size and weight come from classes on the component or its surroundings.
