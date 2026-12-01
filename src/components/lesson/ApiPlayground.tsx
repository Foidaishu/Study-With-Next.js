'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Rich } from '@/lib/rich';
import { codeHref as c } from '@/lib/paths';
import { ROUTES, evaluateMiddleware, matchRoute, type Role } from '../../data/routes';

type Caller = 'none' | 'viewer' | 'staff' | 'admin' | 'inactive';
const CALLERS: { id: Caller; label: string }[] = [
  { id: 'none', label: 'No token' },
  { id: 'viewer', label: 'Viewer' },
  { id: 'staff', label: 'Staff' },
  { id: 'admin', label: 'Admin' },
  { id: 'inactive', label: 'Deactivated staff' },
];

const PATHS = ['/api/items', '/api/vendors', '/api/warehouses', '/api/vehicles', '/api/items/1', '/api/users'];
const METHODS = ['GET', 'POST', 'DELETE'];

const OWNERS = ['Rina', 'Dimas', 'Sari', 'Budi'];
const CATS = ['Electronics', 'Mechanical Parts', 'Raw Materials', 'Consumables', 'Packaging'];
const TOTALS: Record<string, number> = { '/api/items': 32, '/api/vendors': 9, '/api/warehouses': 18, '/api/vehicles': 4 };

function row(path: string, id: number): Record<string, unknown> {
  const created_by = OWNERS[id % OWNERS.length];
  const created_at = `2026-11-${String(1 + (id % 28)).padStart(2, '0')}T09:${String(id % 60).padStart(2, '0')}:00+00:00`;
  switch (path) {
    case '/api/items':
      return { id, item_name: `Sample item ${id}`, tech_spec: id % 3 ? null : 'Zinc plated', unit_size: '100 pcs', category: CATS[id % CATS.length], created_by, created_at };
    case '/api/vendors':
      return { id, vendor_name: `Sample vendor ${id}`, office_address: 'Jl. Contoh No. 1', company_legality: ['PT', 'CV', 'Firma'][id % 3], pic_name: 'Contact person', pic_contact: '0812-0000-000' + (id % 10), created_by, created_at };
    case '/api/warehouses':
      return { id, warehouse_name: `Sample warehouse ${id}`, aisle_number: String(1 + (id % 6)), rack_code: `R-${id}`, physical_capacity: '500 kg', created_by, created_at };
    default:
      return { id, serial: `VH-${String(id).padStart(3, '0')}`, type: ['forklift', 'trolley', 'pickup'][id % 3], status: 'available', created_by, created_at };
  }
}

interface Result {
  status: number;
  reason: string;
  checks: ReturnType<typeof evaluateMiddleware>['checks'];
  body: string;
  explain: string;
  routeFile?: { file: string; chunk: string };
}

function run(method: string, path: string, page: number, caller: Caller): Result {
  const route = matchRoute(method, path);
  if (!route || route.kind !== 'api') {
    const other = ROUTES.some((r) => r.kind === 'api' && new RegExp('^' + r.uri.replace(/\{[^}]+\}/g, '[^/]+') + '$').test(path));
    if (other) {
      return {
        status: 405, reason: 'Method Not Allowed', checks: [],
        body: JSON.stringify({ message: `The ${method} method is not supported for route ${path.slice(1)}. Supported methods: GET, HEAD.` }, null, 2),
        explain: 'The URL exists but only for `GET`. Laravel answers 405 before any middleware runs. The API in this repo is read-only, so writing happens through the web forms.',
      };
    }
    return {
      status: 404, reason: 'Not Found', checks: [],
      body: JSON.stringify({ message: `The route ${path.slice(1)} could not be found.` }, null, 2),
      explain: 'No route matches this method and path, so no middleware runs either, not even `auth:sanctum`. Unknown URLs answer 404 even without a token.',
    };
  }
  const role: Role = caller === 'inactive' ? 'staff' : caller === 'none' ? 'viewer' : caller;
  const { checks, stoppedAt } = evaluateMiddleware(route, { signedIn: caller !== 'none', role, active: caller !== 'inactive' });
  const routeFile = { file: route.file, chunk: route.chunk };
  if (stoppedAt) {
    const code = Number(stoppedAt.code);
    const message = code === 401 ? 'Unauthenticated.' : 'Your account has been deactivated.';
    return {
      status: code, reason: code === 401 ? 'Unauthorized' : 'Forbidden', checks, routeFile,
      body: JSON.stringify({ message }, null, 2),
      explain: code === 401
        ? `\`${stoppedAt.name}\` found no valid token. Because the path starts with \`api/\`, Laravel renders the error as JSON instead of redirecting to a login page.`
        : `\`${stoppedAt.name}\` stopped the request. The token is valid, but the account is switched off.`,
    };
  }
  const total = TOTALS[path];
  const per = 15;
  const last = Math.max(1, Math.ceil(total / per));
  const p = Math.min(Math.max(1, page), last);
  const startIdx = total - (p - 1) * per; // ordered by id descending
  const ids = Array.from({ length: Math.min(per, startIdx) }, (_, i) => startIdx - i);
  const url = (n: number | null) => (n ? `http://inventory.test${path}?page=${n}` : null);
  const out = {
    data: ids.map((id) => row(path, id)),
    links: { first: url(1), last: url(last), prev: p > 1 ? url(p - 1) : null, next: p < last ? url(p + 1) : null },
    meta: { current_page: p, from: ids[0] ? 1 + (p - 1) * per : null, last_page: last, per_page: per, to: (p - 1) * per + ids.length, total, path: `http://inventory.test${path}` },
  };
  const text = JSON.stringify(out, null, 2);
  return {
    status: 200, reason: 'OK', checks, routeFile,
    body: text,
    explain: `Every middleware passed, then \`Gate::authorize('viewAny', …)\` returned true for any role. The newest rows come first (\`orderByDesc('id')\`), fifteen per page. Page ${p} of ${last}.`,
  };
}

