---
title: AppShell
group: Layout
order: 1
description: The frame of a page with header, navigation, content, a column beside it and a footer.
---

# AppShell

The frame of a page: a sticky header, a navigation column that becomes a drawer on small screens, the content, an optional column beside it and a footer. The page scrolls as a whole; only the navigation scrolls on its own. This documentation is built from it: the bar above, the tree on the left and the list of headings on the right are its slots.

```js
import { AppShell } from '@cape-ui/cape-ui/vue';
```

## Examples

The shell is made for a whole page. To keep it from taking over this one, each example sits in a box of fixed height that scrolls in place of the window; the notes below say what that changes.

```example app-shell/Frame
Header, navigation, content and footer
The regions of the shell are slots: `header`, `sidebar`, the content in the default slot, `aside` and `footer`. Below 64rem of window width the sidebar gives way to a menu button in the header, which opens the same slot as a drawer; `navigation-open` holds whether it is open.
```

```example app-shell/BackOffice
The frame of a back office
The header holds the product and the person, the sidebar a `NavTree` with counts, the content starts with `Breadcrumbs`. Choosing an entry swaps the content without leaving the page.
```

```example app-shell/ReadingPage
A reading page with a column beside it
Without a `sidebar` there is no menu button and no drawer. The `aside` slot stays beside the content while it scrolls and shows from 80rem of window width.
```

## API

```api
layout/AppShell
```

## Notes

Use one shell per page, as the outermost element. It is at least as tall as the window, its header sticks to the top of the window, and the drawer with its backdrop covers the whole screen, locks page scrolling and closes on Escape or when the window grows wide enough for the column.

The breakpoints follow the window, not the shell's own width. The examples above contain the shell with a wrapper that has a `transform` and hides its overflow, an inner element that scrolls, and two style rules that replace the window height the shell and its sidebar measure themselves by. On a real page none of that is needed.

The header is 3.5rem tall; the sidebar and the aside start beneath it. The drawer does not close by itself after a click on a link: set `navigation-open` to `false` in your `navigate` handler or when the route changes.
