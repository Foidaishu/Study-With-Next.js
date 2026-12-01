// Question bank, flashcards and exercises for the Practice page.
// Every statement is checked against the code in content/repo/.

export type Topic = 'http' | 'routing' | 'auth' | 'controller' | 'eloquent' | 'blade';

export const TOPICS: { id: Topic; label: string; hint: string }[] = [
  { id: 'http', label: 'Client–server and HTTP', hint: 'verbs, status codes, JSON' },
  { id: 'routing', label: 'Routes and config', hint: 'groups, names, binding, aliases' },
  { id: 'auth', label: 'Middleware and policies', hint: 'who may do what' },
  { id: 'controller', label: 'Controllers and validation', hint: 'the five-step method' },
  { id: 'eloquent', label: 'Eloquent models', hint: 'fillable, hooks, relations' },
  { id: 'blade', label: 'Blade views', hint: 'directives and escaping' },
];

export interface Q {
  topic: Topic;
  q: string;
  code?: string;
  options: string[];
  answer: number;
  why: string;
}

export const QUESTIONS: Q[] = [
  // ---- http
  { topic: 'http', q: 'Which verb does the “Add item” form use to create a row?', options: ['GET', 'POST', 'PUT', 'DELETE'], answer: 1, why: 'POST /items is routed to ItemController@store. GET only reads, PUT and PATCH change an existing row, DELETE removes one.' },
  { topic: 'http', q: 'HTML forms can only send GET or POST. How does the Delete button in the items list reach the destroy route?', options: ['The browser supports DELETE forms in Laravel apps', 'A hidden _method field, written by @method(\'DELETE\'), which Laravel reads', 'JavaScript always rewrites the request', 'The route accepts POST instead'], answer: 1, why: 'The form posts normally. @method(\'DELETE\') adds a hidden field, and Laravel treats the request as DELETE. This is called method spoofing.' },
  { topic: 'http', q: 'A staff user tries to open a page that only admins may open. Which status code does this app return?', options: ['401', '403', '404', '500'], answer: 1, why: 'EnsureUserHasRole calls abort(403, ...). 403 means “I know who you are, and you are not allowed”.' },
  { topic: 'http', q: 'An API client calls GET /api/items with no token. Which status fits best?', options: ['200', '401', '403', '422'], answer: 1, why: 'auth:sanctum guards the API routes. With no valid token the caller is not identified, which is 401. 403 is for a known user who lacks permission.' },
  { topic: 'http', q: 'A form is submitted with item_name left empty. What does a normal browser request get back?', options: ['A 500 error page', 'A redirect back to the form with error messages', 'A blank 200 page', 'The row is saved with an empty name'], answer: 1, why: 'validate() fails, so Laravel redirects back with the errors and the old input. For a JSON request the same failure is a 422 response holding the error list.' },
  { topic: 'http', q: 'Which pieces make up every HTTP request and response?', options: ['Start line, headers, blank line, optional body', 'Header and footer only', 'URL and cookie only', 'Method and JSON only'], answer: 0, why: 'The start line holds the verb and path (or the status). Headers describe the message, a blank line ends them, and the body is optional.' },
  { topic: 'http', q: 'GET /api/items returns the list in pages of 15. Which part of the code decides that?', options: ['The route file', 'paginate(15) in ItemApiController', 'The migration', 'The browser'], answer: 1, why: 'Item::with(\'user\')->orderByDesc(\'id\')->paginate(15) builds the page, and ItemResource::collection shapes each entry.' },
  { topic: 'http', q: 'What is the difference between a web route and an API route in this project?', options: ['They use different databases', 'Web routes answer HTML and use the session; API routes answer JSON and use a token', 'API routes cannot reach controllers', 'There is none'], answer: 1, why: 'web.php sits behind the session-based auth middleware. api.php sits behind auth:sanctum, and /api/* errors are always rendered as JSON.' },

  // ---- routing
  { topic: 'routing', q: 'What does Route::middleware([\'auth\', \'active\'])->group(...) in web.php do?', options: ['Logs the user out', 'Makes every route inside require a logged-in, active account', 'Creates the auth tables', 'Applies only to the first route'], answer: 1, why: 'The group wraps every route it contains, including the required item, vendor, warehouse and fleet files.' },
  { topic: 'routing', q: 'The route is /{item}/edit and the method is edit(Item $item). What fills $item?', options: ['The browser sends the whole object', 'Route-model binding looks up the row whose id matches the URL', 'The session', 'A global variable'], answer: 1, why: 'Laravel sees the type hint Item and the {item} placeholder, loads that row, and answers 404 if none exists.' },
  { topic: 'routing', q: 'Which name does ->name(\'index\') get inside ->name(\'items.\')?', options: ['index', 'items', 'items.index', 'items/index'], answer: 2, why: 'The group name is a prefix. That is why views can write route(\'items.index\').' },
  { topic: 'routing', q: 'What does Route::match([\'put\', \'patch\'], \'/{item}\', \'update\') mean?', options: ['Only PUT is allowed', 'Both PUT and PATCH reach the update method', 'It matches every verb', 'It is a syntax error'], answer: 1, why: 'match() lists the verbs one route answers. Full updates use PUT and partial ones use PATCH, and this app treats them the same.' },
  { topic: 'routing', q: 'Where does the short name “role” in role:admin,staff come from?', options: ['Laravel has it built in', 'An alias registered in bootstrap/app.php that points to EnsureUserHasRole', 'The users table', 'A Blade directive'], answer: 1, why: '$middleware->alias([\'role\' => EnsureUserHasRole::class, ...]). Without it, “role” would mean nothing.' },
  { topic: 'routing', q: 'What does Route::view(\'/dashboard\', \'dashboard\') do?', options: ['Calls DashboardController', 'Returns the dashboard Blade file directly, with no controller', 'Redirects to /', 'Creates a database view'], answer: 1, why: 'It is a shortcut for pages that need no logic. It still sits inside the auth group, so only logged-in users reach it.' },
  { topic: 'routing', q: 'throttle:10,1 is attached to the login attempt route. What does it limit?', options: ['10 users', '10 attempts per minute', '10 seconds per attempt', '1 attempt every 10 minutes'], answer: 1, why: 'throttle:max,minutes. It slows down password guessing.' },

  // ---- auth
  { topic: 'auth', q: 'Which role may delete an item according to ItemPolicy?', options: ['Any logged-in user', 'Admin and staff', 'Admin only', 'Only the creator'], answer: 2, why: 'delete() returns $user->isAdmin(). Staff can create and edit their own rows, but not delete.' },
  { topic: 'auth', q: 'A staff user opens the edit page of an item created by another staff user. What happens?', options: ['Allowed', '403', '404', 'The page opens read-only'], answer: 1, why: 'The role middleware lets staff in, but ItemPolicy::update then compares $item->user_id with the user’s id and fails.' },
  { topic: 'auth', q: 'What does Gate::authorize(\'update\', $item) do when the policy returns false?', options: ['Returns false and the code continues', 'Throws an exception that becomes a 403 response', 'Logs the user out', 'Redirects to login'], answer: 1, why: 'authorize() stops the method right there. That is why every controller method can call it as its first line.' },
  { topic: 'auth', q: 'In EnsureUserHasRole, what does the ?-> in $request->user()?->hasRole(...) protect against?', options: ['A missing role', 'No user being logged in, which would make user() null', 'A typo in the method name', 'A slow query'], answer: 1, why: 'If there is no user, ?-> gives null, the ! turns it into true, and the request is aborted with 403 instead of crashing.' },
  { topic: 'auth', q: 'For role:admin,staff, what does string ...$roles contain inside handle()?', options: ['\'admin,staff\' as one string', '[\'admin\', \'staff\']', 'Nothing, roles come from the database', '[\'role\']'], answer: 1, why: 'Laravel splits the text after the colon at the commas and passes each piece as a separate argument, which ...$roles collects into an array.' },
  { topic: 'auth', q: 'Why does the list hide the Edit button for a viewer even though the route already returns 403?', options: ['By mistake, it is redundant', 'The hidden button is a courtesy; the 403 is the real protection', 'Blade enforces security', 'Viewers have no browser'], answer: 1, why: '@can only controls what is drawn. A user can still type the URL, so the server check must exist, and it does.' },
  { topic: 'auth', q: 'What is the difference between middleware and a policy?', options: ['None', 'Middleware decides if a role may use a route at all; a policy decides if this user may do this to this row', 'Policies run before the router', 'Middleware only works for the API'], answer: 1, why: 'role:admin,staff is a coarse gate at the door. ItemPolicy::update is a fine check that looks at the specific item.' },

  // ---- controller
  { topic: 'controller', q: 'What is the order of work in store()?', options: ['Create, validate, authorize, redirect', 'Authorize, validate and create, redirect', 'Redirect, create, validate', 'Validate, redirect, authorize'], answer: 1, why: 'Check permission, validate the input, do the work, answer. The same order in every method keeps the code predictable.' },
  { topic: 'controller', q: 'What does Rule::in(Item::CATEGORIES) accept?', options: ['Any string', 'Only one of the five listed categories', 'A number', 'An empty value'], answer: 1, why: 'CATEGORIES is Electronics, Mechanical Parts, Raw Materials, Consumables and Packaging. Anything else fails validation.' },
  { topic: 'controller', q: 'What does the rule nullable add to [\'nullable\', \'string\', \'max:5000\']?', options: ['The field may be left empty', 'The field must be null', 'The field is hidden', 'The field is unique'], answer: 0, why: 'Without nullable, an empty value would fail the string rule. tech_spec is optional, so it is nullable.' },
  { topic: 'controller', q: 'redirect()->route(\'items.index\')->with(\'status\', \'Item added.\') sends the message how?', options: ['In the URL', 'As flash data in the session, shown once on the next page', 'In a cookie forever', 'By email'], answer: 1, why: 'The flash partial shows it once and then it is gone, which is what you expect from a confirmation banner.' },
  { topic: 'controller', q: 'Why do store() and update() both call $this->validated($request)?', options: ['It is required by Laravel', 'One shared rule list means the two cannot drift apart', 'It is faster', 'Policies need it'], answer: 1, why: 'The rules live in one private method, so changing a rule once changes it for create and edit.' },
  { topic: 'controller', q: 'What is compact(\'item\') in edit()?', options: ['Shrinks the object', 'The same as [\'item\' => $item], the data passed to the view', 'A validation rule', 'A database call'], answer: 1, why: 'compact builds an array from variable names. The view then receives $item.' },

  // ---- eloquent
  { topic: 'eloquent', q: 'What is $fillable on the Item model for?', options: ['It lists columns the database has', 'It is an allow-list of columns that create() and update() may set from request data', 'It validates the input', 'It hides columns from JSON'], answer: 1, why: 'This is mass-assignment protection. A client cannot set a column that is not listed, such as user_id.' },
  { topic: 'eloquent', q: 'A client posts user_id=99 in the add-item form. What happens?', options: ['The new row belongs to user 99', 'It is ignored; the creating hook sets user_id to the logged-in user', 'An error is thrown', 'The row is rejected'], answer: 1, why: 'user_id is not fillable, and validated() never returns it. BelongsToUser fills it from Auth::id().' },
  { topic: 'eloquent', q: 'What does Item::with(\'user\') do?', options: ['Deletes the user', 'Loads each item’s owner in one extra query instead of one per row', 'Joins two tables in Blade', 'Creates a user'], answer: 1, why: 'This is eager loading. Without it, showing the owner name for 100 rows would run 101 queries.' },
  { topic: 'eloquent', q: 'What does belongsTo(User::class) in the BelongsToUser trait tell Laravel?', options: ['The items table has a user_id column pointing at users', 'A user table has an items column', 'Items cannot be deleted', 'Users are admins'], answer: 0, why: 'belongsTo means this table holds the foreign key. $item->user then returns the owner.' },
  { topic: 'eloquent', q: 'What does static::creating(function ($model) { ... }) register?', options: ['A route', 'Code that runs just before a new row is inserted', 'A migration', 'A view'], answer: 1, why: 'The hook runs on every Item::create(), which is how ownership gets filled without each controller remembering to do it.' },
  { topic: 'eloquent', q: 'In User::casts(), what does \'password\' => \'hashed\' do?', options: ['Hides the password', 'Hashes the value automatically when it is assigned', 'Encrypts the whole table', 'Nothing'], answer: 1, why: 'Assigning a plain password stores a bcrypt hash. The seeder in this repo relies on this: it writes a readable demo password, and the cast hashes it on save.' },

  // ---- blade
  { topic: 'blade', q: 'What is the difference between {{ $x }} and {!! $x !!}?', options: ['None', '{{ }} escapes HTML; {!! !!} prints it raw', '{{ }} is for numbers', '{!! !!} is faster'], answer: 1, why: 'Escaping turns <script> into harmless text. Raw output is only safe for content you trust completely.' },
  { topic: 'blade', q: 'What happens to a POST form that has no @csrf?', options: ['It works', 'Laravel rejects it with 419', 'It becomes a GET', 'It is saved twice'], answer: 1, why: '@csrf adds a hidden token that proves the form came from this site. Missing or wrong, the request is refused.' },
  { topic: 'blade', q: 'What does @forelse ... @empty ... @endforelse do?', options: ['Loops over items and shows the @empty part if the list has none', 'Deletes empty rows', 'Sorts the list', 'Runs twice'], answer: 0, why: 'The items table uses it to show “No items added yet.” when there are no rows.' },
  { topic: 'blade', q: 'What do @extends(\'layouts.app\') and @section(\'content\') do together?', options: ['Import a PHP class', 'Wrap this page in the shared layout and fill its content slot', 'Create a route', 'Include a script'], answer: 1, why: 'The layout holds the header and footer once. Each page only writes the part that differs.' },
  { topic: 'blade', q: 'What does $loop->iteration give?', options: ['The row id', 'The current row number, starting at 1', 'The total rows', 'The page number'], answer: 1, why: 'The No column in the items table uses it, so numbering stays 1, 2, 3 even when ids have gaps.' },
  { topic: 'blade', q: 'What does @can(\'update\', $item) ask?', options: ['Whether the item exists', 'Whether ItemPolicy::update allows the current user for this item', 'Whether the route exists', 'Whether the form is valid'], answer: 1, why: 'Blade calls the same policy as the controller, so the button and the server check always agree.' },
];

