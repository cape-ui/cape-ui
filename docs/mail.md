---
title: Mail
description: Building blocks for HTML mails in the look of Cape UI, in every server language.
---

# Mail

An HTML mail is put together from blocks: tiles with a large figure, cards, badges, code blocks and
lists. A block takes data and returns finished HTML with inline styles. The mail needs no scripts, no
stylesheet and no files from outside.

The blocks run on the server, where the mail is sent. They have the same names, the same parameters
and the same HTML in every language.

## Installation

```bash flavour=node
npm install @cape-ui/cape-ui mustache
```

```bash flavour=php
composer require cape-ui/laravel-php
```

## A complete mail

```js flavour=node
import * as mail from '@cape-ui/cape-ui/mail';

const html = String(
    mail.document({
        title: 'Import report',
        preheader: '2 of 48 files failed',
        content: [
            mail.header({ title: 'Import report', subtitle: '12 May, 07:00 to 13 May, 07:00' }),
            mail.columns({
                left: mail.statTile({ value: 48, label: 'Files', note: 'All suppliers' }),
                right: mail.statTile({ value: 2, label: 'Failed', note: 'Both from Northwind', variant: 'danger' }),
            }),
            mail.heading({ text: 'Failed' }),
            mail.card({
                title: 'prices.csv',
                badge: mail.badge({ label: '3 attempts', variant: 'danger' }),
                content: ['Column "price" is missing', mail.codeBlock({ lines: ['imports/prices.js:88', 'jobs/import.js:41'] })],
                footer: 'Northwind · 03:00',
            }),
            mail.card({
                title: 'Imported',
                content: [mail.compactList({ rows: [{ count: '1,204', name: 'stock.csv', detail: 'Northwind' }] })],
            }),
        ],
        footer: 'Sent every morning at 07:00.',
    }),
);
```

```php flavour=php
use CapeUi\Laravel\Mail\Badge;
use CapeUi\Laravel\Mail\Card;
use CapeUi\Laravel\Mail\CodeBlock;
use CapeUi\Laravel\Mail\Columns;
use CapeUi\Laravel\Mail\CompactList;
use CapeUi\Laravel\Mail\Document;
use CapeUi\Laravel\Mail\Header;
use CapeUi\Laravel\Mail\Heading;
use CapeUi\Laravel\Mail\ListRow;
use CapeUi\Laravel\Mail\StatTile;
use CapeUi\Laravel\Mail\Variant;

$html = (new Document(
    title: 'Import report',
    preheader: '2 of 48 files failed',
    content: [
        new Header('Import report', '12 May, 07:00 to 13 May, 07:00'),
        new Columns(
            new StatTile(48, 'Files', 'All suppliers'),
            new StatTile(2, 'Failed', 'Both from Northwind', Variant::Danger),
        ),
        new Heading('Failed'),
        new Card(
            title: 'prices.csv',
            badge: new Badge('3 attempts', Variant::Danger),
            content: ['Column "price" is missing', new CodeBlock(['app/Imports/PriceImport.php:88', 'app/Jobs/ImportFile.php:41'])],
            footer: 'Northwind · 03:00',
        ),
        new Card('Imported', content: [new CompactList([new ListRow('1,204', 'stock.csv', 'Northwind')])]),
    ],
    footer: 'Sent every morning at 07:00.',
))->toHtml();
```

## Blocks

| Block | Parameters |
| --- | --- |
| `document` | `title`, `content`, `preheader` (the preview in the inbox), `footer`, `lang` (`en`), `compact` |
| `header` | `title`, `subtitle` |
| `heading` | `text` |
| `text` | `text` |
| `columns` | `left`, `right` |
| `statTile` | `value`, `label`, `note`, `variant`, `image` |
| `statList` | `rows`, each with `value`, `label`, `note` and `variant` |
| `image` | `src`, `alt`, `width` in pixels |
| `card` | `title`, `badge`, `content`, `footer` |
| `badge` | `label`, `variant` |
| `codeBlock` | `lines`, the first one stands out |
| `compactList` | `rows`, each with `count`, `name` and `detail` (a word or two) |
| `listGroup` | `title`, `content`, `detail`, `note` |
| `listEntry` | `title`, `badge`, `detail`, `count`, `content` |

