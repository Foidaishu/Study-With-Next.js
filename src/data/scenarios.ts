export type NodeId =
  | 'browser' | 'entry' | 'router' | 'middleware' | 'controller' | 'policy'
  | 'response' | 'view' | 'validator' | 'model' | 'db';

export interface PathNode { id: NodeId; label: string; sub: string; x: number; y: number; w: number; h: number }

export const PATH_NODES: PathNode[] = [
  { id: 'browser', label: 'Browser', sub: 'or API client', x: 85, y: 200, w: 124, h: 92 },
  { id: 'entry', label: 'index.php', sub: 'front door', x: 255, y: 82, w: 128, h: 58 },
  { id: 'router', label: 'Router', sub: 'routes/*.php', x: 425, y: 82, w: 128, h: 58 },
  { id: 'middleware', label: 'Middleware', sub: 'checkpoints', x: 595, y: 82, w: 128, h: 58 },
  { id: 'controller', label: 'Controller', sub: 'app logic', x: 765, y: 82, w: 128, h: 58 },
  { id: 'policy', label: 'Policy', sub: 'who may?', x: 935, y: 82, w: 128, h: 58 },
  { id: 'response', label: 'Response', sub: 'status + body', x: 255, y: 318, w: 128, h: 58 },
  { id: 'view', label: 'View or Resource', sub: 'HTML or JSON', x: 425, y: 318, w: 128, h: 58 },
  { id: 'validator', label: 'Validation', sub: 'rules', x: 595, y: 318, w: 128, h: 58 },
  { id: 'model', label: 'Model', sub: 'Eloquent', x: 765, y: 318, w: 128, h: 58 },
  { id: 'db', label: 'Database', sub: 'SQL tables', x: 935, y: 318, w: 128, h: 58 },
];

export interface PathStep {
  node: NodeId;
  title: string;
  text: string;
  phase: 'req' | 'res' | 'err';
  code?: { file: string; chunk: string; label: string };
}