export default function ApiPlayground() {
  const [method, setMethod] = useState('GET');
  const [path, setPath] = useState('/api/items');
  const [caller, setCaller] = useState<Caller>('viewer');
  const [page, setPage] = useState(1);
  const res = useMemo(() => run(method, path, page, caller), [method, path, page, caller]);
  const tokenLine = caller === 'none' ? '' : `Authorization: Bearer ${caller === 'inactive' ? '9|stale…' : '7|k3Xw…'}\n`;
  const q = page > 1 ? `?page=${page}` : '';
  const stat = `s${String(res.status)[0]}`;

  return (
    <div className="widget" id="playground-widget">
      <span className="widget-title">API playground (simulated)</span>
      <p className="hint">No server runs here. The checks use the same rules as the route table, with made-up rows. Change a setting and watch the status code.</p>
      <div className="field-row">
        <div className="field">
          <span className="lbl">Method</span>
          <div className="seg" role="group" aria-label="Method">
            {METHODS.map((m) => (
              <button key={m} type="button" aria-pressed={method === m} onClick={() => setMethod(m)}>{m}</button>
            ))}
          </div>
        </div>
        <div className="field">
          <label htmlFor="pg-path">Path</label>
          <select id="pg-path" value={path} onChange={(e) => { setPath(e.target.value); setPage(1); }}>
            {PATHS.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div className="field">
          <span className="lbl">Token belongs to</span>
          <div className="seg" role="group" aria-label="Token owner">
            {CALLERS.map((cl) => (
              <button key={cl.id} type="button" aria-pressed={caller === cl.id} onClick={() => setCaller(cl.id)}>{cl.label}</button>
            ))}
          </div>
        </div>
        <div className="field">
          <label htmlFor="pg-page">Page</label>
          <input id="pg-page" type="number" min={1} max={3} value={page} onChange={(e) => setPage(Number(e.target.value) || 1)} style={{ width: 70 }} />
        </div>
      </div>
      <pre className="http" aria-label="Request">{`${method} ${path}${q} HTTP/1.1\nAccept: application/json\n${tokenLine}`.trimEnd()}</pre>
      <div className="widget-grid">
        <div>
          <p style={{ margin: '0 0 8px' }}><span className={`badge-status ${stat}`}>{res.status}</span> <strong style={{ fontFamily: 'var(--font-ui)' }}>{res.reason}</strong></p>
          <pre className="json" aria-label="Response body" tabIndex={0}>{res.body}</pre>
        </div>
        <div className="detail" aria-live="polite">
          <h4>Why this answer</h4>
          <p><Rich text={res.explain} /></p>
          {res.checks.length > 0 && (
            <ol className="checks">
              {res.checks.map((ck, i) => (
                <li key={i} className={ck.state}>
                  <span className="mk">{ck.state === 'pass' ? '✓' : ck.state === 'fail' ? '✗' : '–'}</span>
                  <span><strong>{ck.name}</strong><small>{ck.text}</small></span>
                </li>
              ))}
            </ol>
          )}
          {res.routeFile && <div className="links"><Link href={c(res.routeFile.file, res.routeFile.chunk)}>The route</Link><Link href={c('bootstrap/app.php', 'json-errors')}>JSON error rule</Link></div>}
        </div>
      </div>
    </div>
  );
}