export interface Card { front: string; back: string; topic: Topic }

export const CARDS: Card[] = [
  { topic: 'http', front: 'Idempotent', back: 'Doing it twice has the same effect as once. GET, PUT and DELETE are meant to be; POST is not, so two posts create two rows.' },
  { topic: 'http', front: '200 / 201', back: '200 OK means it worked. 201 Created means it worked and a new thing now exists.' },
  { topic: 'http', front: '401', back: 'Unauthorized in name, but it means “I do not know who you are”. Fix it by sending a valid login or token.' },
  { topic: 'http', front: '403', back: 'Forbidden: I know who you are, and you are not allowed. Logging in again will not help.' },
  { topic: 'http', front: '404', back: 'Nothing lives at this address. Route-model binding also gives 404 when the row id does not exist.' },
  { topic: 'http', front: '419', back: 'Laravel’s answer when the CSRF token is missing or has expired.' },
  { topic: 'http', front: '422', back: 'The data was understood but failed validation. JSON requests get the list of errors.' },
  { topic: 'http', front: 'Session cookie vs API token', back: 'Browser: the server remembers you and the cookie is the claim ticket. API: the client sends a token with every request, and the server remembers nothing between calls.' },
  { topic: 'routing', front: 'Route', back: 'A line that connects a verb and a path to code. Without one, a URL is a 404.' },
  { topic: 'routing', front: 'Route group', back: 'A wrapper that gives several routes the same prefix, name prefix or middleware.' },
  { topic: 'routing', front: 'Route-model binding', back: 'Laravel turns {item} in the URL into a loaded Item row because of the type hint in the method.' },
  { topic: 'auth', front: 'Middleware', back: 'A checkpoint that runs before the controller. It can let the request through or stop it.' },
  { topic: 'auth', front: 'Policy', back: 'A class holding the rules for one model, such as who may update or delete an Item.' },
  { topic: 'auth', front: 'Gate::authorize', back: 'Asks a policy and stops with 403 if the answer is no. It is the first line of each controller method.' },
  { topic: 'auth', front: 'Sanctum', back: 'Laravel’s package for API tokens. auth:sanctum guards the /api routes.' },
  { topic: 'controller', front: 'Controller', back: 'The clerk. Checks permission, validates input, calls the model and returns a view or JSON.' },
  { topic: 'controller', front: 'Validation', back: 'A list of rules per field. If any fails, the user goes back to the form with messages.' },
  { topic: 'controller', front: 'Flash message', back: 'Session data that survives exactly one redirect, used for “Item added.” banners.' },
  { topic: 'eloquent', front: 'Model', back: 'A PHP class tied to one table. It reads and writes rows and holds the rules about them.' },
  { topic: 'eloquent', front: 'Mass assignment', back: 'Setting many columns at once from request data. $fillable limits which columns are accepted.' },
  { topic: 'eloquent', front: 'Eager loading', back: 'with(\'user\') loads related rows together, avoiding one query per row.' },
  { topic: 'eloquent', front: 'Migration', back: 'A PHP file that creates or changes a table, so the database structure is versioned like code.' },
  { topic: 'eloquent', front: 'Resource (API)', back: 'A class that decides exactly which fields appear in the JSON for a model.' },
  { topic: 'blade', front: 'Blade', back: 'Laravel’s template language: HTML with {{ }} for values and @ directives for logic.' },
  { topic: 'blade', front: '@csrf', back: 'Adds the hidden CSRF token to a form. Required on every POST form.' },
  { topic: 'blade', front: '@method', back: 'Adds a hidden _method field so a POST form can act as PUT, PATCH or DELETE.' },
];

