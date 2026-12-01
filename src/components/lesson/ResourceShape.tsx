'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Rich } from '@/lib/rich';
import { codeHref as c } from '@/lib/paths';

type Kind = 'kept' | 'hidden' | 'added' | 'reformatted';

interface Field {
  key: string;
  model?: string;
  api?: string;
  kind: Kind;
  text: string;
}

const FIELDS: Field[] = [
  { key: 'id', model: '41', api: '41', kind: 'kept', text: 'Copied as is. Clients need an id to refer to a row later.' },
  { key: 'user_id', model: '7', kind: 'hidden', text: 'Left out on purpose. It is an internal foreign key, and the client gets the owner’s name instead (see `created_by`).' },
  { key: 'item_name', model: '"Hex bolt M8"', api: '"Hex bolt M8"', kind: 'kept', text: 'Copied as is.' },
  { key: 'tech_spec', model: 'null', api: 'null', kind: 'kept', text: 'Optional columns stay in the output with the value `null`, so the shape of the JSON never changes.' },
  { key: 'unit_size', model: '"100 pcs"', api: '"100 pcs"', kind: 'kept', text: 'Copied as is.' },
  { key: 'category', model: '"Mechanical Parts"', api: '"Mechanical Parts"', kind: 'kept', text: 'Copied as is.' },
  { key: 'created_by', api: '"Rina"', kind: 'added', text: 'Not a column. `$this->user?->name` follows the `user` relation to the owner’s row. The controller loads it with `Item::with(\'user\')` so a page of 15 items costs two queries rather than sixteen. The `?->` makes the value `null` instead of an error when a row has no owner.' },
  { key: 'created_at', model: '"2026-11-24 11:03:02"', api: '"2026-11-24T11:03:02+00:00"', kind: 'reformatted', text: '`toIso8601String()` writes the timestamp in the ISO 8601 format that JavaScript and most clients parse directly.' },
  { key: 'updated_at', model: '"2026-11-24 11:03:02"', kind: 'hidden', text: 'Not exposed. Nothing in the API needs it yet, and adding a field later is easy, while removing one breaks clients.' },
];

const SYMBOL: Record<Kind, string> = { kept: 'kept', hidden: 'hidden', added: 'added', reformatted: 'reformatted' };

export default function ResourceShape() {
  const [sel, setSel] = useState('created_by');
  const cur = FIELDS.find((f) => f.key === sel)!;
  const modelFields = FIELDS.filter((f) => f.model !== undefined);
  const apiFields = FIELDS.filter((f) => f.api !== undefined);
  const line = (f: Field, side: 'model' | 'api', last: boolean) => {
    const val = side === 'model' ? f.model : f.api;
    const hl = sel === f.key ? 'bad' : '';
    const cls = side === 'model' && f.kind === 'hidden' ? 'gone' : side === 'api' && f.kind === 'added' ? 'new' : hl;
    return (
      <button key={f.key} type="button" className={`seg-btn ${cls}`} aria-pressed={sel === f.key} onClick={() => setSel(f.key)} style={{ display: 'block', textAlign: 'left', width: '100%' }}>
        {'  '}<span className="jk">"{f.key}"</span>: <span className="jn">{val}</span>{last ? '' : ','}
      </button>
    );
  };
  return (
    <div className="widget">
      <span className="widget-title">Model row vs. API output</span>
      <p className="hint">Click a field on either side. Red strike-through marks what never leaves the server, green marks what the Resource adds.</p>
      <div className="compare">
        <div>
          <h4>Row in the database (<code>Item</code>)</h4>
          <pre className="json" aria-label="Model attributes">{'{\n'}{modelFields.map((f, i) => line(f, 'model', i === modelFields.length - 1))}{'}'}</pre>
        </div>
        <div>
          <h4>What <code>ItemResource</code> sends</h4>
          <pre className="json" aria-label="API output">{'{\n'}{apiFields.map((f, i) => line(f, 'api', i === apiFields.length - 1))}{'}'}</pre>
        </div>
      </div>
      <div className="detail" aria-live="polite" style={{ marginTop: 14 }}>
        <h4><code>{cur.key}</code>: {SYMBOL[cur.kind]}</h4>
        <p><Rich text={cur.text} /></p>
        <div className="links">
          <Link href={c('app/Http/Resources/ItemResource.php', 'to-array')}>ItemResource</Link>
        </div>
      </div>
    </div>
  );
}
