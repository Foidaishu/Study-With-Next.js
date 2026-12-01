import type { Metadata } from 'next';
import Link from 'next/link';
import Lesson, { Section, type SectionDef } from '@/components/lesson/Lesson';
import HotspotDiagram, { type HEdge, type HNode } from '@/components/diagrams/HotspotDiagram';
import CodeBlock from '@/components/CodeBlock';
import FolderMap from '@/components/lesson/FolderMap';
import RouteMatcher from '@/components/lesson/RouteMatcher';
import PipelineDemo from '@/components/lesson/PipelineDemo';
import StoreStepper from '@/components/lesson/StoreStepper';
import EloquentDemo from '@/components/lesson/EloquentDemo';
import BladeRoles from '@/components/lesson/BladeRoles';
import Figure from '@/components/Figure';
import FrameworkTranslate from '@/components/lesson/FrameworkTranslate';
import Check, { type Question } from '@/components/lesson/Check';
import { MarkDone } from '@/components/DoneMark';
import { excerpt } from '@/lib/excerpt';
import { codeHref as c } from '@/lib/paths';

export const metadata: Metadata = {
  title: 'Laravel MVC',
  description: 'Routes, middleware, controllers, models, views and policies, explained with this inventory app.',
};

const SECTIONS: SectionDef[] = [
  { id: 'idea', title: 'What MVC means' },
  { id: 'folders', title: 'Where things live' },
  { id: 'routing', title: 'Routing' },
  { id: 'middleware', title: 'Middleware' },
  { id: 'controllers', title: 'Controllers' },
  { id: 'models', title: 'Models' },
  { id: 'views', title: 'Views' },
  { id: 'authz', title: 'Policies' },
  { id: 'recap', title: 'Check yourself' },
];

const nodes: HNode[] = [
  { id: 'route', label: 'Router', sub: 'reception desk', x: 110, y: 90, w: 150, h: 60, detail: { title: 'Router: the reception desk', text: ['Reads the request and decides which clerk handles it. It never does the work itself.'], links: [{ label: 'Routing section', href: '#routing' }] } },
  { id: 'mw', label: 'Middleware', sub: 'security gate', x: 320, y: 90, w: 150, h: 60, detail: { title: 'Middleware: the security gate', text: ['Checks a badge before anyone reaches a clerk. Wrong badge, no entry.'], links: [{ label: 'Middleware section', href: '#middleware' }] } },
  { id: 'ctrl', label: 'Controller', sub: 'the clerk', x: 530, y: 90, w: 150, h: 60, detail: { title: 'Controller: the clerk', text: ['Takes the request, asks the archive for records or files new ones, and hands the result to the printer. The clerk decides the order of steps, but does not keep the records or format the letter.'], links: [{ label: 'Controllers section', href: '#controllers' }] } },
  { id: 'model', label: 'Model', sub: 'archive keeper', x: 530, y: 230, w: 150, h: 60, detail: { title: 'Model: the archive keeper', text: ['The only one who touches the filing cabinets (tables). Knows which fields a record has, which may be written, and how records relate.'], links: [{ label: 'Models section', href: '#models' }] } },
  { id: 'db', label: 'Database', sub: 'filing cabinets', x: 760, y: 230, w: 150, h: 60, detail: { title: 'Database: the filing cabinets', text: ['Stores the rows. Migrations decide which cabinets exist.'], links: [{ label: 'Tables diagram', href: '/diagrams#erd' }] } },
  { id: 'view', label: 'View', sub: 'letter printer', x: 320, y: 230, w: 150, h: 60, detail: { title: 'View: the letter printer', text: ['Turns the records into something the visitor can read, here an HTML page. It decides layout and which buttons appear, but it never changes records.'], links: [{ label: 'Views section', href: '#views' }] } },
];
const edges: HEdge[] = [
  { from: 'route', to: 'mw' },
  { from: 'mw', to: 'ctrl' },
  { from: 'ctrl', to: 'model', label: 'asks' },
  { from: 'model', to: 'db' },
  { from: 'ctrl', to: 'view', label: 'passes data' },
];

