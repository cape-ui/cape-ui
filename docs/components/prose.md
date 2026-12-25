---
title: Prose
group: Layout
description: Gives plain HTML the look of an article.
---

# Prose

Gives plain HTML the look of an article: headings, paragraphs, lists, links, quotes, tables and code get their type and spacing without a class on any of them. It is meant for content you do not write tag by tag, such as rendered Markdown or text from an editor. The text of this documentation is set by it.

```js
import { Prose } from '@cape-ui/cape-ui/vue';
```

## Examples

```example prose/Article
An article
`Prose` styles the plain elements inside it: headings, paragraphs, lists, links, quotes, tables and code. `as` chooses the element of the wrapper; `data-prose-reset` leaves an area alone.
```

```example prose/Reset
A component inside the text
Whatever sits inside `data-prose-reset` is left alone, so a component placed in the article is not restyled by it.
```

## API

```api
layout/Prose
```

## Notes

The class `not-prose` does the same as `data-prose-reset`. `CodeBlock` and `PageLinks` carry the attribute themselves.

A reset cannot be undone further in: a `Prose` nested inside a reset area styles nothing.

On a phone a table wider than the screen scrolls sideways on its own.

The rules have no specificity of their own, so any utility class on an element inside still wins. Headings get a `scroll-margin-top` of 5rem to land below a sticky header.
