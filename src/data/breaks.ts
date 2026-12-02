// "Break it" scenarios. Each one removes or changes a line of the real code and replays a request
// through the same stations before and after. The outcomes are written by hand from reading the
// repository; they are not produced by running the app.

export type StationId = 'csrf' | 'auth' | 'role' | 'policy' | 'validate' | 'save' | 'respond';

export const STATIONS: Record<StationId, { label: string; sub: string }> = {
  csrf: { label: 'Session and CSRF', sub: 'web middleware group' },
  auth: { label: 'Login and active', sub: 'auth, active' },
  role: { label: 'Role check', sub: 'role:admin,staff' },
  policy: { label: 'Policy', sub: 'Gate::authorize' },
  validate: { label: 'Validation', sub: '$request->validate' },
  save: { label: 'Model and database', sub: 'Eloquent' },
  respond: { label: 'Response', sub: 'redirect or view' },
};

export type Mark = 'pass' | 'stop' | 'skip' | 'danger';
export interface Step { st: StationId; mark: Mark; note: string }
export interface Outcome { steps: Step[]; status: string; text: string; tone: 'ok' | 'bad' | 'warn' }
export interface Run { id: string; label: string; request: string; before: Outcome; after: Outcome }
export interface Mutation { find: string; replace?: string }
export interface BreakScenario {
  id: string;
  title: string;
  concept: string;
  file: string;
  chunk: string;
  mutations: Mutation[];
  idea: string;
  runs: Run[];
  lesson: string;
}

const P = (st: StationId, note: string): Step => ({ st, mark: 'pass', note });
const S = (st: StationId, note: string): Step => ({ st, mark: 'stop', note });
const K = (st: StationId, note: string): Step => ({ st, mark: 'skip', note });
const D = (st: StationId, note: string): Step => ({ st, mark: 'danger', note });

const WEB = (verb: string) => P('csrf', verb === 'GET' ? 'A GET request needs no token. The session is found.' : 'Session found and the _token matches.');
const AUTH = P('auth', 'Logged in and the account is active.');

