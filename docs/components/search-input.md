---
title: SearchInput
group: Data
description: The search field of a list toolbar.
---

# SearchInput

The search field that opens a list toolbar: a magnifier, the text, and a clear button once there is something to clear. It is 36 pixels tall like every other toolbar control and brings a width of its own.

```js
import { SearchInput } from '@cape-ui/cape-ui/vue';
```

## Examples

```example search-input/Stations
Filtering a list while typing
The value is the text and `placeholder` words the empty field. The clear button only emits `clear`, so the caller decides what clearing means.
```

```example search-input/Scanner
Scanning one code after another
Enter leaves the text selected, so the next scan or the next word typed overwrites it. The component has the methods `focus()` and `selectAll()`.
```

## Notes

- In a server-driven list the value is `state.q` of the [table state](./data-table). Send every new value to its `onSearchInput`, which waits for a pause before it asks the server, and `clear` to `clearSearch`.
- Enter selects the whole term, so a barcode scanner's next scan overwrites the previous one instead of appending.

## API

```api
datagrid/SearchInput
```
