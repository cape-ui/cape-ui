# Changelog

Until 1.0.0 a minor version may change options, events and class names. Such changes are listed here.

## 0.1.1

- The package is called `@cape-ui/cape-ui`. Up to 0.1.0 it was `@aaix/cape-ui`; change the name in the install, the
  imports, the stylesheet and the CDN links.
- The primary colour is Cape's teal where an application sets none, as in the docs. It was blue; to keep
  blue, set `--color-cape-primary-50` to `-950`, see `docs/theming.md`.
- Stepping a video frame by frame moves one frame on a slow device too; it skipped several.
- A page from the CDN that also loads Tailwind CSS in the browser keeps the dark colours of the
  components, and knows the `cape-*` classes in its own markup.

## 0.1.0

First release.

- A core without a framework: controllers for state, keyboard, positioning and requests.
- Vue components for controls, forms, selects, dates, inline editing, overlays, layout, the data table,
  the gallery, the global search and the file manager.
- The same components as HTML elements.
- Both without a build from a CDN, one script per flavour.
- A theme of CSS variables and class tables, with dark mode.
- Contracts for the servers of the data table, the search and the file manager.

Known limits:

- The file manager is made for a pointer and a wide screen. On a phone it is of limited use.
