'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Rich } from '@/lib/rich';
import { codeHref as c } from '@/lib/paths';

interface Folder {
  path: string;
  role: 'M' | 'V' | 'C' | 'R' | '·';
  color: string;
  title: string;
  text: string[];
  links: { label: string; href: string }[];
}

const FOLDERS: Folder[] = [
  { path: 'routes/', role: 'R', color: 'var(--c-routing)', title: 'Route files', text: ['The address book. Each line maps a verb and a URL to a controller method. `web.php` and `api.php` load smaller files, one per module, so the item routes live in `routes/modules/items.php`.'], links: [{ label: 'web.php', href: c('routes/web.php', 'auth-group') }, { label: 'items routes', href: c('routes/modules/items.php', 'write-routes') }] },
  { path: 'bootstrap/app.php', role: '·', color: 'var(--c-config)', title: 'Application wiring', text: ['Tells Laravel which route files to load, which short names refer to which middleware, and how to render errors.'], links: [{ label: 'middleware aliases', href: c('bootstrap/app.php', 'middleware-aliases') }] },
  { path: 'app/Http/Middleware/', role: 'C', color: 'var(--c-middleware)', title: 'Middleware', text: ['Checkpoints that run before a controller. This project adds three: one for roles, one for deactivated web users and one for deactivated API users.'], links: [{ label: 'role', href: c('app/Http/Middleware/EnsureUserHasRole.php', 'handle') }] },
  { path: 'app/Http/Controllers/', role: 'C', color: 'var(--c-controller)', title: 'Controllers', text: ['The C in MVC. A controller method takes the request, asks the model for data or saves it, and returns a view or a redirect. It holds the order of steps, not the details of storage or HTML.'], links: [{ label: 'ItemController', href: c('app/Http/Controllers/ItemController.php', 'store') }] },
  { path: 'app/Http/Controllers/Api/', role: 'C', color: 'var(--c-api)', title: 'API controllers', text: ['Same job as web controllers, but they return JSON through Resources instead of views.'], links: [{ label: 'ItemApiController', href: c('app/Http/Controllers/Api/ItemApiController.php', 'index') }] },
  { path: 'app/Http/Resources/', role: 'V', color: 'var(--c-api)', title: 'API Resources', text: ['The view layer for JSON. Each Resource names the fields that leave the server.'], links: [{ label: 'ItemResource', href: c('app/Http/Resources/ItemResource.php', 'to-array') }] },
  { path: 'app/Models/', role: 'M', color: 'var(--c-model)', title: 'Models', text: ['The M in MVC. One class per table. A model knows its table, which columns may be mass-assigned and how it relates to other models.'], links: [{ label: 'Item', href: c('app/Models/Item.php', 'fillable') }, { label: 'User', href: c('app/Models/User.php', 'attributes') }] },
  { path: 'app/Models/Concerns/', role: 'M', color: 'var(--c-model)', title: 'Shared model behaviour', text: ['A trait is a bundle of methods that several classes can borrow. `BelongsToUser` gives four models the owner relation and the hook that fills in the owner.'], links: [{ label: 'BelongsToUser', href: c('app/Models/Concerns/BelongsToUser.php', 'boot') }] },
  { path: 'app/Policies/', role: 'C', color: 'var(--c-authz)', title: 'Policies', text: ['One class per model that answers “may this user do this to this row?” with true or false.'], links: [{ label: 'ItemPolicy', href: c('app/Policies/ItemPolicy.php', 'update') }] },
  { path: 'app/Support/', role: '·', color: 'var(--c-support)', title: 'Helpers', text: ['`Modules.php` is a plain list of the four modules. The dashboard and sidebar are generated from it.'], links: [{ label: 'Modules', href: c('app/Support/Modules.php', 'all') }] },
  { path: 'resources/views/', role: 'V', color: 'var(--c-view)', title: 'Blade views', text: ['The V in MVC. HTML with a few directives for loops, conditions and permission checks. A layout holds the shared frame and each page fills it in.'], links: [{ label: 'layout', href: c('resources/views/layouts/app.blade.php', 'slots') }, { label: 'items list', href: c('resources/views/items/index.blade.php', 'row-fields') }] },
  { path: 'database/migrations/', role: '·', color: 'var(--c-database)', title: 'Migrations', text: ['Dated scripts that build and change tables. They are the history of the schema, run in file-name order.'], links: [{ label: 'items table', href: c('database/migrations/2026_10_24_000001_create_items_table.php', 'columns') }] },
  { path: 'database/seeders/', role: '·', color: 'var(--c-database)', title: 'Seeders', text: ['Scripts that fill tables with starting data. Here: three demo accounts, one per role.'], links: [{ label: 'DatabaseSeeder', href: c('database/seeders/DatabaseSeeder.php', 'seed-loop') }] },
  { path: 'tests/Feature/', role: '·', color: 'var(--c-testing)', title: 'Feature tests', text: ['Tests that send fake requests through the whole stack and check the response. They double as executable documentation of the access rules.'], links: [{ label: 'RoleAccessTest', href: c('tests/Feature/RoleAccessTest.php', 'viewer-limits') }] },
];

const ROLE_LABEL: Record<Folder['role'], string> = { M: 'Model', V: 'View', C: 'Controller side', R: 'Routing', '·': 'Support' };

export default function FolderMap() {
  const [sel, setSel] = useState(FOLDERS[3].path);
  const cur = FOLDERS.find((f) => f.path === sel)!;
  return (
    <div className="widget">
      <span className="widget-title">Folder map</span>
      <p className="hint">Pick a folder. The colour matches the concept colours in the code explorer.</p>
      <div className="widget-grid">
        <div className="folder-list" role="group" aria-label="Project folders">
          {FOLDERS.map((f) => (
            <button key={f.path} type="button" style={{ ['--cc' as string]: f.color }} aria-pressed={sel === f.path} onClick={() => setSel(f.path)}>
              {f.path}
            </button>
          ))}
        </div>
        <div className="detail" aria-live="polite">
          <h4>{cur.title} <span className="chip" style={{ marginLeft: 6 }}><i style={{ ['--dot' as string]: cur.color }} />{ROLE_LABEL[cur.role]}</span></h4>
          {cur.text.map((t, i) => <p key={i}><Rich text={t} /></p>)}
          <div className="links">{cur.links.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}</div>
        </div>
      </div>
    </div>
  );
}
