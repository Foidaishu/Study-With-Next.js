'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Rich } from '@/lib/rich';
import { codeHref as c } from '@/lib/paths';
import { ROUTES, evaluateMiddleware, matchRoute } from '../../data/routes';
import { WHO_OPTIONS, whoOf, type WhoId } from './who';

const METHODS = ['GET', 'POST', 'PUT', 'DELETE'];
const EXAMPLES: { label: string; method: string; path: string }[] = [
  { label: 'List items', method: 'GET', path: '/items' },
  { label: 'Edit item 5', method: 'GET', path: '/items/5/edit' },
  { label: 'Delete item 5', method: 'DELETE', path: '/items/5' },
  { label: 'Admin users', method: 'GET', path: '/admin/users' },
  { label: 'Show item 5', method: 'GET', path: '/items/5' },
  { label: 'Unknown page', method: 'GET', path: '/reports' },
];

const clean = (p: string) => ('/' + p.replace(/^https?:\/\/[^/]+/, '').split('?')[0].replace(/^\/+|\/+$/g, '')).replace(/\/$/, '') || '/';
const toRe = (uri: string, group: boolean) => new RegExp('^' + uri.replace(/\{[^}]+\}/g, group ? '([^/]+)' : '[^/]+') + '$');

export default function RouteMatcher() {
  const [method, setMethod] = useState('GET');
  const [path, setPath] = useState('/items/5/edit');
  const [who, setWho] = useState<WhoId>('staff');

  const out = useMemo(() => {
    const route = matchRoute(method, path);
    if (!route) {
      const p = clean(path);
      const allowed = [...new Set(ROUTES.filter((r) => toRe(r.uri, false).test(p)).flatMap((r) => r.method.split('|')))];
      return { route: null as null, allowed };
    }
    const m = clean(path).match(toRe(route.uri, true));
    const names = [...route.uri.matchAll(/\{([^}]+)\}/g)].map((x) => x[1]);
    const params = names.map((n, i) => ({ name: n, value: m?.[i + 1] ?? '' }));
    return { route, params, ...evaluateMiddleware(route, whoOf(who)) };
  }, [method, path, who]);

  return (
    <div className="widget">
      <span className="widget-title">Route matcher</span>
      <p className="hint">Type a request and pick who sends it. The page finds the route in the table taken from <code>routes/</code>, then runs its middleware in order.</p>
      <div className="tabs" role="group" aria-label="Examples" style={{ borderBottom: 'none', gap: 6, marginBottom: 10 }}>
        {EXAMPLES.map((e) => (
          <button key={e.label} type="button" className="btn sm ghost" onClick={() => { setMethod(e.method); setPath(e.path); }} style={{ marginBottom: 0 }}>{e.label}</button>
        ))}
      </div>
      <div className="field-row">
        <div className="field">
          <span className="lbl">Method</span>
          <div className="seg" role="group" aria-label="Method">
            {METHODS.map((m) => <button key={m} type="button" aria-pressed={method === m} onClick={() => setMethod(m)}>{m}</button>)}
          </div>
        </div>
        <div className="field" style={{ flex: '1 1 200px' }}>
          <label htmlFor="rm-path">Path</label>
          <input id="rm-path" type="text" className="mono" value={path} onChange={(e) => setPath(e.target.value)} style={{ width: '100%' }} spellCheck={false} />
        </div>
        <div className="field">
          <label htmlFor="rm-who">Sent by</label>
          <select id="rm-who" value={who} onChange={(e) => setWho(e.target.value as WhoId)}>
            {WHO_OPTIONS.map((w) => <option key={w.id} value={w.id}>{w.label}</option>)}
          </select>
        </div>
      </div>

      <div className="detail" aria-live="polite">
        {!out.route ? (
          out.allowed.length > 0 ? (
            <>
              <h4><span className="badge-status s4">405</span> Method not allowed</h4>
              <p>The path matches a route, but not for <code>{method}</code>. The table allows <code>{out.allowed.join(', ')}</code> here. Laravel stops at routing, so no middleware runs.</p>
            </>
          ) : (
            <>
              <h4><span className="badge-status s4">404</span> No route</h4>
              <p>Nothing in the route files matches this path, so the visitor gets a 404 page no matter who they are.</p>
            </>
          )
        ) : (
          <>
            <h4>Matched <code>{out.route.method} {out.route.uri}</code></h4>
            <p>
              Name <code>{out.route.name}</code>, handled by <code>{out.route.action}</code>.{' '}
              <Link href={c(out.route.file, out.route.chunk)}>See the route definition</Link>.
            </p>
            {out.params.length > 0 && (
              <p>
                <strong>Route-model binding.</strong> The URL part <code>{out.params.map((p) => `${p.name} = ${p.value}`).join(', ')}</code> is handed to the controller as a model: Laravel runs a lookup for that id and answers 404 if the row does not exist. The controller method just declares <code>(Item $item)</code>.
              </p>
            )}
            <h4 style={{ marginTop: 14 }}>Middleware, in order</h4>
            <ol className="checks">
              {out.checks.map((ck, i) => (
                <li key={i} className={ck.state}>
                  <span className="mk">{ck.state === 'pass' ? '✓' : ck.state === 'fail' ? '✗' : '–'}</span>
                  <span><strong>{ck.name}</strong><small><Rich text={ck.text} /></small></span>
                </li>
              ))}
            </ol>
            <p style={{ marginTop: 12 }}>
              {out.stoppedAt ? (
                <><span className={`badge-status s${out.stoppedAt.code?.[0] ?? '4'}`}>{out.stoppedAt.code}</span> The request ends at <code>{out.stoppedAt.name}</code>. The controller never runs.</>
              ) : (
                <><span className="badge-status s2">pass</span> Every middleware let it through. The controller method <code>{out.route.action}</code> runs next{out.route.gate ? <>, and its first line asks the policy for <code>{out.route.ability}</code>.</> : out.route.module === 'fleet' ? <>. This controller does not ask a policy at all, so the middleware above is the only guard.</> : '.'}</>
              )}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
