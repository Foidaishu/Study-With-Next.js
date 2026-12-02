'use client';

import Link from 'next/link';
import { useState } from 'react';
import { codeHref as c } from '@/lib/paths';
import { Rich } from '@/lib/rich';

interface Col { name: string; type?: string; pk?: boolean; fk?: boolean; note?: string }
interface Table {
  id: string;
  x: number;
  y: number;
  w: number;
  cols: Col[];
  dim?: boolean;
  about: string[];
  link: { label: string; href: string };
}

const ts: Col[] = [{ name: 'created_at' }, { name: 'updated_at' }];
const owner: Col = { name: 'user_id', type: 'FK → users.id', fk: true };

const TABLES: Table[] = [
  {
    id: 'users', x: 40, y: 150, w: 270,
    cols: [{ name: 'id', pk: true }, { name: 'name' }, { name: 'email', type: 'unique' }, { name: 'email_verified_at' }, { name: 'password', type: 'hashed' }, { name: 'remember_token' }, { name: 'role', type: 'viewer|staff|admin' }, { name: 'is_active', type: 'bool' }, ...ts],
    about: ['Every account. `role` and `is_active` were added by a later migration, with defaults `viewer` and true.', 'The `User` model defines no `items()` relation, so code can go from a record to its owner but not the other way.'],
    link: { label: 'users migration', href: c('database/migrations/0001_01_01_000000_create_users_table.php', 'users-table') },
  },
  {
    id: 'items', x: 470, y: 20, w: 270,
    cols: [{ name: 'id', pk: true }, owner, { name: 'item_name' }, { name: 'tech_spec', type: 'nullable' }, { name: 'unit_size', type: 'nullable' }, { name: 'category' }, ...ts],
    about: ['The master catalogue. Deleting a user deletes their items (`cascadeOnDelete`).', '`category` is plain text; the five allowed values live in `Item::CATEGORIES`.'],
    link: { label: 'items migration', href: c('database/migrations/2026_10_24_000001_create_items_table.php', 'owner-column') },
  },
  {
    id: 'vendors', x: 470, y: 200, w: 270,
    cols: [{ name: 'id', pk: true }, owner, { name: 'vendor_name' }, { name: 'office_address' }, { name: 'company_legality', type: 'PT|CV|Firma' }, { name: 'pic_name' }, { name: 'pic_contact' }, ...ts],
    about: ['Suppliers. The legal form is checked by the validation rule, not by the database.'],
    link: { label: 'vendors migration', href: c('database/migrations/2026_10_24_000002_create_vendors_table.php', 'table') },
  },
  {
    id: 'warehouses', x: 470, y: 400, w: 270,
    cols: [{ name: 'id', pk: true }, owner, { name: 'warehouse_name' }, { name: 'aisle_number' }, { name: 'rack_code' }, { name: 'physical_capacity', type: 'string' }, ...ts],
    about: ['Zones and racks. Capacity is a string, so the database cannot sum it.'],
    link: { label: 'warehouses migration', href: c('database/migrations/2026_10_24_000003_create_warehouses_table.php', 'table') },
  },
  {
    id: 'vehicles', x: 470, y: 580, w: 270,
    cols: [{ name: 'id', pk: true }, owner, { name: 'serial', type: 'unique, max 12' }, { name: 'type', type: 'enum' }, { name: 'status', type: 'enum' }, ...ts],
    about: ['Operational fleet. The only table with database-level `enum` columns and a unique constraint on its own data.'],
    link: { label: 'vehicles migration', href: c('database/migrations/2026_11_24_000001_create_vehicles_table.php', 'table') },
  },
  {
    id: 'tokens', x: 800, y: 200, w: 270,
    cols: [{ name: 'id', pk: true }, { name: 'tokenable_type', type: 'App\\Models\\User' }, { name: 'tokenable_id', type: 'polymorphic', fk: true }, { name: 'name' }, { name: 'token', type: 'hash, unique' }, { name: 'abilities' }, { name: 'last_used_at' }, { name: 'expires_at' }, ...ts],
    about: ['Sanctum’s table. One row per API token. `tokenable_type` plus `tokenable_id` can point at any model; here only users.'],
    link: { label: 'tokens migration', href: c('database/migrations/2026_11_24_110302_create_personal_access_tokens_table.php', 'table') },
  },
  {
    id: 'sessions', x: 800, y: 470, w: 270, dim: true,
    cols: [{ name: 'id', pk: true }, { name: 'user_id', type: 'nullable', fk: true }, { name: 'ip_address' }, { name: 'user_agent' }, { name: 'payload' }, { name: 'last_activity' }],
    about: ['Browser sessions, because `SESSION_DRIVER=database`. A row exists for visitors too, which is why `user_id` can be null.'],
    link: { label: 'sessions in the users migration', href: c('database/migrations/0001_01_01_000000_create_users_table.php', 'sessions-table') },
  },
];

