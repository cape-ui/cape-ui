---
description: The requests of the data table and the answers it expects from the server.
---

# Datagrid: server contract

What a backend has to answer for the datagrid to work. Any backend that follows this page
works, whatever it is written in; an official adapter is a convenience, not a requirement.

Addresses are never fixed. The application passes every URL in, and every request goes
through the request client the application provides, or the one handed to a single table as
its `http` setting. Authentication, headers and
tokens are that client's business.

## Conventions

- Requests and responses are JSON. Successful responses wrap their content in `data`.
- A refused request answers outside 2xx. If it carries a message for the person, the body is
  `{ "message": "…", "errors": { "<field>": ["…"] } }`; `errors` is optional and the first
  entry wins.
- Booleans in query strings are `1` and `0`. Keys with a `null` value are left out.

## Rows

Used by the [table state](/components/data-table?tab=code#table-state).

```
GET {dataUrl}?{state}
```

Every key of the table's `defaults` is sent as a query parameter, except those listed in
`clientOnly`. Keys listed in `filterParams` arrive as `filter[key]`. The names are the
application's own; a typical table sends `q`, `sort`, `dir`, `page`, `perPage` and its filters.
Validate all of them: they come from the address bar.

```json
{
    "data": {
        "rows": [{ "id": 1 }],
        "meta": { "paginated": true, "total": 240, "page": 1, "perPage": 30, "lastPage": 8, "from": 1, "to": 30 }
    }
}
```

| Field | Meaning |
| --- | --- |
| `rows` | the rows of this page, in the shape the application's row component reads |
| `meta.paginated` | `false` hides the pagination bar |
| `meta.total`, `meta.from`, `meta.to` | the "1 – 30 of 240" line |
| `meta.page`, `meta.lastPage` | the page buttons |
| anything else in `data` | handed to the view untouched as `payload`: tab counts, groups, aggregates |

## Saved views

Used by the [saved views](/components/view-profile-menu?tab=code#the-saved-views). A view belongs
to the person who saved it. `profileUrl` contains `__REF__` where a view's reference goes.

A view:

```json
{ "ref": "k3J9xQ2mPa", "name": "Open this month", "is_default": false, "payload": { "status": "open" } }
```

`payload` is opaque to the server: the state keys the table chose to describe a view.

| Request | Body | Purpose |
| --- | --- | --- |
| `POST {storeUrl}` | `{ "name": "…", "payload": { … } }` | save a new view |
| `PATCH {profileUrl}` | any of `name`, `payload`, `is_default` | rename, overwrite, or set as the person's default |
| `DELETE {profileUrl}` | none | remove a view |

Every one of them answers with the person's complete list, and the view just written where
there is one:

```json
{ "data": { "profiles": [ … ], "profile": { … } } }
```

Only the owner may change or remove a view. At most one view per person and table is the
default.

The views a page starts with are not fetched: the application hands them to
the saved views as `initial`, and a view opened by somebody else's link as `shared`, with
`"owned": false`.

## Preferences

The datagrid has no preference endpoint of its own. The column choice reports
what the person chose; storing it is the application's call, through whatever endpoint it has.
