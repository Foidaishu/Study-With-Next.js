'use client';

import HotspotDiagram, { type HEdge, type HNode, type HZone } from './HotspotDiagram';
import { codeHref as c } from '@/lib/paths';

const nodes: HNode[] = [
  { id: 'browser', label: 'Browser or API client', x: 550, y: 50, w: 190, detail: { title: 'Browser or API client', text: ['Whoever sends the request. A browser sends form posts and a session cookie. An API client sends a token in the `Authorization` header and asks for JSON.'], links: [{ label: 'REST basics', href: '/learn/rest' }] } },
  { id: 'entry', label: 'public/index.php', sub: 'front door', x: 330, y: 150, detail: { title: 'public/index.php', text: ['The only PHP file the web server exposes. Every URL ends up here. It loads Composer, builds the application from `bootstrap/app.php` and hands it the request.'] } },
  { id: 'bootstrap', label: 'bootstrap/app.php', sub: 'wiring', x: 770, y: 150, detail: { title: 'bootstrap/app.php', text: ['Tells Laravel which route files exist, which short names (aliases) point to which middleware, and that errors under `/api` render as JSON.'], links: [{ label: 'routing', href: c('bootstrap/app.php', 'routing') }, { label: 'middleware aliases', href: c('bootstrap/app.php', 'middleware-aliases') }] } },
  { id: 'routes', label: 'Routes', sub: 'routes/**/*.php', x: 330, y: 250, detail: { title: 'Routes', text: ['Tables that map a verb and URL to a controller method. `web.php` and `api.php` are the roots and load smaller files per module.'], links: [{ label: 'web.php', href: c('routes/web.php', 'auth-group') }, { label: 'items module', href: c('routes/modules/items.php', 'write-routes') }, { label: 'api.php', href: c('routes/api.php', 'api-group') }] } },
  { id: 'middleware', label: 'Middleware', sub: 'auth, active, role', x: 550, y: 250, detail: { title: 'Middleware', text: ['Checkpoints that run before the controller. They can stop the request with a redirect or an error. Three are custom: `role`, `active` and `api.active`.'], links: [{ label: 'role', href: c('app/Http/Middleware/EnsureUserHasRole.php', 'handle') }, { label: 'active', href: c('app/Http/Middleware/EnsureUserIsActive.php', 'handle') }, { label: 'api.active', href: c('app/Http/Middleware/EnsureApiUserIsActive.php', 'handle') }] } },
  { id: 'controllers', label: 'Controllers', sub: 'web, return HTML', x: 440, y: 360, detail: { title: 'Web controllers', text: ['One per module (`ItemController`, `VendorController`, ...). Each method authorizes, validates, calls the model and returns a view or a redirect.'], links: [{ label: 'ItemController', href: c('app/Http/Controllers/ItemController.php', 'store') }, { label: 'FleetController', href: c('app/Http/Controllers/FleetController.php', 'index') }, { label: 'AuthController', href: c('app/Http/Controllers/AuthController.php', 'login') }] } },
  { id: 'api', label: 'API controllers', sub: 'return JSON', x: 660, y: 360, detail: { title: 'API controllers', text: ['Read-only list endpoints under `app/Http/Controllers/Api`. Each returns a paginated Resource collection.'], links: [{ label: 'ItemApiController', href: c('app/Http/Controllers/Api/ItemApiController.php', 'index') }] } },
  { id: 'policies', label: 'Policies', sub: 'who may do what', x: 880, y: 360, detail: { title: 'Policies', text: ['One class per model. Methods like `update` get the user and the row and answer true or false. Controllers call them through `Gate::authorize`, Blade through `@can`.'], links: [{ label: 'ItemPolicy', href: c('app/Policies/ItemPolicy.php', 'update') }] } },
  { id: 'views', label: 'Blade views', sub: 'resources/views', x: 220, y: 470, detail: { title: 'Blade views', text: ['HTML templates with a small directive language. A layout provides the frame; each page fills slots. Output is escaped by default.'], links: [{ label: 'layout', href: c('resources/views/layouts/app.blade.php', 'slots') }, { label: 'items list', href: c('resources/views/items/index.blade.php', 'row-fields') }] } },
  { id: 'models', label: 'Models', sub: 'Eloquent + trait', x: 440, y: 470, detail: { title: 'Models', text: ['PHP classes that stand for tables. `Item`, `Vendor`, `Warehouse` and `Vehicle` share the `BelongsToUser` trait, which stamps the owner on new rows.'], links: [{ label: 'Item', href: c('app/Models/Item.php', 'fillable') }, { label: 'BelongsToUser', href: c('app/Models/Concerns/BelongsToUser.php', 'boot') }, { label: 'User', href: c('app/Models/User.php', 'attributes') }] } },
  { id: 'resources', label: 'API Resources', sub: 'JSON shape', x: 660, y: 470, detail: { title: 'API Resources', text: ['A Resource lists the fields that leave the server and what they are called. It keeps `user_id` private and exposes the owner’s name as `created_by`.'], links: [{ label: 'ItemResource', href: c('app/Http/Resources/ItemResource.php', 'to-array') }] } },
  { id: 'support', label: 'Modules.php', sub: 'module list', x: 100, y: 360, w: 140, detail: { title: 'app/Support/Modules.php', text: ['A plain list of the four modules. The dashboard cards and the sidebar are generated from it and filtered by role.'], links: [{ label: 'Modules', href: c('app/Support/Modules.php', 'all') }] } },
  { id: 'db', label: 'Database', sub: 'migrations define it', x: 440, y: 570, detail: { title: 'Database', text: ['Tables for users, items, vendors, warehouses, vehicles, sessions and API tokens. Migrations create them; the seeder adds three demo accounts.'], links: [{ label: 'Tables diagram', href: '/diagrams#erd' }, { label: 'items migration', href: c('database/migrations/2026_10_24_000001_create_items_table.php', 'columns') }] } },
];

const edges: HEdge[] = [
  { from: 'browser', to: 'entry', label: 'request' },
  { from: 'entry', to: 'routes' },
  { from: 'bootstrap', to: 'routes', dashed: true, label: 'registers' },
  { from: 'bootstrap', to: 'middleware', dashed: true, label: 'aliases' },
  { from: 'routes', to: 'middleware' },
  { from: 'middleware', to: 'controllers' },
  { from: 'middleware', to: 'api' },
  { from: 'controllers', to: 'policies' },
  { from: 'api', to: 'policies' },
  { from: 'controllers', to: 'models' },
  { from: 'api', to: 'models' },
  { from: 'models', to: 'db' },
  { from: 'controllers', to: 'views' },
  { from: 'api', to: 'resources' },
  { from: 'views', to: 'support', dashed: true, label: 'reads' },
];

const zones: HZone[] = [{ x: 20, y: 100, w: 1060, h: 510, label: 'Laravel application' }];

export default function ArchitectureMap() {
  return (
    <HotspotDiagram
      nodes={nodes}
      edges={edges}
      zones={zones}
      width={1100}
      height={630}
      initial="controllers"
      ariaLabel="Architecture map of the Laravel inventory system"
      hint="Solid arrows show the direction of a request. Dashed arrows show setup or lookups. Click a box to highlight what it talks to."
    />
  );
}