const HEAD = 30;
const ROW = 21;
const height = (t: Table) => HEAD + t.cols.length * ROW + 8;
const rowY = (t: Table, name: string) => t.y + HEAD + t.cols.findIndex((c0) => c0.name === name) * ROW + ROW / 2;

export default function ErdDiagram() {
  const [sel, setSel] = useState<string>('items');
  const byId = new Map(TABLES.map((t) => [t.id, t]));
  const users = byId.get('users')!;
  const idY = rowY(users, 'id');
  const links = ['items', 'vendors', 'warehouses', 'vehicles'].map((id) => {
    const t = byId.get(id)!;
    const y1 = rowY(t, 'user_id');
    const mx = 390 + (['items', 'vendors', 'warehouses', 'vehicles'].indexOf(id) - 1.5) * 14;
    return { id, d: `M${t.x},${y1} H${mx} V${idY} H${users.x + users.w}`, y1, t };
  });
  const tok = byId.get('tokens')!;
  const ses = byId.get('sessions')!;
  const cur = byId.get(sel)!;

  return (
    <div className="widget-grid">
      <svg className="diagram" viewBox="0 0 1110 770" role="group" aria-label="Database tables and their relationships">
        {links.map((l) => {
          const live = sel === 'users' || sel === l.id;
          return (
            <g key={l.id} opacity={sel && !live ? 0.25 : 1}>
              <path className={`edge${live ? ' live' : ''}`} d={l.d} />
              <text className="edge-label" x={l.t.x - 6} y={l.y1 - 5} textAnchor="end">many</text>
              <text className="edge-label" x={users.x + users.w + 6} y={idY - 5}>1</text>
            </g>
          );
        })}
        <path className="edge dashed" d={`M${tok.x},${rowY(tok, 'tokenable_id')} H770 V${idY + 40} H${users.x + users.w}`} opacity={sel === 'tokens' || sel === 'users' ? 1 : 0.25} />
        <path className="edge dashed" d={`M${ses.x},${rowY(ses, 'user_id')} H760 V${idY + 60} H${users.x + users.w}`} opacity={sel === 'sessions' || sel === 'users' ? 1 : 0.25} />
        {TABLES.map((t) => {
          const h = height(t);
          const active = t.id === sel;
          return (
            <g
              key={t.id}
              className="node"
              tabIndex={0}
              role="button"
              aria-pressed={active}
              aria-label={`Table ${t.id}`}
              onClick={() => setSel(t.id)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setSel(t.id))}
              opacity={t.dim && !active ? 0.65 : 1}
            >
              <rect className="box" x={t.x} y={t.y} width={t.w} height={h} rx="3" style={active ? { fill: 'var(--tape-soft)', strokeWidth: 3 } : undefined} />
              <rect x={t.x} y={t.y} width={t.w} height={HEAD} fill={active ? 'var(--tape)' : 'var(--ink)'} />
              <text x={t.x + 12} y={t.y + 20} style={{ fill: active ? 'var(--on-tape)' : 'var(--paper)', fontWeight: 800, fontSize: 14 }}>{t.id === 'tokens' ? 'personal_access_tokens' : t.id}</text>
              {t.cols.map((col, i) => (
                <g key={col.name}>
                  <text className={`erd-col${col.pk ? ' pk' : ''}${col.fk ? ' fk' : ''}`} x={t.x + 12} y={t.y + HEAD + i * ROW + 15}>
                    {col.pk ? '🔑 ' : ''}{col.name}
                  </text>
                  {col.type && (
                    <text className="erd-col" x={t.x + t.w - 10} y={t.y + HEAD + i * ROW + 15} textAnchor="end" style={{ fill: 'var(--ink-soft)', fontSize: 10.5 }}>{col.type}</text>
                  )}
                </g>
              ))}
            </g>
          );
        })}
      </svg>
      <div className="detail" aria-live="polite">
        <h4>{cur.id === 'tokens' ? 'personal_access_tokens' : cur.id}</h4>
        {cur.about.map((a, i) => <p key={i}><Rich text={a} /></p>)}
        <p className="ui" style={{ fontSize: '0.88rem' }}>
          Every record table has a <code>user_id</code> pointing at <code>users.id</code>. That column is how the policies know who owns a row.
        </p>
        <div className="links"><Link href={cur.link.href}>{cur.link.label}</Link><Link href={c('app/Models/Concerns/BelongsToUser.php', 'relation')}>The belongsTo relation</Link></div>
      </div>
    </div>
  );
}
