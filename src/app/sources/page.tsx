import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Sources' };

const GROUPS: { title: string; items: { href: string; label: string; note: string }[] }[] = [
  {
    title: 'HTTP and REST',
    items: [
      { href: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview', label: 'MDN: An overview of HTTP', note: 'Clear diagrams of clients, servers, requests and responses.' },
      { href: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods', label: 'MDN: HTTP request methods', note: 'GET, POST, PUT, PATCH, DELETE and what “safe” and “idempotent” mean.' },
      { href: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Status', label: 'MDN: HTTP response status codes', note: 'Every status code with a short explanation.' },
      { href: 'https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm', label: 'Fielding: Representational State Transfer (REST)', note: 'The original definition of REST, chapter 5 of the dissertation.' },
    ],
  },
  {
    title: 'MVC',
    items: [
      { href: 'https://developer.mozilla.org/en-US/docs/Glossary/MVC', label: 'MDN glossary: MVC', note: 'A one-page definition with a diagram.' },
    ],
  },
  {
    title: 'Laravel documentation',
    items: [
      { href: 'https://laravel.com/docs/lifecycle', label: 'Request lifecycle', note: 'What happens between public/index.php and the response.' },
      { href: 'https://laravel.com/docs/routing', label: 'Routing', note: 'Route groups, prefixes, names and route-model binding.' },
      { href: 'https://laravel.com/docs/middleware', label: 'Middleware', note: 'Writing and registering middleware, aliases and parameters.' },
      { href: 'https://laravel.com/docs/controllers', label: 'Controllers', note: 'Resource controllers and dependency injection.' },
      { href: 'https://laravel.com/docs/validation', label: 'Validation', note: 'All rules, including unique with ignore.' },
      { href: 'https://laravel.com/docs/eloquent', label: 'Eloquent ORM', note: 'Models, mass assignment, casts and events.' },
      { href: 'https://laravel.com/docs/eloquent-relationships', label: 'Eloquent relationships', note: 'belongsTo, hasMany and eager loading.' },
      { href: 'https://laravel.com/docs/eloquent-resources', label: 'Eloquent API resources', note: 'Shaping JSON output and pagination.' },
      { href: 'https://laravel.com/docs/authorization', label: 'Authorization', note: 'Gates and policies.' },
      { href: 'https://laravel.com/docs/sanctum', label: 'Sanctum', note: 'API tokens and the auth:sanctum guard.' },
      { href: 'https://laravel.com/docs/blade', label: 'Blade templates', note: 'Layouts, directives and escaping.' },
      { href: 'https://laravel.com/docs/migrations', label: 'Migrations', note: 'Creating and changing tables.' },
    ],
  },
];

export default function Sources() {
  return (
    <div className="wrap" style={{ paddingTop: 32 }}>
      <h1 style={{ fontSize: 'clamp(2rem,4vw,3rem)' }}>Sources</h1>
      <p className="muted" style={{ maxWidth: '60ch', marginTop: 12 }}>
        The interactive diagrams are drawn for this project. The reference figures in the lessons are MDN Web
        Docs diagrams, loaded from MDN’s servers with a credit under each one (MDN content is by Mozilla contributors,
        CC BY-SA 2.5). These pages are the references used to write the lessons, and the best places to go deeper.
      </p>
      {GROUPS.map((g) => (
        <section key={g.title}>
          <h2 className="section-title">{g.title}</h2>
          <ul className="sources-list">
            {g.items.map((i) => (
              <li key={i.href}>
                <a href={i.href} target="_blank" rel="noreferrer">{i.label}</a>
                <p>{i.note}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
