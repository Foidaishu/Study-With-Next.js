'use client';

import Link from 'next/link';
import { Fragment, useState } from 'react';
import { FILLS, type Fill } from '@/data/practice';
import { codeHref } from '@/lib/paths';

const norm = (s: string) => s.replace(/\s+/g, '').replace(/\(\)$/, '').toLowerCase();

function Exercise({ fill }: { fill: Fill }) {
  const [vals, setVals] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);
  const [shown, setShown] = useState<Record<number, boolean>>({});

  const ok = (id: number) => {
    const b = fill.blanks.find((x) => x.id === id)!;
    return b.accept.some((a) => norm(a) === norm(vals[id] ?? ''));
  };
  const score = fill.blanks.filter((b) => ok(b.id)).length;
  const parts = fill.code.split(/(\{\d+\})/);

  return (
    <section className="fill">
      <h3>{fill.title}</h3>
      <p>{fill.intro}</p>
      <pre className="fill-code"><code>
        {parts.map((p, k) => {
          const m = p.match(/^\{(\d+)\}$/);
          if (!m) return <Fragment key={k}>{p}</Fragment>;
          const id = Number(m[1]);
          const b = fill.blanks.find((x) => x.id === id)!;
          const state = shown[id] ? 'shown' : checked ? (ok(id) ? 'ok' : 'no') : '';
          return (
            <span key={k} className={`blank ${state}`}>
              <sup>{id}</sup>
              <input
                aria-label={`Blank ${id}`}
                value={shown[id] ? b.accept[0] : vals[id] ?? ''}
                readOnly={!!shown[id]}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                size={Math.max(4, b.accept[0].length + 1)}
                onChange={(e) => { setVals({ ...vals, [id]: e.target.value }); setChecked(false); }}
              />
            </span>
          );
        })}
      </code></pre>
      <ol className="hints">
        {fill.blanks.map((b) => (
          <li key={b.id}>
            <b>{b.id}.</b> {b.hint}{' '}
            {!shown[b.id] && <button type="button" className="linkish" onClick={() => setShown({ ...shown, [b.id]: true })}>show answer</button>}
            {checked && !shown[b.id] && !ok(b.id) && <span className="wrongnote"> not yet</span>}
          </li>
        ))}
      </ol>
      <div className="row">
        <button type="button" className="btn tape" onClick={() => setChecked(true)}>Check</button>
        <button type="button" className="btn ghost" onClick={() => { setVals({}); setShown({}); setChecked(false); }}>Reset</button>
        {checked && <strong className="ui">{score} of {fill.blanks.length} correct</strong>}
        <Link href={codeHref(fill.file)} className="ui">Compare with the real file</Link>
      </div>
    </section>
  );
}

export default function CodeFill() {
  const [k, setK] = useState(0);
  return (
    <div className="practice-pane">
      <p className="hint">This is the exam format: numbered blanks in real code from this project. Type the missing word. Case and a trailing () do not matter here, but in the exam they do.</p>
      <div className="chips-row" role="tablist" aria-label="Exercise">
        {FILLS.map((f, n) => (
          <button key={f.id} type="button" role="tab" aria-selected={k === n} className={`chip-btn${k === n ? ' on' : ''}`} onClick={() => setK(n)}>{f.title}</button>
        ))}
      </div>
      <Exercise key={FILLS[k].id} fill={FILLS[k]} />
    </div>
  );
}