const QUESTIONS: Question[] = [
  { q: 'Where should the rule “staff may edit only their own rows” live?', options: ['In the Blade template only', 'In ItemPolicy, used by both the controller and the template', 'In the migration', 'In routes/web.php'], answer: 1, why: 'A policy is the single place for the rule. The controller calls it through `Gate::authorize` and Blade through `@can`, so the two cannot disagree.' },
  { q: 'A client posts user_id=99 to /items. What happens to that field?', options: ['It becomes the owner of the new row', 'Laravel throws an error', 'It is ignored because it is not in $fillable and not in the validation rules', 'It is stored in a separate column'], answer: 2, why: '`validate()` returns only the fields it has rules for, and `$fillable` would drop anything else. The `creating` hook then stamps the signed-in user.' },
  { q: 'Which middleware runs first for POST /items?', options: ['role:admin,staff', 'web', 'The controller', 'ItemPolicy'], answer: 1, why: 'The `web` group starts the session and checks CSRF. Then `auth`, `active` and `role` run, then the controller. The policy is called from inside the controller.' },
  { q: 'Why does the items list show no Edit button for a viewer, even though the edit URL also returns 403?', options: ['The two checks are redundant by mistake', 'The button is a convenience for the user, and the middleware and policy are the real protection', 'Viewers cannot see HTML', 'Blade cannot check roles'], answer: 1, why: 'Hiding a button helps people. It does not protect anything, because anyone can type a URL. The server-side checks do the protecting.' },
  { q: 'FleetController has no Gate::authorize calls. What follows?', options: ['Nothing, the policy is called automatically', 'Only the role middleware guards the fleet routes, so any staff user can edit or delete any vehicle', 'Fleet routes are public', 'Vehicles cannot be deleted'], answer: 1, why: 'The `role:admin,staff` middleware still blocks viewers. But `VehiclePolicy` is never consulted, so the “own rows only” and “admin deletes” rules that items follow do not apply to vehicles.' },
];

