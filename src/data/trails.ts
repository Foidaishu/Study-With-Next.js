import type { Trail } from './types';

export const TRAILS: Trail[] = [
  {
    id: 'list-items',
    title: 'A staff member opens the item list',
    blurb: 'GET /items from the URL to the HTML table. The shortest full path through the app.',
    steps: [
      { file: 'routes/web.php', chunk: 'auth-group', note: 'The request enters the signed-in group. `auth` and `active` run before anything else.' },
      { file: 'routes/modules/items.php', chunk: 'read-route', note: 'The URL matches this line and names `ItemController@index`.' },
      { file: 'app/Http/Middleware/EnsureUserIsActive.php', chunk: 'handle', note: 'The `active` alias checks the account is still switched on.' },
      { file: 'app/Http/Controllers/ItemController.php', chunk: 'index', note: 'The controller asks permission, loads the rows and picks a view.' },
      { file: 'app/Policies/ItemPolicy.php', chunk: 'view-any', note: 'The policy answers the permission question.' },
      { file: 'resources/views/items/index.blade.php', chunk: 'row-fields', note: 'Blade turns each row into HTML.' },
      { file: 'resources/views/items/index.blade.php', chunk: 'row-actions', note: 'Buttons appear only where the policy says yes.' },
    ],
  },
  {
    id: 'create-item',
    title: 'A staff member saves a new item',
    blurb: 'POST /items: form, role check, validation, ownership stamp, redirect.',
    steps: [
      { file: 'resources/views/items/create.blade.php', chunk: 'form', note: 'The form posts to `items.store` with a CSRF token.' },
      { file: 'routes/modules/items.php', chunk: 'write-routes', note: 'The POST lands in the group that requires admin or staff.' },
      { file: 'app/Http/Middleware/EnsureUserHasRole.php', chunk: 'handle', note: 'The role check runs before any controller code.' },
      { file: 'app/Http/Controllers/ItemController.php', chunk: 'store', note: 'Authorize, validate, create, redirect.' },
      { file: 'app/Policies/ItemPolicy.php', chunk: 'create', note: 'Admins and staff may create.' },
      { file: 'app/Http/Controllers/ItemController.php', chunk: 'validated', note: 'The rules decide which input is accepted.' },
      { file: 'app/Models/Item.php', chunk: 'fillable', note: 'Only four fields can be mass-assigned.' },
      { file: 'app/Models/Concerns/BelongsToUser.php', chunk: 'boot', note: 'The trait stamps `user_id` just before the INSERT.' },
      { file: 'resources/views/partials/flash.blade.php', chunk: 'flash', note: 'After the redirect, the one-time message is shown.' },
    ],
  },
  {
    id: 'login',
    title: 'A visitor signs in',
    blurb: 'POST /login: throttle, credentials, active check, session, dashboard.',
    steps: [
      { file: 'routes/guest.php', chunk: 'login-page', note: 'The home URL is the login page.' },
      { file: 'routes/guest.php', chunk: 'auth-actions', note: 'The form posts to `/login`, limited to ten tries per minute.' },
      { file: 'app/Http/Controllers/AuthController.php', chunk: 'login', note: 'Credentials, active check, new session, redirect.' },
      { file: 'app/Http/Middleware/EnsureUserIsActive.php', chunk: 'handle', note: 'Later requests are checked for deactivation too.' },
      { file: 'routes/user.php', chunk: 'dashboard', note: 'The dashboard route has no controller.' },
      { file: 'resources/views/dashboard.blade.php', chunk: 'module-cards', note: 'The cards come from the module list and the user’s role.' },
    ],
  },
  {
    id: 'api-items',
    title: 'An app reads items through the API',
    blurb: 'GET /api/items with a token: guard, active check, pagination, JSON shape.',
    steps: [
      { file: 'routes/api.php', chunk: 'api-group', note: 'Token guard and active check for the whole API.' },
      { file: 'routes/api/items.php', chunk: 'items-endpoint', note: 'One read-only endpoint.' },
      { file: 'app/Http/Middleware/EnsureApiUserIsActive.php', chunk: 'handle', note: 'A deactivated owner’s token is refused with 403.' },
      { file: 'app/Http/Controllers/Api/ItemApiController.php', chunk: 'index', note: 'Policy, query, 15 per page, resource wrapper.' },
      { file: 'app/Http/Resources/ItemResource.php', chunk: 'to-array', note: 'The public shape of one item.' },
      { file: 'bootstrap/app.php', chunk: 'json-errors', note: 'Errors under `/api` come back as JSON.' },
    ],
  },
  {
    id: 'viewer-blocked',
    title: 'Why a viewer gets a 403',
    blurb: 'Two layers of refusal: the role check on the route and the ownership check in the policy.',
    steps: [
      { file: 'routes/modules/items.php', chunk: 'write-routes', note: 'Write routes sit behind `role:admin,staff`.' },
      { file: 'app/Http/Middleware/EnsureUserHasRole.php', chunk: 'handle', note: 'A viewer fails here and gets 403.' },
      { file: 'app/Policies/ItemPolicy.php', chunk: 'update', note: 'Staff pass the route check; the policy then compares ownership.' },
      { file: 'tests/Feature/RoleAccessTest.php', chunk: 'viewer-limits', note: 'The test that proves the first layer.' },
      { file: 'tests/Feature/RoleAccessTest.php', chunk: 'ownership', note: 'The test that proves the second layer.' },
    ],
  },
];

export const TRAIL_BY_ID = new Map(TRAILS.map((t) => [t.id, t]));
