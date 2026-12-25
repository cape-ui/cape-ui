---
description: Controllers for state, keyboard, positioning and requests, to build components with your own markup.
---

# Framework-free core

What a component does lives outside any framework. Opening and closing, the keyboard, searching a
list, loading, positioning and picking are written once, in controllers exported from `@cape-ui/cape-ui`.
The components of each framework draw the markup and hand clicks and keys on.

```js
import { createCombobox } from '@cape-ui/cape-ui';
```

The core needs neither the components nor the styles of Cape UI. A component for another framework,
or a page without one, uses the same controller and adds its own markup.

## A complete example

A select with markup and styles of its own. The page needs no build: save it as a file and open it.

```html
<!doctype html>
<html lang="en">
    <head>
        <meta charset="utf-8" />
        <title>Berth</title>
        <style>
            #berth { position: relative; width: 16rem; font-family: system-ui; }
            #berth button { width: 100%; padding: 0.5rem; text-align: left; }
            #berth ul { position: absolute; width: 100%; margin: 0.25rem 0; padding: 0; border: 1px solid #ccc; background: #fff; list-style: none; }
            #berth li { padding: 0.5rem; }
            #berth [data-state='highlighted'] { background: #eee; }
            #berth [data-state='selected'] { font-weight: 600; }
        </style>
    </head>
    <body>
        <div id="berth">
            <button type="button" aria-haspopup="listbox" aria-label="Berth"></button>
            <ul role="listbox" aria-label="Berths" tabindex="-1" hidden></ul>
        </div>

        <script type="module">
            import { createCombobox } from 'https://cdn.jsdelivr.net/npm/@cape-ui/cape-ui/src/core/index.js';

            const field = document.querySelector('#berth');
            const button = field.querySelector('button');
            const list = field.querySelector('ul');

            const settings = {
                modelValue: null,
                emptyValue: null,
                options: [
                    { value: 'north', label: 'North pier' },
                    { value: 'south', label: 'South pier' },
                    { value: 'island', label: 'Island quay' },
                ],
            };

            const combobox = createCombobox({
                read: () => settings,
                emit: (name, value) => { settings.modelValue = value; },
                elements: { trigger: () => field, list: () => list },
            });

            function entry(option, index) {
                const item = document.createElement('li');

                item.id = `berth-${index}`;
                item.role = 'option';
                item.textContent = option.label;
                item.dataset.index = index;
                item.dataset.value = option.value;
                item.dataset.state = combobox.optionState(option, index) ?? '';
                item.ariaSelected = String(combobox.isSelected(option));

                return item;
            }

            function draw() {
                const view = combobox.view();

                button.textContent = view.selectedName || 'Choose a berth';
                button.ariaLabel = `Berth: ${button.textContent}`;
                button.ariaExpanded = String(view.open);
                list.hidden = !view.open;
                list.setAttribute('aria-activedescendant', `berth-${view.highlighted}`);
                list.replaceChildren(...view.options.map(entry));
            }

            button.addEventListener('click', combobox.toggle);
            list.addEventListener('keydown', combobox.keydown);
            list.addEventListener('click', (event) => combobox.select(event.target.dataset.value));
            document.addEventListener('pointerdown', (event) => field.contains(event.target) || combobox.close());

            combobox.subscribe(draw);
            draw();
        </script>
    </body>
</html>
```

Opening, the arrow keys, Enter, Escape, jumping to an entry by its first letters and giving the focus
back come from the controller. The page only draws.

## A controller

Every controller is made by a `create…` function and has the same shape.

```js
const combobox = createCombobox({
    read: () => settings,
    emit: (name, value) => { settings.modelValue = value; },
    elements: { trigger: () => triggerElement, list: () => listElement, search: () => searchInput },
});

const stop = combobox.subscribe(() => draw(combobox.view()));

combobox.toggle();
combobox.setQuery('berth');
combobox.keydown(event);

stop();
combobox.destroy();
```

