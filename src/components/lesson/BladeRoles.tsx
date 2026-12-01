'use client';

import { useState } from 'react';
import Link from 'next/link';
import { codeHref as c } from '@/lib/paths';
import { policyAllows, type Role } from '../../data/routes';

export default function BladeRoles() {
  const [role, setRole] = useState<Role>('staff');
  const [owned, setOwned] = useState(true);
  const upd = policyAllows(role, 'update', owned);
  const del = policyAllows(role, 'delete', owned);
  const add = policyAllows(role, 'create', false);
  const any = upd.allowed || del.allowed;
  const D = (ok: boolean) => <span className={ok ? 'yes' : 'no'}>{ok ? 'true' : 'false'}</span>;

  return (
    <div className="widget">
      <span className="widget-title">One template, three different pages</span>
      <p className="hint">The Blade file is the same for everyone. The permission directives decide which buttons the HTML contains.</p>
      <div className="field-row">
        <div className="field">
          <span className="lbl">Viewing as</span>
          <div className="seg" role="group" aria-label="Role">
            {(['admin', 'staff', 'viewer'] as Role[]).map((r) => <button key={r} type="button" aria-pressed={role === r} onClick={() => setRole(r)}>{r}</button>)}
          </div>
        </div>
        <div className="field">
          <span className="lbl">This row was created by</span>
          <div className="seg" role="group" aria-label="Row owner">
            <button type="button" aria-pressed={owned} onClick={() => setOwned(true)}>this user</button>
            <button type="button" aria-pressed={!owned} onClick={() => setOwned(false)}>someone else</button>
          </div>
        </div>
      </div>
      <div className="widget-grid">
        <div>
          <h4 style={{ fontFamily: 'var(--font-ui)', fontSize: '.95rem' }}>What the browser shows</h4>
          <div className="rowcell" aria-label="Rendered action cell">
            <span>Hex bolt M8</span>
            {any ? (
              <>
                {upd.allowed && <span className="fake-btn edit">Edit</span>}
                {del.allowed && <span className="fake-btn del">Delete</span>}
              </>
            ) : <span>-</span>}
          </div>
          <div className="rowcell" style={{ marginTop: 10 }} aria-label="Rendered add button area">
            {add.allowed ? <span className="fake-btn add">Add Another Item</span> : <span className="muted">(no add button)</span>}
          </div>
        </div>
        <div className="detail">
          <h4>How each directive answered</h4>
          <table className="simple matrix mini">
            <tbody>
              <tr><td><code>@canany(['update','delete'], $item)</code></td><td>{D(any)}</td></tr>
              <tr><td><code>@can('update', $item)</code></td><td>{D(upd.allowed)}</td></tr>
              <tr><td><code>@can('delete', $item)</code></td><td>{D(del.allowed)}</td></tr>
              <tr><td><code>@can('create', Item::class)</code></td><td>{D(add.allowed)}</td></tr>
            </tbody>
          </table>
          <p className="mini">Each <code>@can</code> calls the same <code>ItemPolicy</code> method the controller uses. The buttons are a convenience: a viewer who types the edit URL still gets 403 from the middleware.</p>
          <div className="links">
            <Link href={c('resources/views/items/index.blade.php', 'row-actions')}>The template</Link>
            <Link href={c('app/Policies/ItemPolicy.php', 'update')}>ItemPolicy</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
