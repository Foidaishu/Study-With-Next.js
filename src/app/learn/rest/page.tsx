import type { Metadata } from 'next';
import Link from 'next/link';
import Lesson, { Section, type SectionDef } from '@/components/lesson/Lesson';
import HotspotDiagram, { type HEdge, type HNode } from '@/components/diagrams/HotspotDiagram';
import HttpAnatomy from '@/components/lesson/HttpAnatomy';
import StatusExplorer from '@/components/lesson/StatusExplorer';
import ResourceShape from '@/components/lesson/ResourceShape';
import AuthCompare from '@/components/lesson/AuthCompare';
import ApiPlayground from '@/components/lesson/ApiPlayground';
import Figure from '@/components/Figure';
import Check, { type Question } from '@/components/lesson/Check';
import { MarkDone } from '@/components/DoneMark';
import { ROUTES } from '../../../data/routes';
import { codeHref as c } from '@/lib/paths';

export const metadata: Metadata = {
  title: 'REST API basics',
  description: 'HTTP messages, verbs, status codes, JSON and authentication, with this inventory app as the example.',
};

const SECTIONS: SectionDef[] = [
  { id: 'idea', title: 'What an API is' },
  { id: 'http', title: 'HTTP messages' },
  { id: 'resources', title: 'Resources and verbs' },
  { id: 'status', title: 'Status codes' },
  { id: 'json', title: 'JSON and data shape' },
  { id: 'auth', title: 'Who is calling' },
  { id: 'playground', title: 'Try the API' },
  { id: 'recap', title: 'Check yourself' },
];

const nodes: HNode[] = [
  { id: 'client', label: 'Client', sub: 'browser, script, app', x: 100, y: 120, w: 150, h: 64, detail: { title: 'Client: the customer', text: ['Anything that sends requests: a browser, a phone app, a script. It knows what it wants but not how the kitchen works.', 'In this repo the clients are the web pages in a browser and, for `/api/*`, any program that holds a token.'] } },
  { id: 'http', label: 'HTTP', sub: 'the waiter', x: 330, y: 120, w: 130, h: 64, detail: { title: 'HTTP: the waiter', text: ['A fixed way of carrying orders and dishes. Both sides agree on the format, so any client can talk to any server.', 'An order has a verb, an address and sometimes a body. The reply has a status code and a body.'], links: [{ label: 'HTTP messages', href: '#http' }] } },
  { id: 'server', label: 'Laravel', sub: 'the kitchen', x: 550, y: 120, w: 140, h: 64, detail: { title: 'Server: the kitchen', text: ['Checks that the order is valid and that this customer may place it, then prepares the dish. Here that means routes, middleware, a controller and a policy.'], links: [{ label: 'Architecture map', href: '/diagrams#architecture' }] } },
  { id: 'data', label: 'Database', sub: 'the pantry', x: 740, y: 120, w: 130, h: 64, detail: { title: 'Database: the pantry', text: ['Where the ingredients are kept. The customer never sees it. They only get the finished dish, which in an API is JSON built from the rows.'], links: [{ label: 'Tables diagram', href: '/diagrams#erd' }] } },
  { id: 'menu', label: 'Routes', sub: 'the menu', x: 440, y: 250, w: 130, h: 56, detail: { title: 'Routes: the menu', text: ['The list of what the kitchen accepts. An order that is not on the menu gets 404 (no such dish) or 405 (that dish exists, but not prepared that way).'], links: [{ label: 'Route table', href: c('routes/modules/items.php', 'write-routes') }] } },
];
const edges: HEdge[] = [
  { from: 'client', to: 'http', label: 'request' },
  { from: 'http', to: 'server' },
  { from: 'server', to: 'data', label: 'queries' },
  { from: 'menu', to: 'server', dashed: true, label: 'decides' },
];

const itemRoutes = ROUTES.filter((r) => r.module === 'items');

const QUESTIONS: Question[] = [
  { q: 'A request to GET /api/items arrives with no Authorization header. What does this app answer?', options: ['200 with an empty list', '401 with a JSON message', '302 to the login page', '403'], answer: 1, why: '`auth:sanctum` finds no token. Because the path starts with `api/`, the error renders as JSON, so a client gets 401 rather than a redirect.' },
  { q: 'A viewer posts a new item through the web form. Which response is right?', options: ['401, because viewers are not logged in', '403 from the role middleware', '422, because validation fails', '404, because the route is hidden'], answer: 1, why: 'The viewer is signed in, so 401 is wrong. `role:admin,staff` stops the request with 403 before the controller or validation run.' },
  { q: 'Why does ItemResource leave out user_id and send created_by?', options: ['Laravel cannot send integers as JSON', 'The client gets the owner’s name and the internal key stays private', 'Resources may only contain text columns', 'user_id is not a column'], answer: 1, why: 'A Resource is a deliberate list of what leaves the server. `user_id` is an internal foreign key, and `created_by` is the owner’s name read through the relation.' },
  { q: 'What is the practical difference between a session cookie and a bearer token?', options: ['The cookie is encrypted and the token is not', 'The browser sends the cookie automatically, while an API client must add the token header itself', 'Tokens only work on the web routes', 'There is no difference'], answer: 1, why: 'Both identify a user. Browsers attach cookies on their own, so forms need no extra work. An API client has no cookie jar, so it sets the `Authorization` header on each call.' },
  { q: 'You POST to /api/items. The URL exists for GET only. What status do you get?', options: ['404', '405', '422', '500'], answer: 1, why: 'The path is known but the method is not allowed. Laravel answers 405 before any middleware runs.' },
];