| Part | Meaning |
| --- | --- |
| `read()` | Returns the current settings, the options the component takes. It is read at the moment of use. |
| `emit(name, payload)` | Reports outwards: the name of the event and what it carries, such as `update:modelValue` with a picked value. |
| `elements` | Getters for the rendered elements the behaviour needs, such as the list it scrolls. |
| `afterRender(callback)` | Runs a callback once the state it was called in is drawn. Unset, it waits one microtask. |
| `view()` | Everything the markup needs, as a plain object: what is open, which entries show, which one is highlighted. |
| `subscribe(listener)` | Calls the listener whenever the view may have changed, and returns a function that stops it. |
| `mount()` | Where a controller has one, call it once the markup is in the page. Listeners on the window start here. |
| `destroy()` | Ends timers, observers and listeners. Call it when the markup leaves the page. |
| `observed()` | Where a controller has one: the settings whose change it must learn of, as a flat list of their values. |
| `sync()` | Call it after one of the observed settings changed. The controller compares with what it saw last and reacts. |

A controller touches neither `window` nor `document` while it is created, so it can be created on a
server.

Where a controller must react to a changed setting, such as `open` of a popover, it has
`observed()` and `sync()`. The framework layer watches what `observed()` returns and calls `sync()`
when any of it changed; a page without a framework calls `sync()` after changing a setting. A few
controllers react at the start too, the popover among them: call their `sync()` once after
creating them. A controller that learns nothing from changed settings has neither.

A controller may ask its host for more than `read`, `emit`, `elements` and `afterRender`: the file
manager takes `http`, `ask` and `hydrating`, the data table takes `observe`.

## What the core contains

| Area | Controllers |
| --- | --- |
| Actions | `createButton` |
| Forms | `createNumberField`, `createSlider`, `createFileField`, `createColourPicker`, `createChatPrompt` |
| Selects | `createCombobox`, `createMultiCombobox`, `createMultiSelect`, `createTreeSelect`, `createOptionStrip`, `createOptionSearch` |
| Dates | `createDateTimeField`, `createDateRangeField`, `createDayIds`, `createTypedText`, `createViewportFit` |
| Inline editing | `createInlineEdit`, `createFieldSegment`, `createEditSegment`, `createChoiceSegment` |
| Overlays | `createModal`, `createSheet`, `createPopover`, `createTooltip`, `createHoverCard`, `createMenu`, `createMenuItem`, `createMenuLevel`, `createMenuSub`, `createConfirmDialog`, `createToastQueue`, `createScrollHold` |
| Display | `createTabs`, `createCollapsible`, `createSwipeRow`, `createSortableTiles` |
| Layout | `createAppShell`, `createNavTree`, `createTableOfContents`, `createCodeBlock`, `createRowGrowth` |
| Icons | `createIconPicker` |
| Data table | `createDataTable`, `createTableSelection`, `createPagination`, `createColumnPicker`, `createFilterPanelDock`, `createViewProfiles`, `createViewProfileMenu`, `createViewCache`, `createTableFrame`, `createAutoMobileMode` |
| Search | `createGlobalSearch`, `createRecentHits`, `createSearchTips` |
| Gallery | `createGallery`, `createLightbox`, `createPreview`, `createGallerySlider`, `createSlideshow`, `createThumbnails`, `createVideo`, `createZoom`, `createControlSlider`, `createDownloadMenu`, `createIdleChrome`, `createWheelSwipe` |
| File manager | `createFileManager`, `createListing`, `createFolderTree`, `createFolderCache`, `createFolderDrop`, `createTabDrop`, `createFileDetails`, `createNavigation`, `createPanes`, `createPaneResizer`, `createClipboard`, `createDragDrop`, `createMarquee`, `createMenus`, `createMoveTargets`, `createNaming`, `createInlineName`, `createSearch`, `createSelectionKeys`, `createShortcuts`, `createPreviewPrefetch`, `createTransfers`, `createUploads`, `createTrash`, `createUndo`, `createUndoBar` |
| State and requests | `createStore`, `createReactions`, `createHttpClient` |

Beside the controllers the entry exports the theme (`defaultTheme`, `defineTheme`, `mergeTheme`,
`resolveTheme`), the class tables of the buttons, fields and surfaces, and the formatting of colours
and dates.

## What stays with a framework

- The markup.
- Drawing again when `subscribe` reports a change.
- How an application puts content of its own into a component.
- Looking up the theme, which decides the classes.
- The wording: a controller holds no text and reports codes where a message is due.

## Per framework

How a framework's components bind a controller is described in that framework's guide, under
Frameworks in the sidebar. For an application nothing changes: the same components, the same
options, the same events.

## Proof

`npm run test:core` drives the controllers from plain JavaScript in Node, without a browser and
without a framework.
