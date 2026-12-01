'use client';

import { useState } from 'react';
import Link from 'next/link';
import { codeHref } from '@/lib/paths';

// MDN draws a generic dynamic website with Django-style names. This widget maps each name to the
// part of this Laravel project that does the same job.
const ROWS = [
  {
    mdn: 'URL mapper',
    job: 'Looks at the verb and path and chooses which code runs.',
    laravel: 'Routes',
    where: 'routes/web.php and routes/modules/items.php',
    example: "Route::get('/{item}/edit', 'edit')->name('edit');",
    explain: 'One line connects a verb and a path to a controller method. Groups add shared rules such as login and role checks.',
    file: 'routes/modules/items.php',
    chunk: 'write-routes',
  },
  {
    mdn: 'View (the request handler)',
    job: 'Receives the request, decides what is needed, and builds the answer.',
    laravel: 'Controller',
    where: 'app/Http/Controllers/ItemController.php',
    example: "public function index() { Gate::authorize('viewAny', Item::class); return view('items.index', [...]); }",
    explain: 'Careful: MDN’s word “view” means the handler. In Laravel that job belongs to the controller, and “view” means the template.',
    file: 'app/Http/Controllers/ItemController.php',
    chunk: 'index',
  },
  {
    mdn: 'Models',
    job: 'Read and write the database and hold the data rules.',
    laravel: 'Eloquent model',
    where: 'app/Models/Item.php',
    example: "protected $fillable = ['item_name', 'tech_spec', 'unit_size', 'category'];",
    explain: 'A model class is a table. Item::create() inserts a row, and $fillable lists which columns a form may set.',
    file: 'app/Models/Item.php',
    chunk: 'fillable',
  },
  {
    mdn: 'Templates',
    job: 'Hold the HTML with holes where the data goes.',
    laravel: 'Blade view',
    where: 'resources/views/items/index.blade.php',
    example: '<td>{{ $item->item_name }}</td>',
    explain: 'Blade fills each hole with the row’s value and escapes it so user text cannot inject HTML.',
    file: 'resources/views/items/index.blade.php',
    chunk: 'row-actions',
  },
  {
    mdn: 'Database',
    job: 'Stores the rows.',
    laravel: 'Migration and seeder',
    where: 'database/migrations and database/seeders',
    example: "$table->string('item_name');",
    explain: 'Migrations describe the tables as code, so every teammate builds the same database with one command.',
    file: 'database/migrations/2026_10_24_000001_create_items_table.php',
    chunk: undefined,
  },
] as const;

export default function FrameworkTranslate() {
  const [i, setI] = useState(0);
  const r = ROWS[i];
  return (
    <div className="widget">
      <span className="widget-title">Translate MDN’s boxes into Laravel</span>
      <p className="hint">Pick a box from the MDN diagram. The right side shows the file in this repo that plays the same role.</p>
      <div className="xlate">
        <div className="xlate-left" role="tablist" aria-label="MDN diagram parts">
          {ROWS.map((row, k) => (
            <button key={row.mdn} type="button" role="tab" aria-selected={i === k} className={i === k ? 'on' : ''} onClick={() => setI(k)}>
              {row.mdn}
            </button>
          ))}
        </div>
        <div className="xlate-arrow" aria-hidden="true">→</div>
        <div className="xlate-right detail" role="tabpanel">
          <h4>{r.laravel}</h4>
          <p><strong>Job:</strong> {r.job}</p>
          <p>{r.explain}</p>
          <pre className="mini"><code>{r.example}</code></pre>
          <p className="muted"><code>{r.where}</code></p>
          <div className="links">
            <Link href={codeHref(r.file, r.chunk)}>Open it in the code explorer</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