`variant` is `neutral` (default), `info`, `success`, `warning` or `danger`.

`document` is the whole mail. The other blocks also work on their own inside a mail of yours. They then
take its font. Dark mode and columns that stack on a phone come with `document` only.

## A compact mail

A report with many entries reads better on one surface than in a card for each. `compact` puts the whole
mail on one, `statList` lists the figures, and a `listGroup` holds the entries:

```js flavour=node
mail.document({
    title: 'Import report',
    compact: true,
    content: [
        mail.header({ title: 'Import report', subtitle: '12 May, 07:00 to 13 May, 07:00' }),
        mail.statList({
            rows: [
                { value: 2, label: 'FAILED', note: '1 supplier', variant: 'danger' },
                { value: 0, label: 'SKIPPED' },
            ],
        }),
        mail.listGroup({
            title: 'NORTHWIND',
            detail: 'supplier',
            note: '1 file',
            content: [
                mail.listEntry({
                    title: 'prices.csv',
                    badge: mail.badge({ label: 'FAILED', variant: 'danger' }),
                    detail: 'last tried 03:00',
                    count: '×3',
                    content: ['Column "price" is missing', mail.codeBlock({ lines: ['imports/prices.js:88', 'jobs/import.js:41'] })],
                }),
            ],
        }),
    ],
});
```

```php flavour=php
new Document(
    title: 'Import report',
    compact: true,
    content: [
        new Header('Import report', '12 May, 07:00 to 13 May, 07:00'),
        new StatList([
            new StatRow(2, 'FAILED', '1 supplier', Variant::Danger),
            new StatRow(0, 'SKIPPED'),
        ]),
        new ListGroup('NORTHWIND', detail: 'supplier', note: '1 file', content: [
            new ListEntry(
                title: 'prices.csv',
                badge: new Badge('FAILED', Variant::Danger),
                detail: 'last tried 03:00',
                count: '×3',
                content: ['Column "price" is missing', new CodeBlock(['app/Imports/PriceImport.php:88', 'app/Jobs/ImportFile.php:41'])],
            ),
        ]),
    ],
);
```

- A `neutral` row of a `statList` is lower and grey, for a figure that needs no attention, such as a zero.
- A `listGroup` also takes a `compactList`. Without content it is left out, head included.
- In a compact mail and in a `listGroup`, `header`, `badge`, `codeBlock`, `compactList` and text are drawn smaller on
  their own. `card`, `heading`, `columns` and `statTile` keep their size.
- A `×` in front of a `count` is drawn quieter than the number.
- Long titles and paths wrap. On a phone, `detail` and `count` of an entry move below its title.

## Text and HTML

Text is escaped wherever it is placed. A block placed in another block stays as it is. HTML of your
own is marked as such; never do that with text from outside:

```js flavour=node
mail.text({ text: mail.html('See <a href="https://example.com/log">the log</a>') });
```

```php flavour=php
new Text(new HtmlString('See <a href="https://example.com/log">the log</a>'));
```

`content` takes text, blocks and empty values. Text becomes a paragraph, empty values and empty blocks
are left out without a gap.

The blocks bring no words of their own. Numbers and dates arrive formatted.

## Pictures

Embed a picture in the mail and address it as `cid:<name>`. Gmail and Outlook do not show `data:`
addresses, and those count towards the size of the mail. Give pictures a transparent background for
the dark mode, and send them at twice their width.

## Mail programs

- Dark mode follows the reader's setting where the mail program supports it.
- Columns stand below each other on a phone. Programs that ignore the rules in the head keep them side
  by side.
- The classic Outlook shows square corners, and badges without their padding.
- Gmail cuts a mail off at about 102 KB. Twenty cards with five lines of code each and a list of a
  hundred rows stay below 80 KB, as many entries of a `listGroup` below 95 KB.

## Another language

The package carries the finished templates in
[`src/mail/templates.json`](https://github.com/cape-ui/cape-ui/blob/main/src/mail/templates.json), written in
[Mustache](https://mustache.github.io/). `examples.json` beside it lists blocks with the HTML they have to
return, so an interface for a further language can be checked against it.
