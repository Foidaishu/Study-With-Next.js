'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Rich } from '@/lib/rich';
import { codeHref as c } from '@/lib/paths';
import { ROUTES, evaluateMiddleware } from '../../data/routes';
import { WHO_OPTIONS, whoOf, type WhoId } from './who';

const PRESETS = ['items.index', 'items.store', 'admin.users.index', 'login.attempt', 'api.items'];
const CODE: Record<string, { label: string; href: string }> = {
  role: { label: 'EnsureUserHasRole', href: c('app/Http/Middleware/EnsureUserHasRole.php', 'handle') },
  active: { label: 'EnsureUserIsActive', href: c('app/Http/Middleware/EnsureUserIsActive.php', 'handle') },
  'api.active': { label: 'EnsureApiUserIsActive', href: c('app/Http/Middleware/EnsureApiUserIsActive.php', 'handle') },
};

export default function PipelineDemo() {
  const [rid, setRid] = useState('items.store');
  const [who, setWho] = useState<WhoId>('viewer');
  const [sel, setSel] = useState(0);
  const route = ROUTES.find((r) => r.id === rid)!;
  const { checks, stoppedAt } = useMemo(() => evaluateMiddleware(route, whoOf(who)), [route, who]);
  const stages = [
    ...checks.map((ck) => ({ name: ck.name, state: ck.state, text: ck.text, code: ck.code })),
    { name: route.action, state: stoppedAt ? 'skip' : 'pass', text: stoppedAt ? 'Never reached.' : 'The controller runs: authorize, validate, save or read, respond.', code: undefined as string | undefined },
  ];
  const cur = stages[Math.min(sel, stages.length - 1)];
  const link = CODE[cur.name.split(':')[0]];

  return (
    <div className="widget">
      <span className="widget-title">Middleware pipeline</span>
      <p className="hint">The request enters on the left and passes each checkpoint in order. The first failure ends it.</p>
      <div className="field-row">
        <div className="field">
          <label htmlFor="pl-route">Route</label>
          <select id="pl-route" value={rid} onChange={(e) => { setRid(e.target.value); setSel(0); }}>
            {PRESETS.map((id) => { const r = ROUTES.find((x) => x.id === id)!; return <option key={id} value={id}>{r.method} {r.uri}</option>; })}
          </select>
        </div>
        <div className="field">
          <label htmlFor="pl-who">Sent by</label>
          <select id="pl-who" value={who} onChange={(e) => setWho(e.target.value as WhoId)}>
            {WHO_OPTIONS.map((w) => <option key={w.id} value={w.id}>{w.label}</option>)}
          </select>
        </div>
      </div>
      <ol className="pipeline" aria-label="Middleware stages">
        {stages.map((s, i) => (
          <li key={i}>
            <button type="button" className={`stage ${s.state}${i === stages.length - 1 ? ' final' : ''}`} aria-pressed={sel === i} onClick={() => setSel(i)}>
              <span className="mk">{s.state === 'pass' ? '✓' : s.state === 'fail' ? '✗' : '–'}</span>
              <span className="nm">{s.name}</span>
              {s.code && <span className="cd">{s.code}</span>}
            </button>
          </li>
        ))}
      </ol>
      <div className="detail" aria-live="polite" style={{ marginTop: 14 }}>
        <h4><code>{cur.name}</code></h4>
        <p><Rich text={cur.text || 'Framework middleware with nothing to decide for this request.'} /></p>
        {link && <div className="links"><Link href={link.href}>{link.label}</Link></div>}
      </div>
    </div>
  );
}