// ---------------------------------------------------------------- fill the code

export interface Blank { id: number; accept: string[]; hint: string }
export interface Fill {
  id: string;
  title: string;
  intro: string;
  file: string;
  /** Code with {1}, {2}... placeholders. */
  code: string;
  blanks: Blank[];
}

export const FILLS: Fill[] = [
  {
    id: 'policy',
    title: 'ItemPolicy::update',
    intro: 'Admins may edit any item. Staff may edit only items they created.',
    file: 'app/Policies/ItemPolicy.php',
    code: `public function update(User $user, Item $item): bool
{
    if ($user->{1}()) {
        return true;
    }

    return $user->{2}(User::ROLE_STAFF) && $item->{3} === $user->id;
}`,
    blanks: [
      { id: 1, accept: ['isAdmin'], hint: 'A method on User that returns true for admins.' },
      { id: 2, accept: ['hasRole'], hint: 'The User method that takes one or more role names.' },
      { id: 3, accept: ['user_id'], hint: 'The column that stores who created the item.' },
    ],
  },
  {
    id: 'routes',
    title: 'The items route group',
    intro: 'All item routes share a controller, a URL prefix and a name prefix. Write routes need admin or staff.',
    file: 'routes/modules/items.php',
    code: `Route::{1}(ItemController::class)
    ->prefix('items')
    ->name('items.')
    ->group(function () {
        Route::get('/', 'index')->name('index');

        Route::middleware('{2}')->group(function () {
            Route::get('/create', 'create')->name('create');
            Route::post('/', 'store')->name('store');
            Route::get('/{{3}}/edit', 'edit')->name('edit');
            Route::delete('/{item}', 'destroy')->name('destroy');
        });
    });`,
    blanks: [
      { id: 1, accept: ['controller'], hint: 'The Route method that sets one controller for every route in the group.' },
      { id: 2, accept: ['role:admin,staff', 'role:staff,admin'], hint: 'The alias, a colon, then the allowed roles separated by commas.' },
      { id: 3, accept: ['item'], hint: 'The placeholder that route-model binding turns into an Item. It matches the method’s parameter name.' },
    ],
  },
  {
    id: 'store',
    title: 'ItemController::store and its rules',
    intro: 'Check permission, validate, save, then go back to the list with a message.',
    file: 'app/Http/Controllers/ItemController.php',
    code: `public function store(Request $request): RedirectResponse
{
    Gate::{1}('create', Item::class);

    Item::{2}($this->validated($request));

    return redirect()->{3}('items.index')->with('status', 'Item added.');
}

// inside validated():
'category' => ['required', Rule::{4}(Item::CATEGORIES)],`,
    blanks: [
      { id: 1, accept: ['authorize'], hint: 'Asks the policy and throws 403 if the answer is no.' },
      { id: 2, accept: ['create'], hint: 'The static Eloquent method that inserts a new row.' },
      { id: 3, accept: ['route'], hint: 'Redirects to a route by its name.' },
      { id: 4, accept: ['in'], hint: 'Accepts only values from the list.' },
    ],
  },
  {
    id: 'trait',
    title: 'BelongsToUser',
    intro: 'Every new row gets its owner automatically, without the controller doing anything.',
    file: 'app/Models/Concerns/BelongsToUser.php',
    code: `protected static function bootBelongsToUser(): void
{
    static::{1}(function ($model) {
        if (Auth::check() && ! $model->{2}) {
            $model->user_id = Auth::{3}();
        }
    });
}

public function user(): BelongsTo
{
    return $this->{4}(User::class);
}`,
    blanks: [
      { id: 1, accept: ['creating'], hint: 'The model event that fires just before an INSERT.' },
      { id: 2, accept: ['user_id'], hint: 'Only fill the owner if it is still empty.' },
      { id: 3, accept: ['id'], hint: 'Returns the logged-in user’s id.' },
      { id: 4, accept: ['belongsTo'], hint: 'The relation for “this table holds the foreign key”.' },
    ],
  },
  {
    id: 'blade',
    title: 'The items table in Blade',
    intro: 'A numbered row, an Edit link only when allowed, a delete form that works, and a message for an empty list.',
    file: 'resources/views/items/index.blade.php',
    code: `@forelse ($items as $item)
  <td>{{ $loop->{1} }}</td>
  <td>{{ $item->item_name }}</td>

  @{2}('update', $item)
    <a href="{{ route('items.edit', $item) }}">Edit</a>
  @endcan

  <form method="POST" action="{{ route('items.destroy', $item) }}">
    @{3}
    @method('DELETE')
    <button type="submit">Delete</button>
  </form>
@{4}
  <tr><td colspan="7">No items added yet.</td></tr>
@endforelse`,
    blanks: [
      { id: 1, accept: ['iteration'], hint: 'The row number, starting at 1.' },
      { id: 2, accept: ['can'], hint: 'Directive that asks the policy. It is closed by @endcan.' },
      { id: 3, accept: ['csrf'], hint: 'Adds the hidden token every POST form needs.' },
      { id: 4, accept: ['empty'], hint: 'What @forelse shows when the list has no rows.' },
    ],
  },
];

