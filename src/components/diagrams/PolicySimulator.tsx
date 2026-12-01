'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ROUTES, evaluateMiddleware, policyAllows, type Role, type RouteEntry } from '@/data/routes';
import { codeHref as c } from '@/lib/paths';

type Who = 'guest' | Role;
type Channel = 'web' | 'api';
type Mod = 'items' | 'vendors' | 'warehouses' | 'fleet' | 'users';

const MODS: { key: Mod; label: string }[] = [
  { key: 'items', label: 'Items' },
  { key: 'vendors', label: 'Vendors' },
  { key: 'warehouses', label: 'Warehouses' },
  { key: 'fleet', label: 'Fleet' },
  { key: 'users', label: 'Admin: users' },
];

const API_ID: Record<string, string> = { items: 'api.items', vendors: 'api.vendors', warehouses: 'api.warehouses', fleet: 'api.vehicles' };

function routesFor(mod: Mod, ch: Channel): RouteEntry[] {
  if (mod === 'users') return ch === 'web' ? ROUTES.filter((r) => r.id.startsWith('admin.users')) : [];
  if (ch === 'api') return ROUTES.filter((r) => r.id === API_ID[mod]);
  return ROUTES.filter((r) => r.module === mod);
}

export default function PolicySimulator() {
  const [who, setWho] = useState<Who>('staff');
  const [active, setActive] = useState(true);
  const [mod, setMod] = useState<Mod>('items');
  const [ch, setCh] = useState<Channel>('web');
  const [rid, setRid] = useState<string>('items.update');
  const [own, setOwn] = useState(false);

  const options = routesFor(mod, ch);
  const route = options.find((r) => r.id === rid) ?? options[0];

  const result = useMemo(() => {
    if (!route) return null;
    const role: Role = who === 'guest' ? 'viewer' : who;
    const mw = evaluateMiddleware(route, { signedIn: who !== 'guest', role, active });
    const items: { label: string; state: 'pass' | 'fail' | 'skip'; text: string }[] = mw.checks.map((k) => ({
      label: k.name,
      state: k.state,
      text: k.code && k.state === 'fail' ? `${k.text} (${k.code})` : k.text,
    }));
    let code = mw.stoppedAt?.code ?? '';
    let blockedBy: string | null = mw.stoppedAt ? mw.stoppedAt.name : null;
    let note: string | null = null;

    if (!mw.stoppedAt) {
      if (route.ability && route.gate) {
        const p = policyAllows(role, route.ability, own);
        items.push({ label: `Policy: ${route.ability}`, state: p.allowed ? 'pass' : 'fail', text: p.allowed ? p.reason : `${p.reason} (403)` });
        if (!p.allowed) { code = '403'; blockedBy = `policy ${route.ability}`; }
      } else if (route.ability && !route.gate) {
        items.push({ label: 'Policy', state: 'skip', text: 'FleetController never calls Gate::authorize, so VehiclePolicy is not consulted for web requests.' });
        const p = policyAllows(role, route.ability, own);
        if (!p.allowed && p.reason) note = `If the policy were checked, this request would be refused: ${p.reason}`;
      } else {
        items.push({ label: 'Policy', state: 'skip', text: 'This controller does not use a policy; it works on the signed-in user only or on a role check.' });
      }
    }
    const allowed = !code;
    return { items, allowed, code, blockedBy, note };
  }, [route, who, active, own]);

  const changeMod = (m: Mod) => {
    setMod(m);
    const opts = routesFor(m, ch);
    const next = opts[0] ?? routesFor(m, 'web')[0];
    if (!opts.length) setCh('web');
    setRid((opts.find((r) => r.actionKey === route?.actionKey) ?? next)?.id ?? '');
  };
  const changeCh = (x: Channel) => {
    setCh(x);
    const opts = routesFor(mod, x);
    if (opts.length) setRid(opts[0].id);
  };

  return (
    <div>
      <p className="hint">Pick who is asking and what they try. The checks run in the same order as in the app and the first failure stops the request.</p>
      <div className="field-row">
        <div className="field">
          <span className="lbl">Who is asking</span>
          <div className="seg" role="group" aria-label="Who is asking">
            {(['guest', 'viewer', 'staff', 'admin'] as Who[]).map((w) => (
              <button key={w} aria-pressed={who === w} onClick={() => setWho(w)}>{w === 'guest' ? 'Not signed in' : w[0].toUpperCase() + w.slice(1)}</button>
            ))}
          </div>
        </div>
        <div className="field">
          <span className="lbl">Account</span>
          <div className="seg" role="group" aria-label="Account state">
            <button aria-pressed={active} onClick={() => setActive(true)}>Active</button>
            <button aria-pressed={!active} onClick={() => setActive(false)}>Deactivated</button>
          </div>
        </div>
        <div className="field">
          <label htmlFor="sim-mod">Module</label>
          <select id="sim-mod" value={mod} onChange={(e) => changeMod(e.target.value as Mod)}>
            {MODS.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
          </select>
        </div>
        <div className="field">
          <span className="lbl">Through</span>
          <div className="seg" role="group" aria-label="Channel">
            <button aria-pressed={ch === 'web'} onClick={() => changeCh('web')}>Web page</button>
            <button aria-pressed={ch === 'api'} disabled={mod === 'users'} onClick={() => changeCh('api')}>JSON API</button>
          </div>
        </div>
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor="sim-action">Action</label>
          <select id="sim-action" value={route?.id} onChange={(e) => setRid(e.target.value)}>
            {options.map((r) => <option key={r.id} value={r.id}>{r.label} ({r.method} {r.uri})</option>)}
          </select>
        </div>
        <div className="field">
          <span className="lbl">Whose record</span>
          <div className="seg" role="group" aria-label="Record owner">
            <button aria-pressed={own} onClick={() => setOwn(true)}>Own record</button>
            <button aria-pressed={!own} onClick={() => setOwn(false)}>Someone else’s</button>
          </div>
        </div>
      </div>

      {route && result && (
        <>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', marginTop: 6 }}>
            <span className={`verdict ${result.allowed ? 'allow' : result.code === '302' ? 'warn' : 'deny'}`}>
              {result.allowed ? 'Allowed: the controller runs' : result.code === '302' ? 'Redirected (302)' : `Refused (${result.code})`}
            </span>
            {result.blockedBy && <span className="ui muted" style={{ fontSize: '0.9rem' }}>Stopped by <code>{result.blockedBy}</code></span>}
          </div>
          <ol className="checks">
            {result.items.map((it, i) => (
              <li key={i} className={it.state}>
                <span className="mk" aria-hidden="true">{it.state === 'pass' ? '✓' : it.state === 'fail' ? '✗' : '–'}</span>
                <span>
                  <strong>{it.label}</strong> <span className="sr-only">{it.state}</span>
                  <small>{it.text}</small>
                </span>
              </li>
            ))}
          </ol>
          {result.note && <div className="callout watch" style={{ marginTop: 12 }}><strong>Compare with items. </strong>{result.note}</div>}
          <div className="links ui" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 16px', marginTop: 12, fontWeight: 600, fontSize: '0.9rem' }}>
            <Link href={c(route.file, route.chunk)}>Route definition</Link>
            <Link href={c('app/Http/Middleware/EnsureUserHasRole.php', 'handle')}>role middleware</Link>
            <Link href={c('app/Policies/ItemPolicy.php', 'update')}>ItemPolicy</Link>
            {mod === 'fleet' && ch === 'web' && <Link href={c('app/Http/Controllers/FleetController.php', 'store')}>FleetController (no Gate calls)</Link>}
          </div>
        </>
      )}
    </div>
  );
}