export interface Scenario {
  id: string;
  label: string;
  request: string;
  steps: PathStep[];
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'list-items',
    label: 'Staff opens the item list',
    request: 'GET /items',
    steps: [
      { node: 'browser', phase: 'req', title: 'Browser asks for /items', text: 'The browser sends `GET /items` and attaches its session cookie. The cookie is how Laravel knows who is asking.' },
      { node: 'entry', phase: 'req', title: 'Every request enters here', text: 'All URLs go through `public/index.php`. It loads the framework and the settings from `bootstrap/app.php`.', code: { file: 'bootstrap/app.php', chunk: 'routing', label: 'bootstrap/app.php' } },
      { node: 'router', phase: 'req', title: 'Match the URL to a route', text: 'Laravel compares `GET /items` with the registered routes and finds the line that names `ItemController@index`.', code: { file: 'routes/modules/items.php', chunk: 'read-route', label: 'routes/modules/items.php' } },
      { node: 'middleware', phase: 'req', title: 'Run the checkpoints', text: 'The route sits in the signed-in group, so `auth` (logged in?) and `active` (account switched on?) run first. This list route has no role check, so a viewer passes too.', code: { file: 'routes/web.php', chunk: 'auth-group', label: 'routes/web.php' } },
      { node: 'controller', phase: 'req', title: 'The controller method starts', text: '`ItemController@index` is where the app’s own logic begins: ask permission, get data, pick a view.', code: { file: 'app/Http/Controllers/ItemController.php', chunk: 'index', label: 'ItemController::index' } },
      { node: 'policy', phase: 'req', title: 'Ask the policy', text: '`Gate::authorize(\'viewAny\', Item::class)` runs `ItemPolicy::viewAny`, which returns true for every role.', code: { file: 'app/Policies/ItemPolicy.php', chunk: 'view-any', label: 'ItemPolicy::viewAny' } },
      { node: 'model', phase: 'req', title: 'Ask the model for rows', text: '`Item::with(\'user\')->orderBy(\'id\')->get()` builds the query. `with(\'user\')` also loads each item’s owner in one extra query.', code: { file: 'app/Models/Item.php', chunk: 'fillable', label: 'Item model' } },
      { node: 'db', phase: 'req', title: 'Run the SQL', text: 'Two SELECT statements: one for the items and one for the users that own them. The rows come back as `Item` objects.' },
      { node: 'view', phase: 'res', title: 'Render the Blade view', text: '`items/index.blade.php` loops over the items and prints a table row for each. `@can` decides which buttons each row gets.', code: { file: 'resources/views/items/index.blade.php', chunk: 'row-actions', label: 'items/index.blade.php' } },
      { node: 'response', phase: 'res', title: 'Send the response', text: 'Status 200 with the finished HTML as the body.' },
      { node: 'browser', phase: 'res', title: 'The browser draws the table', text: 'The page the user sees is the HTML from step 9. No further requests are needed except for images, fonts and scripts.' },
    ],
  },
  {
    id: 'create-item',
    label: 'Staff saves a new item',
    request: 'POST /items',
    steps: [
      { node: 'browser', phase: 'req', title: 'Browser posts the form', text: 'The form sends `POST /items` with the field values and a hidden CSRF token that `@csrf` put in the form.', code: { file: 'resources/views/items/create.blade.php', chunk: 'form', label: 'items/create.blade.php' } },
      { node: 'entry', phase: 'req', title: 'Every request enters here', text: '`public/index.php` boots Laravel, exactly as for a GET.', code: { file: 'bootstrap/app.php', chunk: 'routing', label: 'bootstrap/app.php' } },
      { node: 'router', phase: 'req', title: 'Match the URL to a route', text: '`POST /items` matches the `store` route. It is declared inside the group that requires `role:admin,staff`.', code: { file: 'routes/modules/items.php', chunk: 'write-routes', label: 'routes/modules/items.php' } },
      { node: 'middleware', phase: 'req', title: 'Run the checkpoints', text: '`web` verifies the CSRF token. `auth` and `active` pass. `role:admin,staff` confirms the user may write at all.', code: { file: 'app/Http/Middleware/EnsureUserHasRole.php', chunk: 'handle', label: 'EnsureUserHasRole' } },
      { node: 'controller', phase: 'req', title: 'store() starts', text: 'Four beats: authorize, validate, save, redirect.', code: { file: 'app/Http/Controllers/ItemController.php', chunk: 'store', label: 'ItemController::store' } },
      { node: 'policy', phase: 'req', title: 'Ask the policy', text: '`ItemPolicy::create` allows admin and staff. Viewers were already stopped at the route.', code: { file: 'app/Policies/ItemPolicy.php', chunk: 'create', label: 'ItemPolicy::create' } },
      { node: 'validator', phase: 'req', title: 'Validate the input', text: 'The rules in `validated()` check each field. If one fails, the user returns to the form with messages and nothing is saved.', code: { file: 'app/Http/Controllers/ItemController.php', chunk: 'validated', label: 'validated()' } },
      { node: 'model', phase: 'req', title: 'Create the model', text: '`Item::create($data)` accepts only fillable fields. The `BelongsToUser` hook then sets `user_id` to the signed-in user.', code: { file: 'app/Models/Concerns/BelongsToUser.php', chunk: 'boot', label: 'BelongsToUser' } },
      { node: 'db', phase: 'req', title: 'INSERT the row', text: 'One INSERT statement adds the row. Eloquent fills `created_at` and `updated_at`.' },
      { node: 'response', phase: 'res', title: 'Send a redirect', text: 'Status 302 with `Location: /items`. The message “Item added.” is stored in the session for one more request.' },
      { node: 'browser', phase: 'res', title: 'Browser follows the redirect', text: 'It requests `GET /items` and shows the list with a green message. That second request is the previous scenario.' },
    ],
  },
  {
    id: 'viewer-blocked',
    label: 'Viewer opens the add form',
    request: 'GET /items/create',
    steps: [
      { node: 'browser', phase: 'req', title: 'Browser asks for the form', text: 'A viewer types `/items/create` into the address bar. The button was hidden, but the URL still works as a request.' },
      { node: 'entry', phase: 'req', title: 'Every request enters here', text: '`public/index.php` boots Laravel.', code: { file: 'bootstrap/app.php', chunk: 'routing', label: 'bootstrap/app.php' } },
      { node: 'router', phase: 'req', title: 'Match the URL to a route', text: 'The URL matches `items.create`, declared inside the `role:admin,staff` group.', code: { file: 'routes/modules/items.php', chunk: 'write-routes', label: 'routes/modules/items.php' } },
      { node: 'middleware', phase: 'err', title: 'The role check fails', text: '`role:admin,staff` sees that the user is a viewer and calls `abort(403)`. The request ends here.', code: { file: 'app/Http/Middleware/EnsureUserHasRole.php', chunk: 'handle', label: 'EnsureUserHasRole' } },
      { node: 'response', phase: 'err', title: 'Send 403 Forbidden', text: 'The controller, the policy and the database were never reached. The test `test_viewer_can_see_vendor_list_but_not_open_create_form` covers this.', code: { file: 'tests/Feature/RoleAccessTest.php', chunk: 'viewer-limits', label: 'The test' } },
      { node: 'browser', phase: 'err', title: 'Browser shows the error page', text: 'The 403 page from `resources/views/errors/403.blade.php`, with the message from `abort()`.' },
    ],
  },
  {
    id: 'api-items',
    label: 'App reads items via the API',
    request: 'GET /api/items',
    steps: [
      { node: 'browser', phase: 'req', title: 'Client sends the request', text: '`GET /api/items?page=1` with `Authorization: Bearer <token>` and `Accept: application/json`. There is no cookie and no session.' },
      { node: 'entry', phase: 'req', title: 'Every request enters here', text: 'The same `public/index.php`. Laravel decides it is an API call from the URL prefix.', code: { file: 'bootstrap/app.php', chunk: 'routing', label: 'bootstrap/app.php' } },
      { node: 'router', phase: 'req', title: 'Match the URL to a route', text: 'The `/api` prefix was added automatically because `api.php` is registered under `api:`. The route names `ItemApiController@index`.', code: { file: 'routes/api/items.php', chunk: 'items-endpoint', label: 'routes/api/items.php' } },
      { node: 'middleware', phase: 'req', title: 'Check the token', text: '`auth:sanctum` looks the token up in `personal_access_tokens`. `api.active` then makes sure its owner is not deactivated.', code: { file: 'routes/api.php', chunk: 'api-group', label: 'routes/api.php' } },
      { node: 'controller', phase: 'req', title: 'index() starts', text: 'Eight lines: policy check, query, wrap in a resource.', code: { file: 'app/Http/Controllers/Api/ItemApiController.php', chunk: 'index', label: 'ItemApiController::index' } },
      { node: 'policy', phase: 'req', title: 'Ask the policy', text: 'Same `viewAny` check as the web controller: true for every role.', code: { file: 'app/Policies/ItemPolicy.php', chunk: 'view-any', label: 'ItemPolicy::viewAny' } },
      { node: 'model', phase: 'req', title: 'Query one page', text: '`orderByDesc(\'id\')->paginate(15)` asks for the newest 15 items and the total count.' },
      { node: 'db', phase: 'req', title: 'Run the SQL', text: 'A COUNT query, a SELECT with `LIMIT 15`, and one query for the owners of those items.' },
      { node: 'view', phase: 'res', title: 'Shape the JSON', text: '`ItemResource` picks the fields, replaces `user_id` with the owner’s name as `created_by`, and writes dates as ISO 8601.', code: { file: 'app/Http/Resources/ItemResource.php', chunk: 'to-array', label: 'ItemResource' } },
      { node: 'response', phase: 'res', title: 'Send JSON', text: 'Status 200 with `data` (the rows), `links` (first, last, prev, next) and `meta` (page numbers and totals).' },
      { node: 'browser', phase: 'res', title: 'Client reads the JSON', text: 'Whatever called the API, a mobile app or a script, parses the body and can request `?page=2` for more.' },
    ],
  },
  {
    id: 'login',
    label: 'Visitor signs in',
    request: 'POST /login',
    steps: [
      { node: 'browser', phase: 'req', title: 'Browser posts the credentials', text: '`POST /login` with email, password and the CSRF token.' },
      { node: 'entry', phase: 'req', title: 'Every request enters here', text: '`public/index.php` boots Laravel.', code: { file: 'bootstrap/app.php', chunk: 'routing', label: 'bootstrap/app.php' } },
      { node: 'router', phase: 'req', title: 'Match the URL to a route', text: 'The route is in the `guest` group and carries `throttle:10,1`.', code: { file: 'routes/guest.php', chunk: 'auth-actions', label: 'routes/guest.php' } },
      { node: 'middleware', phase: 'req', title: 'Guest and throttle', text: '`guest` lets a visitor through and `throttle` counts this attempt. The eleventh attempt in a minute gets a 429.' },
      { node: 'controller', phase: 'req', title: 'login() starts', text: 'Validate, check credentials, check the active flag, start a session.', code: { file: 'app/Http/Controllers/AuthController.php', chunk: 'login', label: 'AuthController::login' } },
      { node: 'validator', phase: 'req', title: 'Validate the input', text: 'Both fields are required and the email must look like an email.' },
      { node: 'model', phase: 'req', title: 'Check the credentials', text: '`Auth::attempt` finds the `User` by email and compares the password with its stored hash.', code: { file: 'app/Models/User.php', chunk: 'casts', label: 'User model' } },
      { node: 'db', phase: 'req', title: 'SELECT from users', text: 'One query by email. The password is never compared as plain text.' },
      { node: 'controller', phase: 'req', title: 'Check is_active, start the session', text: 'A deactivated account is logged out again at once. Otherwise the session ID is regenerated.', code: { file: 'app/Http/Controllers/AuthController.php', chunk: 'login', label: 'AuthController::login' } },
      { node: 'response', phase: 'res', title: 'Send a redirect', text: 'Status 302 to the page the user first wanted, or to the dashboard, with the session cookie attached.' },
      { node: 'browser', phase: 'res', title: 'Browser follows the redirect', text: 'The next request carries the session cookie, so `auth` recognises the user.' },
    ],
  },
];
