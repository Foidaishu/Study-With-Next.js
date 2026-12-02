import Link from 'next/link';
import RequestPath from '@/components/diagrams/RequestPath';
import { DoneMark } from '@/components/DoneMark';
import { FILES } from '@/data/files';
import { TRAILS } from '@/data/trails';
import { codeHref } from '@/lib/paths';

export default function Home() {
  const chunkCount = FILES.reduce((n, f) => n + f.chunks.length, 0);
  const first = TRAILS[0].steps[0];
  return (
    <>
      <div className="wrap-wide">
        <section className="hero">
          <p className="eyebrow"><span />REST API · Laravel MVC · a real inventory app</p>
          <h1>Learn <em>REST</em> and Laravel <em>MVC</em> from real code</h1>
          <div className="hero-start" aria-hidden="true">start<i>↓</i></div>
          <p className="lede">
            This site teaches the basics first, then walks through the actual code of the team’s Laravel inventory system.
            Click any block of code to read what it does and why.
          </p>
          <div className="hero-actions">
            <Link className="btn tape" href="/learn/rest">Start with REST basics</Link>
            <Link className="btn ghost" href={codeHref(first.file, first.chunk) + '?trail=' + TRAILS[0].id + '&step=0'}>
              Or follow a request through the code
            </Link>
          </div>
        </section>
        <div className="widget" style={{ marginTop: 34 }}>
          <span className="widget-title">One request, start to finish</span>
          <RequestPath autoplay initialScenario="list-items" />
        </div>
      </div>

      <div className="wrap">
        <h2 className="section-title">The study path</h2>
        <ol className="path-list">
          <li>
            <DoneMark id="rest" />
            <Link href="/learn/rest">REST basics</Link>
            <p>What an API is, how an HTTP request and response look, and which status codes this app returns.</p>
          </li>
          <li>
            <DoneMark id="mvc" />
            <Link href="/learn/mvc">Laravel MVC</Link>
            <p>Routes, middleware, controllers, models, Blade views and policies, each tied to a file in this project.</p>
          </li>
          <li>
            <Link href="/diagrams">Diagrams</Link>
            <p>Request path, architecture map, database tables, a permission simulator and a legacy-to-Laravel comparison.</p>
          </li>
          <li>
            <Link href="/code">Code explorer</Link>
            <p>{chunkCount} annotated blocks across {FILES.length} files. Click a block to read the idea behind it.</p>
          </li>
          <li>
            <Link href="/practice">Practice</Link>
            <p>Quiz, flashcards, fill-the-blank code in exam format, and order-the-steps puzzles.</p>
          </li>
        </ol>

        <h2 className="section-title">Trails through the code</h2>
        <p className="muted ui" style={{ maxWidth: '62ch' }}>
          A trail visits the files one request touches, in the order they run. Each stop has a short note, and the previous
          and next buttons stay with you.
        </p>
        <ul className="trail-list">
          {TRAILS.map((t) => (
            <li key={t.id}>
              <Link href={`${codeHref(t.steps[0].file, t.steps[0].chunk)}?trail=${t.id}&step=0`}>{t.title}</Link>
              <p>{t.blurb} ({t.steps.length} stops)</p>
            </li>
          ))}
        </ul>

        <h2 className="section-title">About the sample app</h2>
        <p>
          The application keeps master data for a warehouse: items, vendors, warehouse racks and operational vehicles.
          Users have one of three roles. Viewers can read, staff can add records and edit their own, and admins can edit
          everything, delete, and manage users. The same data is also available as a read-only JSON API protected by tokens.
        </p>
        <div className="callout tip">
          <strong>Demo accounts. </strong>
          The seeder creates <code>admin@example.com</code>, <code>staff@example.com</code> and <code>viewer@example.com</code>.
          All three use the password written in <Link href={codeHref('database/seeders/DatabaseSeeder.php', 'seed-loop')}>DatabaseSeeder</Link>.
          Run the project locally and log in as each role to compare what changes.
        </div>
      </div>
    </>
  );
}
