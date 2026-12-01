'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { codeHref as c } from '@/lib/paths';

const FILLABLE = ['item_name', 'tech_spec', 'unit_size', 'category'];

const PAYLOAD_FIELDS: { key: string; value: string; note: string }[] = [
  { key: 'item_name', value: 'Hex bolt M8', note: 'normal form field' },
  { key: 'category', value: 'Mechanical Parts', note: 'normal form field' },
  { key: 'unit_size', value: '100 pcs', note: 'normal form field' },
  { key: 'user_id', value: '99', note: 'tampering: claims another owner' },
  { key: 'is_admin', value: 'true', note: 'tampering: not even a column' },
];

export default function EloquentDemo() {
  const [on, setOn] = useState<Record<string, boolean>>({ item_name: true, category: true, unit_size: true, user_id: true, is_admin: false });
  const [signedIn, setSignedIn] = useState(true);
  const userId = 7;

  const r = useMemo(() => {
    const sent = PAYLOAD_FIELDS.filter((f) => on[f.key]);
    const kept = sent.filter((f) => FILLABLE.includes(f.key));
    const dropped = sent.filter((f) => !FILLABLE.includes(f.key));
    const row: Record<string, string> = Object.fromEntries(kept.map((f) => [f.key, f.value]));
    let stamped = false;
    if (signedIn && !row.user_id) { row.user_id = String(userId); stamped = true; }
    const missing = ['item_name', 'category', 'user_id'].filter((k) => !row[k]);
    return { sent, kept, dropped, row, stamped, missing };
  }, [on, signedIn]);

  return (
    <div className="widget">
      <span className="widget-title">What <code>Item::create()</code> does with a payload</span>
      <p className="hint">Tick the fields a client sends. Two of them are things a normal form never sends.</p>
      <div className="step-io">
        <div>
          {PAYLOAD_FIELDS.map((f) => (
            <label key={f.key} className="chk">
              <input type="checkbox" checked={!!on[f.key]} onChange={(e) => setOn({ ...on, [f.key]: e.target.checked })} />
              <code>{f.key}</code> = {f.value} <span className="muted">({f.note})</span>
            </label>
          ))}
          <label className="chk" style={{ marginTop: 10 }}>
            <input type="checkbox" checked={signedIn} onChange={(e) => setSignedIn(e.target.checked)} />
            A user is signed in (id {userId}). Untick to imitate <code>php artisan tinker</code> or a seeder.
          </label>
        </div>
        <div className="detail" aria-live="polite">
          <h4>1. The <code>$fillable</code> filter</h4>
          <p>Only these names may be set through <code>create([...])</code>: <code>{FILLABLE.join(', ')}</code>.</p>
          <pre className="json">{r.sent.length === 0 ? '(empty payload)' : r.sent.map((f) => `${r.kept.includes(f) ? '  keep ' : '  drop '}${f.key}`).join('\n')}</pre>
          {r.dropped.length > 0 && <p>Dropped fields are ignored without an error. A client cannot claim an owner by sending <code>user_id</code>.</p>}
          <h4>2. The <code>creating</code> hook</h4>
          <p>
            {r.stamped
              ? <>Fires just before the insert. A user is signed in and <code>user_id</code> is empty, so it sets <code>user_id = {userId}</code>.</>
              : signedIn
                ? <>Fires just before the insert, but <code>user_id</code> is already set, so nothing changes.</>
                : <>Fires just before the insert. Nobody is signed in (<code>Auth::check()</code> is false), so it does nothing.</>}
          </p>
          <h4>3. The insert</h4>
          {r.missing.length === 0 ? (
            <pre className="json">{`INSERT INTO items (${Object.keys(r.row).join(', ')})\nVALUES (${Object.values(r.row).map((v) => `'${v}'`).join(', ')})`}</pre>
          ) : (
            <p><strong>Database error.</strong> <code>{r.missing.join(', ')}</code> {r.missing.length > 1 ? 'have' : 'has'} no value and the column does not allow null. The web form validates before saving, so the first two cannot happen there. A missing owner can: that is why seeding and tests set <code>user_id</code> by direct assignment.</p>
          )}
          <div className="links">
            <Link href={c('app/Models/Item.php', 'fillable')}>$fillable</Link>
            <Link href={c('app/Models/Concerns/BelongsToUser.php', 'boot')}>The hook</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
