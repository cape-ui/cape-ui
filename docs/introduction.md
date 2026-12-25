---
description: What Cape UI contains, how its layers fit together and what the application provides.
---

# Introduction

Cape UI is a UI library. It contains the whole interface of an application: basic controls,
overlays, a server-driven data table, an image and video gallery, a global search and a file
manager.

## How it is built

Cape UI is made of layers. Each one works without the ones below it in this table.

| Layer | Contents | Needed |
| --- | --- | --- |
| [Core](/core) | What a component does: its state, its keyboard handling, its positioning and its requests. No markup and no framework. | Always |
| [Theme](/theming) | The design tokens and the classes of the components. | For the finished look |
| [Components](/components/) | The finished markup, written the way each framework writes it, or as HTML elements for a page without one. | Optional |
| [Blocks](/blocks/) | Whole screens built from the components, to copy into a project. | Optional |

Most applications use the components and never touch the core. The core alone is for building a
component of your own, with your own markup.

The components are the same everywhere, with the same look and the same behaviour. The code of
every example has one tab per framework available today. The choice holds on every page.

## What it contains

| Area | Contents | Page |
| --- | --- | --- |
| Components | buttons, fields, selects, date fields, inline editing, modals, menus, toasts, cards and tabs, and the larger ones: [data table](/components/data-table), [gallery](/components/gallery), [search](/components/global-search) and [file manager](/components/file-manager) | [Components](/components/) |
| Blocks | whole screens built from the components, to copy into a project | [Blocks](/blocks/) |
| Foundations | tokens and the theme object, layout conventions | [Theming](/theming), [Layout & Styling](/styling) |

## No backend

Cape knows no backend. It does not ship routes, controllers or a server package, and it does
not assume a framework on the other side.

Most components need no server at all. The three that do are the datagrid, the search and the
file manager. Each of them:

- receives every address as an option from the application,
- sends every request through the request client the application provides, and
- expects the answers described in its contract page.

| Component | Contract |
| --- | --- |
| Datagrid | [Datagrid: server contract](/contracts/datagrid) |
| Search | [Search: server contract](/contracts/search) |
| File manager | [File manager: server contract](/contracts/file-manager) |

Any backend that answers these requests works, in any language. Laravel is one possible
backend: the optional package [`cape-ui/laravel-php`](/laravel) implements the three contracts.

## What the application provides

Cape leaves four decisions to the application and takes them once, at the start; see
[Setup](/installation#setup).

| Hook | Purpose |
| --- | --- |
| Theme | defaults and class tables of the components |
| Translator and locale | the wording the components bring is English source text passed through `t` |
| Request client | how requests are made: headers, credentials, authentication |
| Navigator | how the application moves to another address, for example a router's `push` |

All of them are optional. Without them the components use the default theme, English
wording, a plain `fetch` client and a full page load for navigation.

## Entries

The components of each framework come from an entry of their own. The import line at the top
of every component page shows it.

| Import | Contents |
| --- | --- |
| `@cape-ui/cape-ui` | the core: controllers, theme, style tables, formatting, the request client |
| `@cape-ui/cape-ui/css/theme.css` | design tokens (`cape-*`) |

## Requirements

Current browsers. What a framework needs on top, such as a version or a build, is part of
[Installation](/installation).
