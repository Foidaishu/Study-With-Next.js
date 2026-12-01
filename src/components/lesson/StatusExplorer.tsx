'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Rich } from '@/lib/rich';
import { codeHref as c } from '@/lib/paths';

interface Status {
  code: number;
  name: string;
  family: 2 | 3 | 4 | 5;
  meaning: string;
  here: string;
  example: string;
  link?: { label: string; href: string };
}

const STATUS: Status[] = [
  { code: 200, name: 'OK', family: 2, meaning: 'The request worked and the body holds the result.', here: 'Returned by `GET /api/items` for any signed-in, active user. Laravel uses 200 whenever a controller returns a Resource or a view without saying otherwise.', example: 'A viewer calls `GET /api/items` with a valid token.', link: { label: 'ItemApiController', href: c('app/Http/Controllers/Api/ItemApiController.php', 'index') } },
  { code: 302, name: 'Found (redirect)', family: 3, meaning: 'Go to a different URL. The new address is in the `Location` header.', here: 'This is the most common answer in the web half of the app. A successful form post ends with `redirect()->route(...)`. The `auth` middleware redirects visitors to the login page, and `guest` sends signed-in users to the dashboard.', example: 'Saving a new item answers 302 to `/items` with the flash message “Item added.”', link: { label: 'ItemController::store', href: c('app/Http/Controllers/ItemController.php', 'store') } },
  { code: 401, name: 'Unauthorized', family: 4, meaning: 'The server does not know who you are. Send valid credentials.', here: 'For API routes, `auth:sanctum` finds no valid token and the JSON error handler turns that into 401 instead of a redirect to a login page that an API client could not use.', example: '`GET /api/items` with no `Authorization` header.', link: { label: 'Test: guest rejected', href: c('tests/Feature/ItemApiTest.php', 'guest-rejected') } },
  { code: 403, name: 'Forbidden', family: 4, meaning: 'The server knows who you are and the answer is still no.', here: 'Three places produce it: the `role` middleware (`abort(403)`), a policy refusing through `Gate::authorize`, and `api.active` for a deactivated token owner.', example: 'A viewer posts to `/items`, or a deactivated user calls the API.', link: { label: 'role middleware', href: c('app/Http/Middleware/EnsureUserHasRole.php', 'handle') } },
  { code: 404, name: 'Not Found', family: 4, meaning: 'Nothing lives at that URL.', here: 'Two causes. The URL matches no route, or route-model binding cannot find the row: `/items/9999/edit` makes Laravel look up item 9999, find nothing and answer 404 before the controller runs.', example: 'Opening `/items/9999/edit` for an item that was deleted.' },
  { code: 419, name: 'Page Expired', family: 4, meaning: 'Laravel-specific. The CSRF token on a form post was missing or stale.', here: 'The `web` group checks the hidden `_token` field that `@csrf` writes into every form. The API group does not use sessions, so API clients never see 419.', example: 'Leaving the edit form open until the session expires, then clicking Save.', link: { label: '@csrf in the form', href: c('resources/views/items/index.blade.php', 'row-actions') } },
  { code: 422, name: 'Unprocessable Content', family: 4, meaning: 'The request was understood, but the data failed validation.', here: '`$request->validate([...])` throws a validation exception. A browser gets 302 back to the form with errors and old input flashed to the session. A client that asked for JSON gets 422 with an `errors` object.', example: 'Posting an item with an empty `item_name` as JSON.', link: { label: 'The rules', href: c('app/Http/Controllers/ItemController.php', 'validated') } },
  { code: 429, name: 'Too Many Requests', family: 4, meaning: 'The client sent too many requests in a short time.', here: 'The login route uses `throttle:10,1`: ten attempts per minute from one source, then 429 until the minute passes.', example: 'A script that guesses passwords against `POST /login`.', link: { label: 'Login routes', href: c('routes/guest.php', 'auth-actions') } },
  { code: 500, name: 'Server Error', family: 5, meaning: 'The server failed. The client did nothing wrong.', here: 'An uncaught exception: a typo in PHP, a missing table, an unreachable database. With `APP_DEBUG=true` the browser shows a stack trace, so keep it off outside local development.', example: 'Running the app before `php artisan migrate`.' },
];

export default function StatusExplorer() {
  const [sel, setSel] = useState(401);
  const cur = STATUS.find((s) => s.code === sel)!;
  return (
    <div className="widget">
      <span className="widget-title">Status codes in this repo</span>
      <p className="hint">Pick a code. Each one shows where this codebase produces it.</p>
      <div className="status-grid" role="group" aria-label="Status codes">
        {STATUS.map((s) => (
          <button key={s.code} type="button" className={`s${s.family}`} aria-pressed={sel === s.code} onClick={() => setSel(s.code)}>
            {s.code}
            <small>{s.name.split(' (')[0]}</small>
          </button>
        ))}
      </div>
      <div className="detail" aria-live="polite">
        <h4><span className={`badge-status s${cur.family}`}>{cur.code}</span> {cur.name}</h4>
        <p><strong>Meaning.</strong> <Rich text={cur.meaning} /></p>
        <p><strong>In this repo.</strong> <Rich text={cur.here} /></p>
        <p><strong>Example.</strong> <Rich text={cur.example} /></p>
        {cur.link && (
          <div className="links"><Link href={cur.link.href}>{cur.link.label}</Link></div>
        )}
      </div>
    </div>
  );
}
