---
title: Laravel
description: The ready-made Laravel backend for the data table, the search and the file manager, and building blocks for mails.
---

# Laravel

The package [`cape-ui/laravel-php`](https://github.com/cape-ui/laravel-php) answers the requests of the
[data table](/components/data-table), the [search](/components/global-search) and the
[file manager](/components/file-manager). It is optional: each of the three
[contracts](/introduction#no-backend) can also be answered by code of your own.

| Area | What the package brings |
| --- | --- |
| Data table | Saved views and preferences per user. The rows come from your own controller. |
| Search | One endpoint over any number of sources, each deciding who may see it. |
| File manager | Drives, uploads, thumbnails, trash and text search, with access rules per drive. |
| Mail | Building blocks for HTML mails in the look of Cape. |

The package registers no routes, pages or migrations by itself. The application chooses the
address, the middleware and the access rules.

## Installation

PHP 8.3 and Laravel 12 or newer.

```bash
composer require cape-ui/laravel-php
npm install @cape-ui/cape-ui
```

The configuration can be published when the defaults do not fit:

```bash
php artisan vendor:publish --tag=cape-config
```

## Requests

Routes with a session expect the CSRF token. The request client sends it along:

```js flavour=vue
import { cape, createHttpClient } from '@cape-ui/cape-ui/vue';

const token = () => decodeURIComponent(document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1] ?? '');

app.use(cape, { http: createHttpClient({ headers: () => ({ 'X-XSRF-TOKEN': token() }) }) });
```

```js flavour=html
const token = () => decodeURIComponent(document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1] ?? '');

Cape.configure({ http: Cape.createHttpClient({ headers: () => ({ 'X-XSRF-TOKEN': token() }) }) });
```

## Data table

Two traits give a controller the endpoints for saved views and preferences. The schema names
what each of them may carry:

```php
use CapeUi\Laravel\Datagrid\Concerns\HandlesPreferences;
use CapeUi\Laravel\Datagrid\Concerns\HandlesViewProfiles;
use CapeUi\Laravel\Datagrid\Preferences\PreferenceSchema;
use CapeUi\Laravel\Datagrid\Preferences\PreferenceStore;
use CapeUi\Laravel\Datagrid\ViewProfiles\ViewProfileSchema;
use CapeUi\Laravel\Datagrid\ViewProfiles\ViewProfileStore;

class InvoiceTableController extends Controller
{
    use HandlesPreferences;
    use HandlesViewProfiles;

    protected function viewProfiles(): ViewProfileStore
    {
        return new ViewProfileStore('invoices', ViewProfileSchema::make()->text('q')->choice('status', ['open', 'paid']));
    }

    protected function preferences(): PreferenceStore
    {
        return new PreferenceStore('invoices', PreferenceSchema::make()->columns(['number', 'customer', 'total']));
    }
}
```

Models and routes: [Datagrid guide](https://github.com/cape-ui/laravel-php/blob/main/docs/datagrid.md)

## Search

A source says what it finds and who may see it:

```php
use CapeUi\Laravel\Search\Contracts\SearchSource;
use CapeUi\Laravel\Search\SearchHit;

class OrderSource implements SearchSource
{
    public function key(): string { return 'orders'; }

    public function label(): string { return __('Orders'); }

    public function isVisibleTo(Authenticatable $user): bool { return $user->can('orders.view'); }

    public function search(string $query, int $limit): array
    {
        return Order::query()->where('number', 'like', "{$query}%")->limit($limit)->get()
            ->map(fn (Order $order) => new SearchHit(title: $order->number, url: route('orders.show', $order), icon: 'o-document'))
            ->all();
    }
}
```

```php
use CapeUi\Laravel\Search\Search;

Route::middleware(['web', 'auth'])->group(function () {
    Search::route('search', [OrderSource::class])->name('search');
});
```

Laravel Scout, remembered hits and icons:
[Search guide](https://github.com/cape-ui/laravel-php/blob/main/docs/search.md)

## File manager

The file manager brings its own tables:

```bash
php artisan vendor:publish --tag=cape-filemanager-migrations
php artisan migrate
```

The application hosts the page and places the endpoints wherever it likes:

```php
use CapeUi\Laravel\FileManager\Http\FileManagerRoutes;

Route::middleware(['web', 'auth', 'can:files.use'])->prefix('files')->group(function () {
    Route::get('/', FilesController::class)->name('files');
    Route::prefix('api')->group(fn () => FileManagerRoutes::register());
});
```

Drives, access rules and upkeep:
[File manager guide](https://github.com/cape-ui/laravel-php/blob/main/docs/file-manager.md)

## Mail

An HTML mail is put together from PHP classes, without a view or a template engine. Strings are
escaped, blocks can be placed in one another:

```php
use CapeUi\Laravel\Mail\Badge;
use CapeUi\Laravel\Mail\Card;
use CapeUi\Laravel\Mail\CodeBlock;
use CapeUi\Laravel\Mail\Document;
use CapeUi\Laravel\Mail\Header;
use CapeUi\Laravel\Mail\Variant;

$html = (new Document('Import report', [
    new Header('Import report', '12 May, 07:00 to 13 May, 07:00'),
    new Card('prices.csv', new Badge('3 attempts', Variant::Danger), [
        'Column "price" is missing',
        new CodeBlock(['app/Imports/PriceImport.php:88', 'app/Jobs/ImportFile.php:41']),
    ]),
]))->toHtml();
```

All blocks, pictures and sending:
[Mail guide](https://github.com/cape-ui/laravel-php/blob/main/docs/mail.md)