export default function MvcLesson() {
  const writeRoutes = excerpt('routes/modules/items.php', 'write-routes');
  const roleMw = excerpt('app/Http/Middleware/EnsureUserHasRole.php', 'handle');
  const validated = excerpt('app/Http/Controllers/ItemController.php', 'validated');
  const boot = excerpt('app/Models/Concerns/BelongsToUser.php', 'boot');
  const fillable = excerpt('app/Models/Item.php', 'fillable');
  const rowActions = excerpt('resources/views/items/index.blade.php', 'row-actions');
  const policyUpdate = excerpt('app/Policies/ItemPolicy.php', 'update');

  return (
    <Lesson sections={SECTIONS}>
      <header className="lesson-head">
        <h1>Laravel MVC</h1>
        <p>MVC splits a web app into three jobs: the model keeps the data, the view shows it, and the controller connects them. Laravel adds routes in front and middleware in between. This lesson goes through each piece and then runs it on this repo’s rules.</p>
      </header>

      <Section id="idea" n={1} title="What MVC means">
        <p>Picture a town-hall counter. A request arrives at reception, which decides who handles it. A security gate checks the badge. A clerk does the work: asks the archive keeper for records or files new ones, then has the printer produce a letter. Each person has one job, so a change to the letter layout never touches the archive.</p>
        <p>The counter is an analogy. For comparison, here is how MDN draws any website whose pages are built by code. Follow the numbered steps once.</p>
        <Figure id="dynamicServer" />
        <FrameworkTranslate />
        <p>Now the counter again, this time with Laravel’s names on it. Click each role.</p>
        <div className="widget">
          <span className="widget-title">The counter, as code</span>
          <HotspotDiagram nodes={nodes} edges={edges} width={1000} height={340} initial="ctrl" ariaLabel="MVC as a town hall counter" hint="Click a role to see its job in Laravel." />
        </div>
        <p>The benefit shows up when something changes. A new column touches a migration, the model and the view. A new rule about who may delete touches a policy. A new JSON field touches one Resource. Nothing else needs to move.</p>
        <p>For one request travelling through all of these, with animation, see the <Link href="/diagrams#request-path">request path diagram</Link>.</p>
      </Section>

      <Section id="folders" n={2} title="Where things live">
        <p>Laravel puts each job in a fixed folder. Once you know the map, you can guess where to look for any behaviour.</p>
        <FolderMap />
      </Section>

      <Section id="routing" n={3} title="Routing">
        <p>A route connects a verb and a URL pattern to a controller method. Parts in braces, like <code>{'{item}'}</code>, are placeholders. This is the whole write side of the items module:</p>
        <CodeBlock code={writeRoutes} title="routes/modules/items.php" href={c('routes/modules/items.php', 'write-routes')} />
        <p>Three things shape the final route table. <code>prefix('items')</code> puts <code>/items</code> in front of every URL. <code>name('items.')</code> does the same for route names, so <code>route('items.edit', $item)</code> builds the URL. The inner <code>middleware('role:admin,staff')</code> group attaches that check to every route inside it, and the <code>index</code> route sits outside it so viewers can read.</p>
        <p>Route-model binding does the rest: when a placeholder name matches a model parameter (<code>{'{item}'}</code> and <code>Item $item</code>), Laravel loads the row for you and returns 404 if it does not exist.</p>
        <RouteMatcher />
      </Section>

      <Section id="middleware" n={4} title="Middleware">
        <p>Middleware is code that runs before the controller and can end the request early. Think of the checkpoints at an airport: each looks at one thing, and the first refusal stops you. The order is the order in the route’s list, with group middleware first.</p>
        <p>This project adds three checkpoints to the ones Laravel ships. Their short names are registered once in <Link href={c('bootstrap/app.php', 'middleware-aliases')}>bootstrap/app.php</Link>. This is the role check:</p>
        <CodeBlock code={roleMw} title="EnsureUserHasRole::handle" href={c('app/Http/Middleware/EnsureUserHasRole.php', 'handle')} />
        <p>The <code>...$roles</code> parameter collects whatever follows the colon in <code>role:admin,staff</code>. <code>$next($request)</code> hands the request to the next checkpoint, and calling <code>abort(403)</code> instead ends it.</p>
        <PipelineDemo />
      </Section>

      <Section id="controllers" n={5} title="Controllers">
        <p>A controller method is a short script with a fixed order: check permission, read input, validate it, do the work, answer. Keeping that order the same in every method makes the code predictable. Here are the validation rules that <code>store</code> and <code>update</code> share:</p>
        <CodeBlock code={validated} title="ItemController::validated" href={c('app/Http/Controllers/ItemController.php', 'validated')} />
        <p>Each field maps to a list of rules. <code>nullable</code> allows an empty value, <code>max:255</code> limits length, and <code>Rule::in(Item::CATEGORIES)</code> accepts only the five listed categories, which is the same list the form’s dropdown uses. Step through a full post below and break a rule.</p>
        <StoreStepper validatedCode={validated} />
      </Section>

      <Section id="models" n={6} title="Models">
        <p>An Eloquent model is a PHP class tied to one table. <code>Item::create([...])</code> inserts a row, <code>Item::with('user')</code> loads the owner together with the rows, and <code>$item-&gt;update([...])</code> changes one. Laravel works out the table name (<code>items</code>) from the class name.</p>
        <CodeBlock code={fillable} title="Item" href={c('app/Models/Item.php', 'fillable')} />
        <p><code>$fillable</code> is an allow-list for mass assignment. It exists because <code>create($request-&gt;all())</code> would otherwise let a client set any column. Four models also share the <code>BelongsToUser</code> trait, which runs a hook whenever a row is created:</p>
        <CodeBlock code={boot} title="BelongsToUser" href={c('app/Models/Concerns/BelongsToUser.php', 'boot')} />
        <p>Since <code>user_id</code> is not fillable, the only way it gets a value is this hook, and the value always comes from the session, never from the request.</p>
        <EloquentDemo />
      </Section>

      <Section id="views" n={7} title="Views">
        <p>A Blade file is HTML with directives that start with <code>@</code>. <code>{'{{ $item->item_name }}'}</code> prints a value with HTML escaped, so a name like <code>&lt;script&gt;</code> shows as text instead of running. <code>@forelse</code> loops, <code>@can</code> asks a policy, <code>@csrf</code> writes the hidden token field, and <code>@extends</code> fills a layout.</p>
        <CodeBlock code={rowActions} lang="blade" title="items/index.blade.php, the action cell" href={c('resources/views/items/index.blade.php', 'row-actions')} />
        <BladeRoles />
      </Section>

      <Section id="authz" n={8} title="Policies">
        <p>Middleware answers “may this role use this route at all?”. A policy answers the finer question “may this user do this to this row?”. Laravel finds <code>ItemPolicy</code> from the model name, so no registration is needed.</p>
        <CodeBlock code={policyUpdate} title="ItemPolicy::update" href={c('app/Policies/ItemPolicy.php', 'update')} />
        <p>Admins may edit anything. Staff may edit only rows whose <code>user_id</code> is their own. Viewers fail both tests.</p>
        <div className="callout watch">
          <p><strong>A gap worth knowing.</strong> Items, vendors and warehouses call <code>Gate::authorize</code> in every controller method. <code>FleetController</code> does not, even though <code>VehiclePolicy</code> exists. The role middleware still keeps viewers out, but a staff user can edit or delete any vehicle. The <Link href="/diagrams#policy">policy simulator</Link> shows the difference side by side.</p>
        </div>
      </Section>

      <Section id="recap" n={9} title="Check yourself">
        <Check questions={QUESTIONS} />
        <div style={{ marginTop: 20 }}><MarkDone id="mvc" /></div>
        <nav className="lesson-nav" aria-label="Lesson navigation">
          <Link className="btn ghost" href="/learn/rest">Back: REST basics</Link>
          <Link className="btn tape" href="/code">Open the code explorer</Link>
        </nav>
      </Section>
    </Lesson>
  );
}