// ---------------------------------------------------------------- order the steps

export interface OrderSet {
  id: string;
  title: string;
  intro: string;
  /** Correct order. */
  steps: { text: string; why: string }[];
}

export const ORDERS: OrderSet[] = [
  {
    id: 'http',
    title: 'One HTTP round trip',
    intro: 'The simplest version of what happens when you open a page.',
    steps: [
      { text: 'The browser sends a request: verb, path and headers', why: 'Everything starts with the client asking.' },
      { text: 'The server matches the path against its routes', why: 'No match means 404.' },
      { text: 'The handler does the work, including reading the database', why: 'This is where Laravel runs your controller.' },
      { text: 'The server sends a response: status, headers and body', why: 'The status tells the client how it went.' },
      { text: 'The browser draws the page, or the app reads the JSON', why: 'Same message shape, different consumer.' },
    ],
  },
  {
    id: 'post-items',
    title: 'POST /items as a staff user',
    intro: 'Eight stops between the form and the saved row. Order matters because each stop can end the request.',
    steps: [
      { text: 'The browser posts the form with its CSRF token', why: 'The request carries the field values and the token.' },
      { text: 'The web group starts the session and checks the CSRF token', why: 'A missing token ends here with 419.' },
      { text: 'auth and active confirm a logged-in, active user', why: 'Guests are sent to the login page.' },
      { text: 'role:admin,staff checks the user’s role', why: 'A viewer is stopped here with 403.' },
      { text: 'The controller calls Gate::authorize(\'create\', Item::class)', why: 'The policy confirms again, at the row level.' },
      { text: 'validate() checks every field against the rules', why: 'Failure sends the user back with messages.' },
      { text: 'Item::create saves the row and the creating hook fills user_id', why: 'Ownership comes from the session, never from the form.' },
      { text: 'The user is redirected to items.index with “Item added.”', why: 'Redirect after POST stops a refresh from posting twice.' },
    ],
  },
  {
    id: 'new-column',
    title: 'Adding a column to items',
    intro: 'A sensible order for adding, say, a “location” field. Do the database first, then work outward.',
    steps: [
      { text: 'Write a migration that adds the column', why: 'The database is the foundation.' },
      { text: 'Run the migration', why: 'Until it runs, the column does not exist.' },
      { text: 'Add the name to the model’s $fillable', why: 'Otherwise create() and update() silently skip it.' },
      { text: 'Add a rule to validated() in the controller', why: 'Anything the user sends must be checked.' },
      { text: 'Add the input to the create and edit forms', why: 'Now the user can type it.' },
      { text: 'Show it in the list view and the API resource', why: 'Last, display it where it is read.' },
    ],
  },
];
