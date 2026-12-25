---
description: The requests of the file manager and the answers it expects from the server.
---

# File manager: server contract

What a backend has to answer for `FileManager` to work. Any backend that follows this page
works; an official adapter is a convenience, not a requirement.

The conventions of [the datagrid contract](./datagrid.md#conventions) apply. Every request
goes through the request client the application provides, with two exceptions that the
browser makes on its own and that therefore have to be reachable with the person's session
or a signed address: the zip download and the `url`, `downloadUrl` and `thumbnailUrl` of a
file.

## What the component is given

All of it arrives as options; nothing is fetched to start.

| Option | Content |
| --- | --- |
| `pageUrl` | the address of the page showing the file manager; the component appends `volume`, `folder`, `file` and `trash` to it so every place can be linked to; a link may also carry `preview`, which the server answers through `initial.preview` |
| `endpoints` | the addresses below, by name |
| `initial` | `{ contents, volumes, fileId, preview }`: the folder to open with, the tree, and optionally a file to select and whether to preview it |
| `preferences` | `{ tabs, activeTab, infoWidth, infoOpen, treeWidth }` as the person left them; `infoOpen: false` starts with the details column hidden |
| `paneWidths` | `{ info: { min, max, default }, tree: { min, max, default } }` in pixels |
| `tileSize` | `{ min, max }` of the thumbnail slider in pixels |
| `mayTransfer` | whether the person may move or copy between volumes |
| `icons` | optional icon definitions that replace the built-in ones by name |

In `endpoints`, an address that points at one record contains `__ID__` where its id goes.

## Shapes

A volume, as in `initial.volumes` and the tree:

```json
{ "key": "shared", "name": "Shared", "canWrite": true, "trashCount": 2,
  "folders": [{ "id": 4, "parentId": null, "name": "Contracts", "depth": 0 }] }
```

`folders` is the whole tree of the volume, flattened in display order.

The contents of one folder:

```json
{
    "volume": "shared", "canWrite": true, "folderId": 4,
    "path": [{ "id": 4, "name": "Contracts" }],
    "folders": [ … ], "files": [ … ],
    "view": { "mode": "list", "tileSize": 160, "sortBy": "added", "sortDirection": "desc" }
}
```

`folderId` is `null` at the top of a volume. `view.mode` is `list` or `grid`.

A folder:

```json
{ "type": "folder", "id": 7, "name": "2026", "itemCount": 12, "owner": "Marina Tide", "ownerAvatar": null,
  "createdAt": "2026-11-02T09:12:00+00:00", "updatedAt": "2026-11-20T15:40:00+00:00" }
```

A file:

```json
{ "type": "file", "id": 31, "name": "offer.pdf", "extension": "PDF", "mimeType": "application/pdf", "size": 482113,
  "isImage": false, "isPdf": true, "width": null, "height": null, "takenAt": null, "camera": null,
  "thumbnailUrl": null, "url": "/files/31/content", "downloadUrl": "/files/31/content?download=1",
  "commentCount": 2, "owner": "Marina Tide", "ownerAvatar": null,
  "createdAt": "2026-11-02T09:12:00+00:00", "updatedAt": "2026-11-02T09:12:00+00:00" }
```

A file in detail is a file plus:

```json
{ "notes": "Signed copy is in the safe.", "folderId": 4, "uploadedBy": "Marina Tide",
  "comments": [{ "id": 9, "body": "Checked.", "author": "Coral Cape", "authorAvatar": null,
                 "createdAt": "2026-11-03T08:00:00+00:00", "canDelete": true }] }
```

A selection, wherever a request acts on several items:

```json
{ "folders": [7], "files": [31, 32] }
```

## Reading

| Endpoint | Request | Answer in `data` |
| --- | --- | --- |
| `contents` | `GET ?volume=&folder=` | the contents of that folder; without `folder` the top of the volume, without `volume` the first one |
| `folders` | `GET` | `{ volumes }`: the tree, as in `initial.volumes` |
| `search` | `GET ?q=&volume=&folder=` | `{ folders, files, contentFiles }`: matches by name below that place, and files matching by their text; each entry carries `parentId` and `path` (folder names from the top), entries of `contentFiles` also a `snippet` |
| `filesShow` | `GET` | `{ file }`: the file in detail |
| `trash` | `GET ?volume=` | `{ entries, retentionDays }` |

A trash entry:

```json
{ "type": "file", "id": 31, "name": "offer.pdf", "extension": "PDF", "size": 482113, "originalPath": ["Contracts", "2026"],
  "deletedAt": "2026-12-01T10:00:00+00:00", "deletedBy": "Marina Tide", "deletedByAvatar": null }
```

## Writing

| Endpoint | Request | Body | Answer in `data` |
| --- | --- | --- | --- |
| `foldersStore` | `POST` | `{ volume, parent_id, name? }` | `{ folder }`; without a name the server picks a free one |
| `foldersStoreWithItems` | `POST` | a selection plus `{ volume, parent_id }` | `{ folder }`: a new folder holding the selection |
| `foldersRename` | `PUT` | `{ name }` | `{ folder }` |
| `filesUpdate` | `PUT` | any of `name`, `notes` | `{ file }` in detail |
| `filesStore` | `POST`, form data | `files[]`, `paths[]`, `volume`, `folder_id?` | `{ uploaded }`; `paths[]` holds, per file, its folder path relative to the drop, which the server creates as needed |
| `itemsMove` | `PUT` | a selection plus `{ target_volume, target_id }` | `{ moved, origins }` |
| `itemsCopy` | `POST` | a selection plus `{ target_volume, target_id }` | `{ copied, copies }`, `copies` being a selection of what was created |
| `itemsEstimate` | `POST` | a selection plus `{ action, target_volume?, target_id? }` | `{ files, bytes, remote }`: how much data the action would physically copy, and whether a volume outside the server is involved; `action` is `move`, `copy` or `rename` |
| `itemsDestroy` | `DELETE` | a selection | `{ trashed }`; items go to the trash |
| `trashRestore` | `POST` | a selection | `{ restored }` |
| `trashPurge` | `DELETE` | a selection | `{ deleted }`; gone for good |
| `trashEmpty` | `DELETE ?volume=` | none | `{ deleted }` |
| `commentsStore` | `POST` | `{ body }` | `{ file }` in detail |
| `commentsDestroy` | `DELETE` | none | `{ file }` in detail |
| `view` | `PUT` | `{ volume, folder_id, mode, tile_size, sort_by, sort_direction }` | `{ saved: true }`; remembered per person and folder |
| `preferences` | `PUT` | any of `info_width`, `tree_width`, `info_open` (boolean), or `tabs` with `active_tab` | `{ saved: true }`; a tab is `{ volume, folder_id }` |

`origins` in the answer of `itemsMove` lists where each item came from, so the move can be
undone by moving it back:

```json
[{ "type": "file", "id": 31, "volume": "shared", "folderId": 4 }]
```

## Downloads

| Endpoint | Request | Answer |
| --- | --- | --- |
| `itemsZip` | `GET ?folders[]=&files[]=`, opened by the browser | a zip archive of the selection |

## Rules the server keeps

- A person sees only the volumes they may read; every write is refused on a volume with
  `canWrite: false`.
- Moving or copying between volumes is refused unless the person may transfer.
- Names are unique within a folder; a clash is answered with a message for the person.
