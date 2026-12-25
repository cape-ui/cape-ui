---
title: FileManager
group: Data
description: A complete file manager as one component, backed by the application's server.
---

# FileManager

A file manager as one component: volumes, tabs, a folder tree, list and thumbnail views, notes and comments, previews, a trash, uploads and search. It draws and coordinates; the files live on a server. It receives the first folder and the addresses of its endpoints as options, and every later step is a request.

```js
import { FileManager } from '@cape-ui/cape-ui/vue';
```

## Examples

```example file-manager/Shared
A shared volume
The regions: the volumes and the folder tree on the left, the tabs on top, the toolbar with the folder path, the view switch (`list` or `grid`) and the search, the files in the middle, the info column on the right, the status bar and the trash. A backend held in memory answers every request here, so folders can be created, renamed, moved to the trash and restored.
```

## Notes

- Place it as the main content of a page, not inside a card: it fills the width of its container and the height of the window below its own top edge, with a minimum of 480 pixels.
- Narrower than 768 pixels it takes a form for a finger by itself, on a phone as in a narrow column of a wide page. See [On a phone](#on-a-phone).
- `endpoints` and `initial` come from the application's server, which hands both over with the page. The names and shapes are listed in the [file manager contract](/contracts/file-manager).
- Every request goes through the request client the application [provided](/installation#the-request-client); the example brings its own.
- The component keeps the address bar current through `pageUrl` and listens for its keyboard shortcuts on the whole page. <kbd>?</kbd> lists them.
- As a part of another page it takes `embedded`. It then leaves the address bar and the browser's history alone, keeps Back and Forward to itself, fills the height of the element around it (give that element a height) and answers its shortcuts only while the pointer or the focus is on it.

## Guide

`FileManager` is a file manager as one component: several volumes, tabs, a folder tree, list
and thumbnail views, notes and comments, previews, keyboard shortcuts, copy and paste, a
trash, folder uploads and search.

The component draws and coordinates; the files live on a server. It is given the first
folder and the addresses of its endpoints as options, and every later step is a request. The
options, the shapes and all requests are described in the
[file manager contract](/contracts/file-manager); the optional Laravel package
[`cape-ui/laravel-php`](https://github.com/cape-ui/laravel-php) implements it.

```vue flavour=vue
<script setup>
import { FileManager } from '@cape-ui/cape-ui/vue';

defineProps({
    endpoints: { type: Object, required: true },
    initial: { type: Object, required: true },
});
</script>

<template>
    <FileManager page-url="/files" :endpoints="endpoints" :initial="initial" />
</template>
```

```html flavour=html
<cape-file-manager page-url="/files"></cape-file-manager>

<script>
    // `files` is what the server wrote into the page: { endpoints, initial }.
    Object.assign(document.querySelector('cape-file-manager'), files);
</script>
```

`endpoints` and `initial` come from the application: it asks its server for both, or receives
them with the page, before it renders the component.

The component has no events and no slots. The names expected in `endpoints` and the content
of `initial` and `preferences` are listed in the
[contract](/contracts/file-manager#what-the-component-is-given).

### What the application provides


| Hook | Used for |
| --- | --- |
| `http` of the [setup](/installation#the-request-client) | Every request except the two the browser makes itself: the zip download and the `url`, `downloadUrl` and `thumbnailUrl` of a file. |
| `t` | The wording, see [Translations](/installation#translations). |

`FileManager` mounts its own `ConfirmHost` and `ToastHost`; it needs none from the
application.

### Layout


The component fills the width of its container and the height of the window below its own
top edge, with a minimum of 480px. Its root carries the classes `cape-view` and
`cape-file-manager`. Place it as the main content of a page, not inside a card.

### On a phone

The file manager measures its own width, not the window's. Below 768 pixels it changes form:

- The header holds the way up, the open folder's name with its path underneath, the view settings
  (three dots) and the plus for a new folder and uploads. A search field spans the width below it.
- A tap on the folder name opens *Go to*, a sheet with every volume, its folders and its trash.
- Each item is a row of two lines: the name, then the item count or the date and size. Its three
  dots open a sheet with what can be done with it, Details included.
- A tap opens a folder or previews a file. Holding a row for half a second starts selecting: rows
  carry check boxes, a tap adds or removes one, and a bar at the bottom offers Download, Move to,
  Copy and Move to trash.
- In the trash each item is a row of two lines, its original place and the day it was deleted. A
  tap opens a sheet to put it back or delete it permanently.
- Tabs, the folder column, the details column and the shortcut list are not shown. Nothing is
  dragged.

Nothing has to be set for it.

### Linking and history


The component keeps the address bar current. Opening a folder or the trash adds a history
entry, so the browser's back and forward buttons walk through the folders, as do the back and
forward buttons in its toolbar. Selecting a single file replaces the entry, so the address
names that file.

When the page is opened from such a link, the application reads `volume`, `folder` and `file`
from the address and passes the matching folder as `initial.contents` and the file as
`initial.fileId`. With `initial.preview` set to `true` the file opens in the preview at once.
The `trash` parameter is read by the component itself.

### Icons


The glyphs the component draws are built in, like those of every other component, named
`cape:outline:folder`, `cape:outline:trash` and so on; it works without an icon set. An entry of
the same name [provided](/components/icon) by the application replaces one everywhere, and the
`icons` option replaces one inside the file manager only:

```js
const icons = { 'cape:outline:folder': { box: '0 0 24 24', stroke: true, html: '<path … />' } };
```

### Keyboard


<kbd>?</kbd> opens the list of shortcuts inside the component. On macOS the modifier is
<kbd>⌘</kbd>, elsewhere <kbd>Ctrl</kbd>; <kbd>⌥</kbd> stands for <kbd>Alt</kbd>.

| Action | Keys |
| --- | --- |
| Move the selection | <kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd> |
| Extend the selection | <kbd>Shift</kbd> + arrows |
| Add to the selection | <kbd>⌘</kbd> / <kbd>Ctrl</kbd> + click |
| Select all | <kbd>⌘A</kbd> / <kbd>Ctrl+A</kbd> |
| Open | <kbd>⌘↓</kbd> / <kbd>Ctrl+↓</kbd>, double-click |
| Enclosing folder | <kbd>⌘↑</kbd> / <kbd>Ctrl+↑</kbd> |
| Preview | <kbd>Space</kbd> |
| Rename | <kbd>Enter</kbd> |
| Move to trash | <kbd>⌘⌫</kbd> / <kbd>Delete</kbd> |
| Undo | <kbd>⌘Z</kbd> / <kbd>Ctrl+Z</kbd> |
| New folder | <kbd>⌘⇧N</kbd> / <kbd>Ctrl+Shift+N</kbd>, or <kbd>⌘⌥N</kbd> / <kbd>Ctrl+Alt+N</kbd> |
| New folder with the selection | <kbd>⌃⌘N</kbd> / <kbd>Ctrl+Alt+Shift+N</kbd> |
| New tab / close tab | <kbd>⌥T</kbd> / <kbd>⌥W</kbd> |
| Open a folder in a new tab | middle-click |
| Copy | <kbd>⌘C</kbd> / <kbd>Ctrl+C</kbd> |
| Paste a copy | <kbd>⌘V</kbd> / <kbd>Ctrl+V</kbd> |
| Move here | <kbd>⌘⌥V</kbd> / <kbd>Ctrl+Alt+V</kbd> |
| Upload files | <kbd>⌘⌥U</kbd> / <kbd>Ctrl+Alt+U</kbd> |
| View as list / as thumbnails | <kbd>⌥1</kbd> / <kbd>⌥2</kbd> |
| Search in this folder | <kbd>/</kbd> |
| Jump to a name | type its first letters |
| Context menu | right-click |

## API

```api
filemanager/FileManager
```