export default function RestLesson() {
  return (
    <Lesson sections={SECTIONS}>
      <header className="lesson-head">
        <h1>REST API basics</h1>
        <p>Before reading the Laravel code, you need four ideas: how a request travels, what the verbs mean, what the status codes say, and how a server knows who is asking. Each section ends in a widget that uses this repo’s rules.</p>
      </header>

      <Section id="idea" n={1} title="What an API is">
        <p>An API is a set of requests a program is allowed to make to another program, together with the answers it can expect. A restaurant works the same way. The customer does not walk into the kitchen. They place an order, a waiter carries it, and a dish comes back. If the dish is not on the menu, the waiter says so.</p>
        <p>The web pages of this app and its JSON endpoints use the same machinery. The difference is the dish: the web routes return HTML, the <code>/api</code> routes return JSON. Click each part of the diagram.</p>
        <div className="widget">
          <span className="widget-title">The restaurant model</span>
          <HotspotDiagram nodes={nodes} edges={edges} width={900} height={330} initial="http" ariaLabel="Restaurant analogy for client, HTTP, server and database" hint="Click a node to see what it stands for in a real request." />
        </div>
        <p>Here is the same trip drawn by MDN, the web’s reference documentation. Read it left to right and back.</p>
        <Figure id="chain" />
        <p>REST is a style for designing these menus. It asks for three habits. Name things with nouns (<code>/items</code>, not <code>/getItems</code>). Let the verb say the action. Keep each request self-contained, so the server needs nothing from the previous request except a proof of identity such as a token.</p>
      </Section>

      <Section id="http" n={2} title="HTTP messages">
        <p>HTTP is the format of the waiter’s notes. A request is a few lines of text: a start line with verb and path, some headers, and sometimes a body. A response has a status line, headers and a body. Nothing more.</p>
        <Figure id="anatomy" />
        <p>Now the real thing. These two diagrams show a GET request and the 200 response that answers it, so you can match the pieces to the diagram above.</p>
        <Figure id="request" compact />
        <Figure id="response" compact />
        <p>Then try it yourself. Switch the verb, path and role in the widget and watch the message change.</p>
        <HttpAnatomy />
        <p>Headers are labelled key-value pairs that carry information about the message rather than its content. Laravel reads them for you: <code>$request-&gt;user()</code> uses the token or cookie, and <code>$request-&gt;expectsJson()</code> uses <code>Accept</code>.</p>
        <Figure id="requestHeaders" compact />
        <Figure id="responseHeaders" compact />
      </Section>

      <Section id="resources" n={3} title="Resources and verbs">
        <p>A resource is a thing the system keeps track of, such as an item. Its collection lives at <code>/items</code>, and one member lives at <code>/items/41</code>. The verb says what to do with it.</p>
        <table className="simple">
          <thead><tr><th>Verb</th><th>Safe to repeat?</th><th>Typical meaning</th></tr></thead>
          <tbody>
            <tr><td><code>GET</code></td><td>Yes</td><td>Read. Never changes data.</td></tr>
            <tr><td><code>POST</code></td><td>No</td><td>Create something new. Sending it twice creates two rows.</td></tr>
            <tr><td><code>PUT</code> / <code>PATCH</code></td><td>Yes</td><td>Replace or change an existing one. Sending the same change twice leaves the same result.</td></tr>
            <tr><td><code>DELETE</code></td><td>Yes</td><td>Remove it. A second delete finds nothing left to remove.</td></tr>
          </tbody>
        </table>
        <p>The items module in this repo follows that table exactly. Every row below links to the code that defines it.</p>
        <div className="table-scroll">
          <table className="simple">
            <thead><tr><th>Verb</th><th>URL</th><th>Controller method</th><th>What it does</th><th>Middleware</th></tr></thead>
            <tbody>
              {itemRoutes.map((r) => (
                <tr key={r.id}>
                  <td><code>{r.method}</code></td>
                  <td><Link href={c(r.file, r.chunk)}><code>{r.uri}</code></Link></td>
                  <td><code>{r.action.split('@')[1]}</code></td>
                  <td>{r.label}</td>
                  <td className="mini">{r.middleware.slice(3).join(', ') || 'signed in'}</td>
                </tr>
              ))}
              <tr>
                <td><code>GET</code></td>
                <td><Link href={c('routes/api/items.php')}><code>/api/items</code></Link></td>
                <td><code>index</code></td>
                <td>List items as JSON</td>
                <td className="mini">auth:sanctum, api.active</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="callout tip">
          <p><strong>Two routes are not pure REST.</strong> <code>GET /items/create</code> and <code>GET /items/{'{item}'}/edit</code> only exist to show an HTML form. A JSON API has no need for them. Laravel’s <code>Route::resource</code> naming includes them because web apps do.</p>
        </div>
        <p>HTML forms can only send <code>GET</code> and <code>POST</code>. For updates and deletes, Blade writes a hidden <code>_method</code> field (<code>@method('DELETE')</code>), and Laravel treats the post as a <code>DELETE</code>. You can see this in the <Link href={c('resources/views/items/index.blade.php', 'row-actions')}>delete button</Link>.</p>
      </Section>

      <Section id="status" n={4} title="Status codes">
        <p>The status code is the first thing a client checks. The first digit is the family: 2 worked, 3 go elsewhere, 4 the client’s request was wrong, 5 the server failed. Within 4xx, the useful split is 401 (I do not know who you are), 403 (I know, and no), and 422 (your data is invalid).</p>
        <StatusExplorer />
      </Section>

      <Section id="json" n={5} title="JSON and data shape">
        <p>JSON is plain text made of objects (<code>{'{ }'}</code>), lists (<code>[ ]</code>), strings, numbers, booleans and <code>null</code>. It is the usual dish for an API because every language can read it.</p>
        <p>A database row is not the same as what an API should send. The row has internal columns, relations that are not loaded, and timestamps in the database’s format. An API Resource sits between the model and the response and lists exactly what goes out.</p>
        <ResourceShape />
        <p>The controller wraps the list in pagination: <code>paginate(15)</code> returns fifteen rows plus a <code>links</code> object (first, last, previous and next page URLs) and a <code>meta</code> object (current page, total rows and so on). Clients follow <code>links.next</code> until it is <code>null</code>. The playground in section 7 shows the full shape.</p>
      </Section>

      <Section id="auth" n={6} title="Who is calling">
        <p>HTTP forgets everything between two requests, so every request has to carry proof of identity. There are two common ways to carry it, and this app uses both.</p>
        <p>A browser logs in once and receives a session cookie. It sends the cookie back automatically on every request, so the person never notices. An API client has no browser, so it sends a token it was given earlier in the <code>Authorization</code> header. Laravel Sanctum issues and checks those tokens.</p>
        <AuthCompare />
        <table className="simple">
          <thead><tr><th></th><th>Session cookie</th><th>Bearer token</th></tr></thead>
          <tbody>
            <tr><td>Used by</td><td>Browser pages</td><td><code>/api/*</code> clients</td></tr>
            <tr><td>Stored on the server in</td><td><code>sessions</code> table</td><td><code>personal_access_tokens</code> table (hashed)</td></tr>
            <tr><td>Sent by</td><td>Browser, automatically</td><td>Client code, explicitly</td></tr>
            <tr><td>Needs CSRF token on posts</td><td>Yes</td><td>No</td></tr>
            <tr><td>Middleware here</td><td><code>auth</code>, <code>active</code></td><td><code>auth:sanctum</code>, <code>api.active</code></td></tr>
          </tbody>
        </table>
        <p>The rest of this repo’s access rules sit behind that proof of identity: role middleware, then policies. The <Link href="/learn/mvc#middleware">MVC lesson</Link> covers them and the <Link href="/diagrams#policy">policy simulator</Link> lets you test them.</p>
      </Section>

      <Section id="playground" n={7} title="Try the API">
        <p>Choose a method, a path and whose token you hold. The page applies the same middleware checks as the real route table and shows the JSON that would come back. Try these:</p>
        <ul>
          <li>Set the token to <em>No token</em>. You get 401, not 302.</li>
          <li>Pick <em>Deactivated staff</em>. The token is valid but <code>api.active</code> answers 403.</li>
          <li>Switch the method to <code>POST</code>. The URL exists for <code>GET</code> only, so you get 405.</li>
          <li>Set the page to 3 on <code>/api/items</code> and look at <code>links.next</code> and <code>meta.to</code>.</li>
        </ul>
        <ApiPlayground />
        <p>The rows are invented, but the status codes, messages and JSON structure follow the real code: <Link href={c('app/Http/Controllers/Api/ItemApiController.php', 'index')}>ItemApiController</Link>, <Link href={c('app/Http/Resources/ItemResource.php', 'to-array')}>ItemResource</Link> and the <Link href={c('tests/Feature/ItemApiTest.php', 'json-shape')}>test that pins the shape</Link>.</p>
      </Section>

      <Section id="recap" n={8} title="Check yourself">
        <Check questions={QUESTIONS} />
        <div style={{ marginTop: 20 }}><MarkDone id="rest" /></div>
        <nav className="lesson-nav" aria-label="Lesson navigation">
          <span />
          <Link className="btn tape" href="/learn/mvc">Next: Laravel MVC</Link>
        </nav>
      </Section>
    </Lesson>
  );
}