export const BREAKS: BreakScenario[] = [
  {
    id: 'no-policy',
    title: 'Remove the policy check from update()',
    concept: 'Authorization',
    file: 'app/Http/Controllers/ItemController.php',
    chunk: 'update',
    mutations: [{ find: "Gate::authorize('update', $item);" }],
    idea: 'Middleware knows your role. Only the policy knows whose row this is. Delete the policy line and watch what the role check alone allows.',
    runs: [
      {
        id: 'other',
        label: 'Staff edits someone else’s item',
        request: 'PUT /items/7, item 7 was created by another staff member. Logged in as staff.',
        before: {
          steps: [WEB('PUT'), AUTH, P('role', 'staff is in admin,staff.'), S('policy', 'ItemPolicy::update: staff may edit only rows whose user_id is their own. This one is not theirs.')],
          status: '403', text: 'The edit is refused and the row is unchanged.', tone: 'ok',
        },
        after: {
          steps: [WEB('PUT'), AUTH, P('role', 'Still passes: staff is allowed on this route.'), K('policy', 'The line is gone, so nothing asks whose row this is.'), P('validate', 'The fields are valid.'), D('save', '$item->update() overwrites another person’s row.'), P('respond', 'Redirect to /items with “Item updated.”')],
          status: '302', text: 'The edit succeeds. Any staff user can now change every staff member’s items.', tone: 'bad',
        },
      },
      {
        id: 'viewer',
        label: 'Viewer sends the same request',
        request: 'PUT /items/7 as viewer.',
        before: { steps: [WEB('PUT'), AUTH, S('role', 'viewer is not in admin,staff, so the middleware calls abort(403).')], status: '403', text: 'Blocked at the route.', tone: 'ok' },
        after: { steps: [WEB('PUT'), AUTH, S('role', 'viewer is not in admin,staff, so the middleware calls abort(403).')], status: '403', text: 'Unchanged. Testing as a viewer would not reveal the bug, because the first lock still holds.', tone: 'ok' },
      },
      {
        id: 'own',
        label: 'Staff edits their own item',
        request: 'PUT /items/3, item 3 was created by this staff user.',
        before: { steps: [WEB('PUT'), AUTH, P('role', 'staff is allowed.'), P('policy', 'Own row, so ItemPolicy::update says yes.'), P('validate', 'Valid.'), P('save', 'Row updated.'), P('respond', 'Redirect with “Item updated.”')], status: '302', text: 'Works as intended.', tone: 'ok' },
        after: { steps: [WEB('PUT'), AUTH, P('role', 'staff is allowed.'), K('policy', 'Not asked.'), P('validate', 'Valid.'), P('save', 'Row updated.'), P('respond', 'Redirect with “Item updated.”')], status: '302', text: 'Looks identical to before, which is exactly why this bug survives normal testing.', tone: 'ok' },
      },
    ],
    lesson: 'The two layers answer different questions. Middleware: may this role use this route at all? Policy: may this person do this to this row? Remove the second and the first still looks fine in most tests.',
  },
  {
    id: 'no-csrf',
    title: 'Remove @csrf from the delete form',
    concept: 'Views',
    file: 'resources/views/items/index.blade.php',
    chunk: 'row-actions',
    mutations: [{ find: '@csrf' }],
    idea: 'CSRF protection has two halves. Middleware checks a token, and @csrf is what prints it into the form. Remove the printing half.',
    runs: [
      {
        id: 'admin',
        label: 'Admin clicks Delete',
        request: 'POST /items/7 with _method=DELETE, logged in as admin.',
        before: { steps: [WEB('POST'), AUTH, P('role', 'admin is allowed.'), P('policy', 'ItemPolicy::delete: admin only. Allowed.'), P('save', '$item->delete() removes the row.'), P('respond', 'Redirect to /items with “Item deleted.”')], status: '302', text: 'The item is deleted.', tone: 'ok' },
        after: { steps: [S('csrf', 'There is no _token field in the form body. Laravel refuses the request before any of your code runs.')], status: '419', text: 'Page Expired. The real Delete button is now broken for everyone.', tone: 'bad' },
      },
      {
        id: 'attacker',
        label: 'A page on another site posts a hidden form',
        request: 'Cross-site POST /items/7 with _method=DELETE and the admin’s cookie, but no token.',
        before: { steps: [S('csrf', 'No valid _token, so the forged request is refused.')], status: '419', text: 'The attack fails.', tone: 'ok' },
        after: { steps: [S('csrf', 'No valid _token, so the forged request is refused.')], status: '419', text: 'The attack still fails. Removing @csrf did not weaken protection: the check lives in middleware. It only broke the honest form.', tone: 'ok' },
      },
    ],
    lesson: 'Remove the template half and the app breaks safely. Remove the middleware half and the app breaks dangerously. That is why the check is not left to each template.',
  },
  {
    id: 'no-role',
    title: 'Remove the role middleware from the write routes',
    concept: 'Routing',
    file: 'routes/modules/items.php',
    chunk: 'write-routes',
    mutations: [{ find: "Route::middleware('role:admin,staff')->group(function () {" }],
    idea: 'The same one-line change is harmless for items and dangerous for fleet. The difference is how many locks each module has.',
    runs: [
      {
        id: 'items',
        label: 'Viewer opens the create-item form',
        request: 'GET /items/create as viewer.',
        before: { steps: [WEB('GET'), AUTH, S('role', 'viewer is not in admin,staff.')], status: '403', text: 'Blocked at the route.', tone: 'ok' },
        after: { steps: [WEB('GET'), AUTH, K('role', 'The route no longer has role middleware.'), S('policy', 'ItemController::create calls Gate::authorize(\'create\', Item::class). ItemPolicy::create allows admin and staff only.')], status: '403', text: 'Still blocked, now by the second lock. The policy is why deleting one line does not instantly open the door.', tone: 'ok' },
      },
      {
        id: 'fleet-form',
        label: 'Same change in fleet: viewer opens the form',
        request: 'GET /fleet/create as viewer. routes/modules/fleet.php has the same middleware line.',
        before: { steps: [WEB('GET'), AUTH, S('role', 'viewer is not in admin,staff.')], status: '403', text: 'Blocked at the route.', tone: 'ok' },
        after: { steps: [WEB('GET'), AUTH, K('role', 'The route no longer has role middleware.'), K('policy', 'FleetController never calls Gate::authorize, so there is no second lock.'), D('respond', 'The create-vehicle form is shown to a viewer.')], status: '200', text: 'The viewer sees the form.', tone: 'bad' },
      },
      {
        id: 'fleet-post',
        label: 'Same change in fleet: viewer saves a vehicle',
        request: 'POST /fleet as viewer, with a valid form.',
        before: { steps: [WEB('POST'), AUTH, S('role', 'viewer is not in admin,staff.')], status: '403', text: 'Blocked at the route.', tone: 'ok' },
        after: { steps: [WEB('POST'), AUTH, K('role', 'The route no longer has role middleware.'), K('policy', 'No Gate::authorize in FleetController.'), P('validate', 'The fields are valid.'), D('save', 'A vehicle row is created by a viewer.')], status: '302', text: 'A read-only user just wrote to the database.', tone: 'bad' },
      },
    ],
    lesson: 'Items has two locks, route middleware and a policy. Fleet has one, route middleware. Defence in depth means the second lock catches the first one’s mistakes. It is also a good reason to add Gate::authorize to FleetController.',
  },
  {
    id: 'no-hook',
    title: 'Remove the creating hook that fills user_id',
    concept: 'Models',
    file: 'app/Models/Concerns/BelongsToUser.php',
    chunk: 'boot',
    mutations: [{ find: '$model->user_id = Auth::id();' }],
    idea: 'No controller mentions ownership. The model hook is the only place a new row gets its owner. See what happens without it.',
    runs: [
      {
        id: 'add',
        label: 'Staff adds an item',
        request: 'POST /items with valid fields, logged in as staff.',
        before: { steps: [WEB('POST'), AUTH, P('role', 'staff is allowed.'), P('policy', 'ItemPolicy::create allows staff.'), P('validate', 'Valid.'), P('save', 'The creating hook sets user_id to the staff member’s id, then the row is inserted.'), P('respond', 'Redirect with “Item added.”')], status: '302', text: 'The item is saved and owned by the staff member.', tone: 'ok' },
        after: { steps: [WEB('POST'), AUTH, P('role', 'staff is allowed.'), P('policy', 'ItemPolicy::create allows staff.'), P('validate', 'Valid. user_id is not fillable, so the form cannot supply it either.'), S('save', 'The items.user_id column is NOT NULL and nothing fills it. The database rejects the INSERT.')], status: '500', text: 'Server error: NOT NULL constraint failed on items.user_id. Nobody can add items.', tone: 'bad' },
      },
    ],
    lesson: 'A loud failure is the good outcome here. If the column allowed NULL, rows would be saved with no owner, staff could never edit their own items later, and nothing would complain.',
  },
  {
    id: 'loose-rule',
    title: 'Loosen the category validation rule',
    concept: 'Validation',
    file: 'app/Http/Controllers/ItemController.php',
    chunk: 'validated',
    mutations: [{ find: 'Rule::in(Item::CATEGORIES)', replace: "'string'" }],
    idea: 'The form’s dropdown only offers five categories. Is the server rule really needed?',
    runs: [
      {
        id: 'weapons',
        label: 'Hand-made request with category “Weapons”',
        request: 'POST /items with category=Weapons, logged in as staff. The dropdown could never send this, but a script can.',
        before: { steps: [WEB('POST'), AUTH, P('role', 'staff is allowed.'), P('policy', 'Allowed.'), S('validate', 'category must be one of Electronics, Mechanical Parts, Raw Materials, Consumables, Packaging.')], status: '302 back', text: 'Redirected to the form with the error message and the old input.', tone: 'ok' },
        after: { steps: [WEB('POST'), AUTH, P('role', 'staff is allowed.'), P('policy', 'Allowed.'), P('validate', 'Any string now passes.'), D('save', 'A row with category “Weapons” is stored.'), P('respond', 'Redirect with “Item added.”')], status: '302', text: 'Bad data enters the table and nothing complains.', tone: 'bad' },
      },
    ],
    lesson: 'A dropdown is a courtesy to honest users, not protection. Anyone can send any value, so the server-side rule is the real list.',
  },
  {
    id: 'no-eager',
    title: 'Remove eager loading from the list',
    concept: 'Models',
    file: 'app/Http/Controllers/ItemController.php',
    chunk: 'index',
    mutations: [{ find: "Item::with('user')", replace: 'Item::query()' }],
    idea: 'Nothing will crash. The page will just do far more work than it should.',
    runs: [
      {
        id: 'list',
        label: 'Open the list with 40 items',
        request: 'GET /items with 40 rows, logged in as any role.',
        before: { steps: [WEB('GET'), AUTH, P('policy', 'viewAny: everyone may.'), P('save', 'Queries: 2. One for the items, one for all their owners together.'), P('respond', 'The view prints $item->user?->name from the already-loaded owners.')], status: '200', text: 'Two queries for the whole page.', tone: 'ok' },
        after: { steps: [WEB('GET'), AUTH, P('policy', 'viewAny: everyone may.'), D('save', 'Queries: 41. One for the items, then one more per row when the view asks for the owner.'), P('respond', 'Same page, same HTML.')], status: '200', text: 'Identical result, twenty times the database work, and it grows with every row. This is the N+1 problem.', tone: 'warn' },
      },
    ],
    lesson: 'N+1 bugs never raise an error. They show up as a page that is fine in development and slow in production.',
  },
  {
    id: 'raw-output',
    title: 'Print the item name without escaping',
    concept: 'Views',
    file: 'resources/views/items/index.blade.php',
    chunk: 'row-fields',
    mutations: [{ find: '{{ $item->item_name }}', replace: '{!! $item->item_name !!}' }],
    idea: '{{ }} and {!! !!} look almost the same. One of them is a security feature.',
    runs: [
      {
        id: 'script',
        label: 'A name containing a script tag',
        request: 'Staff saves an item named <script>alert(1)</script>, then an admin opens the list.',
        before: { steps: [WEB('POST'), AUTH, P('role', 'staff is allowed.'), P('policy', 'Allowed.'), P('validate', 'It is a string under 255 characters, so it is valid.'), P('save', 'Stored exactly as typed.'), P('respond', '{{ }} turns < into &lt;, so the admin sees the text and nothing runs.')], status: '200', text: 'The name appears as harmless text.', tone: 'ok' },
        after: { steps: [WEB('POST'), AUTH, P('role', 'staff is allowed.'), P('policy', 'Allowed.'), P('validate', 'Still valid text.'), P('save', 'Stored exactly as typed.'), D('respond', '{!! !!} prints raw HTML. The admin’s browser runs the script.')], status: '200', text: 'Stored cross-site scripting: the script runs for every visitor who opens the list.', tone: 'bad' },
      },
    ],
    lesson: 'Escape on output by default. Raw output is only for HTML you wrote yourself, never for anything a user typed.',
  },
];
