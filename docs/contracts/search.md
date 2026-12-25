---
description: The requests of the global search and the answers it expects from the server.
---

# Search: server contract

What a backend has to answer for `GlobalSearch` to work. Any backend that follows this page
works; an official adapter is a convenience, not a requirement.

Addresses are passed in as options, every request goes through the request client the
application provides, and opening a hit goes through the navigator it provides
(`http` and `navigate` of the [setup](/installation#setup)). The conventions of
[the datagrid contract](./datagrid.md#conventions) apply.

## Searching

```
GET {searchUrl}?q={term}
```

`searchUrl` is the option of that name. The component asks once with an empty `q` when it
opens, and again, debounced, for every term typed.

```json
{
    "data": {
        "groups": [
            { "key": "invoices", "label": "Invoices", "hits": [ … ] }
        ],
        "recent": [ … ],
        "tips": [ { "example": "inv:1042", "description": "An invoice by its number" } ],
        "icons": { "document": { "box": "0 0 24 24", "html": "<path … />", "stroke": true } }
    }
}
```

| Field | When | Meaning |
| --- | --- | --- |
| `groups` | term given | one entry per source that found something, in the order to show them; a source without hits is left out |
| `recent` | empty term | the person's recent hits, newest first; only read when `recentUrl` is set |
| `tips` | empty term | example queries offered behind the info button; omit or send `[]` for none |
| `icons` | always, optional | definitions for the icon names the hits use, in the shape of an [icon definition](/components/icon?tab=code); not needed for names the application already provided |

A hit:

```json
{ "title": "INV-1042", "url": "/invoices/1042", "subtitle": "Atoll GmbH", "icon": "document", "kind": null, "data": {} }
```

| Field | Meaning |
| --- | --- |
| `title`, `url` | required; `url` identifies the hit and is where it leads |
| `subtitle`, `icon` | optional second line and icon name |
| `kind` | optional; a hit whose `kind` has a [row of its own](/components/global-search?tab=code#your-own-rows) is drawn by it |
| `data` | optional; whatever that row component needs |

## Recent hits

Without `recentUrl` the component keeps recent hits in the browser under `recentKey` and the
server has nothing to do.

With `recentUrl`:

```
POST {recentUrl}
```

The body is the hit that was opened, as above. The request is sent while the browser is
already leaving the page, so it carries `keepalive`; answer `204`. The response is not read.
Store only links that point inside the application: they are rendered as links on the next
opening.
