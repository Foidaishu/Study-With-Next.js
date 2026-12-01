import Figure from '@/components/Figure';
import type { Metadata } from 'next';
import ArchitectureMap from '@/components/diagrams/ArchitectureMap';
import ErdDiagram from '@/components/diagrams/ErdDiagram';
import LegacyMap, { type LegacyPair } from '@/components/diagrams/LegacyMap';
import PolicySimulator from '@/components/diagrams/PolicySimulator';
import RequestPath from '@/components/diagrams/RequestPath';
import { excerpt } from '@/lib/excerpt';

export const metadata: Metadata = { title: 'Diagrams' };

const L = 'legacy/Item-Catalog-Master-Data/';
const ITEM = 'app/Http/Controllers/ItemController.php';

function pairs(): LegacyPair[] {
  return [
    {
      id: 'connection',
      title: 'Database connection',
      legacyLabel: 'connection.php',
      laravelLabel: '.env and config/database.php',
      legacyCode: excerpt(L + 'connection.php', 'credentials'),
      laravelCode: 'DB_CONNECTION=mysql\nDB_HOST=127.0.0.1\nDB_PORT=3306\nDB_DATABASE=laravel\nDB_USERNAME=root\nDB_PASSWORD=',
      laravelLang: 'text',
      legacyFile: L + 'connection.php',
      legacyChunk: 'credentials',
      why: 'The legacy page hard-codes its login. In Laravel the values sit in `.env`, which stays out of Git, and `config/database.php` reads them. The `.env.example` in this repo defaults to SQLite and lists the host, port and user lines as comments, so the block above is what a MySQL setup would use.',
    },
    {
      id: 'query',
      title: 'Fetching the rows',
      legacyLabel: 'output-form.php',
      laravelLabel: 'ItemController::index',
      legacyCode: excerpt(L + 'output-form.php', 'query'),
      laravelCode: excerpt(ITEM, 'index'),
      laravelLang: 'php',
      legacyFile: L + 'output-form.php',
      legacyChunk: 'query',
      laravelFile: ITEM,
      laravelChunk: 'index',
      why: 'Writing SQL by hand becomes a model call. The controller also gained a permission check and eager loading of the owner.',
    },
    {
      id: 'escape',
      title: 'Printing values safely',
      legacyLabel: 'output-form.php',
      laravelLabel: 'items/index.blade.php',
      legacyCode: excerpt(L + 'output-form.php', 'row-fields'),
      laravelCode: excerpt('resources/views/items/index.blade.php', 'row-fields'),
      laravelLang: 'blade',
      legacyFile: L + 'output-form.php',
      legacyChunk: 'row-fields',
      laravelFile: 'resources/views/items/index.blade.php',
      laravelChunk: 'row-fields',
      why: '`htmlspecialchars` must be remembered on every field. Blade’s `{{ }}` escapes automatically, so forgetting is the exception that needs `{!! !!}`.',
    },
    {
      id: 'buttons',
      title: 'Edit and delete buttons',
      legacyLabel: 'output-form.php',
      laravelLabel: 'items/index.blade.php',
      legacyCode: excerpt(L + 'output-form.php', 'row-actions'),
      laravelCode: excerpt('resources/views/items/index.blade.php', 'row-actions'),
      laravelLang: 'blade',
      legacyFile: L + 'output-form.php',
      legacyChunk: 'row-actions',
      laravelFile: 'resources/views/items/index.blade.php',
      laravelChunk: 'row-actions',
      why: 'The legacy buttons are links shown to everyone. The Laravel version asks the policy per row and sends the delete as a POST form with a CSRF token.',
    },
    {
      id: 'save',
      title: 'Saving a new item',
      legacyLabel: 'add-form.php',
      laravelLabel: 'ItemController::store',
      legacyCode: excerpt(L + 'add-form.php', 'insert'),
      laravelCode: excerpt(ITEM, 'store'),
      laravelLang: 'php',
      legacyFile: L + 'add-form.php',
      legacyChunk: 'insert',
      laravelFile: ITEM,
      laravelChunk: 'store',
      why: 'The SQL INSERT is replaced by `Item::create`. Authorization and validation are new, and the redirect carries a flash message.',
    },
    {
      id: 'delete',
      title: 'Deleting an item',
      legacyLabel: 'delete-form.php',
      laravelLabel: 'ItemController::destroy',
      legacyCode: excerpt(L + 'delete-form.php', 'delete-by-get'),
      laravelCode: excerpt(ITEM, 'destroy'),
      laravelLang: 'php',
      legacyFile: L + 'delete-form.php',
      legacyChunk: 'delete-by-get',
      laravelFile: ITEM,
      laravelChunk: 'destroy',
      why: 'A GET link that deletes data is a risk. The Laravel route accepts only `DELETE`, which a browser can send only through a form with a valid CSRF token, and only admins pass the policy.',
    },
  ];
}

export default function Diagrams() {
  return (
    <div className="wrap-wide">
      <div className="lesson-head" style={{ paddingTop: 30 }}>
        <h1 style={{ fontSize: 'clamp(2rem,4vw,3rem)' }}>Diagrams</h1>
        <p className="muted" style={{ fontSize: '1.15rem', maxWidth: '62ch', marginTop: 12 }}>
          Five interactive views of the same codebase: how one request travels, how the folders connect, how the tables
          relate, who may do what, and how the plain-PHP version became Laravel. Every box links to the code behind it.
        </p>
      </div>

      <section id="generic" style={{ marginTop: 40 }}>
        <h2 className="section-title">The generic picture first</h2>
        <p className="muted" style={{ maxWidth: '62ch' }}>
          Every dynamic website, Laravel included, follows this outline. The interactive diagrams below are the same story
          with this project’s real files in place of the generic boxes.
        </p>
        <Figure id="dynamicServer" />
      </section>

      <section id="request-path" className="widget" style={{ marginTop: 40 }}>
        <span className="widget-title">Request path</span>
        <RequestPath />
      </section>

      <section id="architecture" className="widget">
        <span className="widget-title">Architecture map</span>
        <ArchitectureMap />
      </section>

      <section id="erd" className="widget">
        <span className="widget-title">Database tables</span>
        <ErdDiagram />
      </section>

      <section id="policy" className="widget">
        <span className="widget-title">Permission simulator</span>
        <PolicySimulator />
      </section>

      <section id="legacy" className="widget">
        <span className="widget-title">Legacy PHP to Laravel</span>
        <LegacyMap pairs={pairs()} />
      </section>
    </div>
  );
}
