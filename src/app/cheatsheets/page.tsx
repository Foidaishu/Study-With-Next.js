import type { Metadata } from 'next';
import PrintButton from '@/components/PrintButton';
import { ROUTES } from '../../data/routes';

export const metadata: Metadata = {
  title: 'Cheat sheets',
  description: 'One-page summaries of status codes, routes, middleware, policies, Eloquent, validation and Blade for this project. Print-friendly.',
};

const STATUS: [string, string, string][] = [
  ['200', 'OK', 'A page or JSON came back normally.'],
  ['302', 'Redirect', 'After a successful form post, e.g. back to /items with a flash message.'],
  ['401', 'Not identified', 'API call with no valid token (auth:sanctum).'],
  ['403', 'Not allowed', 'Role middleware or a policy said no. You are known, just not permitted.'],
  ['404', 'Not found', 'No route matches, or route-model binding found no row.'],
  ['419', 'Page expired', 'The CSRF token was missing or stale on a POST form.'],
  ['422', 'Invalid data', 'JSON request failed validation. A browser form is redirected back instead.'],
  ['429', 'Too many', 'Login throttle: throttle:10,1 allows 10 attempts per minute.'],
  ['500', 'Server error', 'An exception was not handled, e.g. a database error.'],
];

export default function Cheatsheets() {
  return (
    <div className="wrap" style={{ paddingTop: 32, maxWidth: 1180 }}>
      <h1 style={{ fontSize: 'clamp(2rem,4vw,3rem)' }}>Cheat sheets</h1>
      <p className="muted" style={{ maxWidth: '62ch', margin: '12px 0 18px' }}>
        Everything on one screen per topic, written for this project. The print layout is two columns on plain white, so
        it works as a last-minute review page. Closed-book exam? Read it, then close it and try the Practice page.
      </p>
      <p className="no-print"><PrintButton /></p>

      <div className="cheat-grid" style={{ marginTop: 18 }}>
        <section className="cheat">
          <h2>Status codes you will meet</h2>
          <table>
            <thead><tr><th>Code</th><th>Name</th><th>Here it means</th></tr></thead>
            <tbody>{STATUS.map(([c, n, d]) => <tr key={c}><td><code>{c}</code></td><td>{n}</td><td>{d}</td></tr>)}</tbody>
          </table>
        </section>

        <section className="cheat">
          <h2>Verbs and the item routes</h2>
          <table>
            <thead><tr><th>Verb</th><th>Path</th><th>Method</th><th>Does</th></tr></thead>
            <tbody>
              <tr><td>GET</td><td><code>/items</code></td><td><code>index</code></td><td>List</td></tr>
              <tr><td>GET</td><td><code>/items/create</code></td><td><code>create</code></td><td>Empty form</td></tr>
              <tr><td>POST</td><td><code>/items</code></td><td><code>store</code></td><td>Save new</td></tr>
              <tr><td>GET</td><td><code>/items/{'{item}'}/edit</code></td><td><code>edit</code></td><td>Filled form</td></tr>
              <tr><td>PUT/PATCH</td><td><code>/items/{'{item}'}</code></td><td><code>update</code></td><td>Save changes</td></tr>
              <tr><td>DELETE</td><td><code>/items/{'{item}'}</code></td><td><code>destroy</code></td><td>Remove</td></tr>
            </tbody>
          </table>
          <p className="muted" style={{ fontSize: '0.82rem' }}>Browser forms only send GET or POST, so edit and delete forms add <code>@method('PUT')</code> or <code>@method('DELETE')</code>.</p>
        </section>

        <section className="cheat">
          <h2>Route syntax in this repo</h2>
          <table>
            <tbody>
              <tr><td><code>Route::controller(X::class)</code></td><td>One controller for the group</td></tr>
              <tr><td><code>-&gt;prefix('items')</code></td><td>URLs start with /items</td></tr>
              <tr><td><code>-&gt;name('items.')</code></td><td>Names start with items.</td></tr>
              <tr><td><code>Route::get('/', 'index')-&gt;name('index')</code></td><td>Verb + path + method + name</td></tr>
              <tr><td><code>Route::match(['put','patch'], …)</code></td><td>Several verbs, one method</td></tr>
              <tr><td><code>/{'{item}'}</code> + <code>edit(Item $item)</code></td><td>Route-model binding, 404 if missing</td></tr>
              <tr><td><code>Route::middleware('role:admin,staff')</code></td><td>Role check for the group</td></tr>
              <tr><td><code>Route::view('/dashboard', 'dashboard')</code></td><td>Page with no controller</td></tr>
              <tr><td><code>route('items.edit', $item)</code></td><td>Build a URL from a name</td></tr>
            </tbody>
          </table>
        </section>

        <section className="cheat">
          <h2>Middleware in this app</h2>
          <table>
            <thead><tr><th>Name</th><th>Does</th></tr></thead>
            <tbody>
              <tr><td><code>web</code></td><td>Session, cookies, CSRF check</td></tr>
              <tr><td><code>guest</code></td><td>Only for logged-out users (login page)</td></tr>
              <tr><td><code>auth</code></td><td>Must be logged in</td></tr>
              <tr><td><code>active</code></td><td>Account must be active (<code>EnsureUserIsActive</code>)</td></tr>
              <tr><td><code>role:admin,staff</code></td><td><code>EnsureUserHasRole</code>, else 403</td></tr>
              <tr><td><code>auth:sanctum</code></td><td>API: valid token, else 401</td></tr>
              <tr><td><code>api.active</code></td><td>API twin of <code>active</code></td></tr>
              <tr><td><code>throttle:10,1</code></td><td>10 tries per minute on login</td></tr>
            </tbody>
          </table>
          <p className="muted" style={{ fontSize: '0.82rem' }}>Aliases live in <code>bootstrap/app.php</code>.</p>
        </section>

        <section className="cheat">
          <h2>Who may do what to items</h2>
          <table>
            <thead><tr><th>Ability</th><th>Admin</th><th>Staff</th><th>Viewer</th></tr></thead>
            <tbody>
              <tr><td><code>viewAny</code></td><td>yes</td><td>yes</td><td>yes</td></tr>
              <tr><td><code>create</code></td><td>yes</td><td>yes</td><td>no</td></tr>
              <tr><td><code>update</code></td><td>any row</td><td>own rows only</td><td>no</td></tr>
              <tr><td><code>delete</code></td><td>yes</td><td>no</td><td>no</td></tr>
            </tbody>
          </table>
          <p className="muted" style={{ fontSize: '0.82rem' }}>From <code>ItemPolicy</code>. Controllers call <code>Gate::authorize('update', $item)</code>; Blade uses <code>@can</code>. FleetController has no <code>Gate::authorize</code>.</p>
        </section>

        <section className="cheat">
          <h2>Eloquent in this repo</h2>
          <table>
            <tbody>
              <tr><td><code>Item::create($data)</code></td><td>INSERT, only <code>$fillable</code> columns</td></tr>
              <tr><td><code>$item-&gt;update($data)</code></td><td>UPDATE</td></tr>
              <tr><td><code>$item-&gt;delete()</code></td><td>DELETE</td></tr>
              <tr><td><code>Item::with('user')-&gt;orderBy('id')-&gt;get()</code></td><td>List with owners, 2 queries</td></tr>
              <tr><td><code>paginate(15)</code></td><td>API pages of 15</td></tr>
              <tr><td><code>belongsTo(User::class)</code></td><td>This table holds <code>user_id</code></td></tr>
              <tr><td><code>static::creating(fn)</code></td><td>Runs before INSERT (sets owner)</td></tr>
              <tr><td><code>'password' =&gt; 'hashed'</code></td><td>Hash on assignment</td></tr>
            </tbody>
          </table>
        </section>

        <section className="cheat">
          <h2>Validation used for items</h2>
          <table>
            <thead><tr><th>Field</th><th>Rules</th></tr></thead>
            <tbody>
              <tr><td><code>item_name</code></td><td><code>required, string, max:255</code></td></tr>
              <tr><td><code>tech_spec</code></td><td><code>nullable, string, max:5000</code></td></tr>
              <tr><td><code>unit_size</code></td><td><code>nullable, string, max:255</code></td></tr>
              <tr><td><code>category</code></td><td><code>required, Rule::in(Item::CATEGORIES)</code></td></tr>
            </tbody>
          </table>
          <p className="muted" style={{ fontSize: '0.82rem' }}>Failure: browser gets a redirect back with errors and old input; JSON gets 422.</p>
        </section>

        <section className="cheat">
          <h2>Blade directives used</h2>
          <table>
            <tbody>
              <tr><td><code>{'{{ $x }}'}</code></td><td>Print, HTML-escaped</td></tr>
              <tr><td><code>{'{!! $x !!}'}</code></td><td>Print raw (dangerous)</td></tr>
              <tr><td><code>@extends / @section</code></td><td>Use the layout, fill a slot</td></tr>
              <tr><td><code>@include('partials.flash')</code></td><td>Insert a partial</td></tr>
              <tr><td><code>@forelse … @empty</code></td><td>Loop with empty message</td></tr>
              <tr><td><code>$loop-&gt;iteration</code></td><td>Row number from 1</td></tr>
              <tr><td><code>@can / @canany</code></td><td>Ask a policy</td></tr>
              <tr><td><code>@csrf</code></td><td>Hidden token, needed on POST</td></tr>
              <tr><td><code>@method('DELETE')</code></td><td>Spoof the verb</td></tr>
            </tbody>
          </table>
        </section>

        <section className="cheat full">
          <h2>POST /items, stop by stop</h2>
          <table>
            <tbody>
              <tr><td>1</td><td>Browser posts the form and CSRF token</td><td>missing token: 419</td></tr>
              <tr><td>2</td><td><code>web</code> group: session, CSRF check</td><td></td></tr>
              <tr><td>3</td><td><code>auth</code>, <code>active</code></td><td>guest: redirect to login</td></tr>
              <tr><td>4</td><td><code>role:admin,staff</code></td><td>viewer: 403</td></tr>
              <tr><td>5</td><td><code>Gate::authorize('create', Item::class)</code></td><td>denied: 403</td></tr>
              <tr><td>6</td><td><code>validate()</code></td><td>invalid: back with errors</td></tr>
              <tr><td>7</td><td><code>Item::create</code>, hook fills <code>user_id</code></td><td></td></tr>
              <tr><td>8</td><td>Redirect to <code>items.index</code> with “Item added.”</td><td>302</td></tr>
            </tbody>
          </table>
        </section>

        <section className="cheat full">
          <h2>Every route in the project ({ROUTES.length})</h2>
          <table>
            <thead><tr><th>Verb</th><th>URI</th><th>Action</th><th>Middleware</th><th>Policy</th></tr></thead>
            <tbody>
              {ROUTES.map((r) => (
                <tr key={r.id}>
                  <td>{r.method}</td>
                  <td><code>{r.uri}</code></td>
                  <td><code>{r.action}</code></td>
                  <td>{r.middleware.join(', ')}</td>
                  <td>{r.gate ? r.ability ?? 'yes' : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
