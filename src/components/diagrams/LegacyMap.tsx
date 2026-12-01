'use client';

import Link from 'next/link';
import { useState } from 'react';
import CodeBlock from '@/components/CodeBlock';
import { Rich } from '@/lib/rich';
import { codeHref } from '@/lib/paths';

export interface LegacyPair {
  id: string;
  title: string;
  legacyLabel: string;
  laravelLabel: string;
  legacyCode: string;
  laravelCode: string;
  laravelLang: 'php' | 'blade' | 'text';
  legacyFile: string;
  legacyChunk: string;
  laravelFile?: string;
  laravelChunk?: string;
  why: string;
}

export default function LegacyMap({ pairs }: { pairs: LegacyPair[] }) {
  const [sel, setSel] = useState(pairs[0].id);
  const cur = pairs.find((p) => p.id === sel)!;
  return (
    <div>
      <p className="hint">
        The legacy folder is the original plain-PHP version of the items module. Each row pairs a piece of that version with
        the Laravel code that took over its job. Click a row to compare the two.
      </p>
      {pairs.map((p) => (
        <div className="legacy-row" key={p.id}>
          <button aria-pressed={sel === p.id} onClick={() => setSel(p.id)}>
            {p.title}
            <small>{p.legacyLabel}</small>
          </button>
          <span className="arrow" aria-hidden="true">→</span>
          <button className="new" aria-pressed={sel === p.id} onClick={() => setSel(p.id)}>
            {p.laravelLabel}
            <small>Laravel</small>
          </button>
        </div>
      ))}
      <div className="compare" style={{ marginTop: 18 }}>
        <div>
          <h4>Legacy</h4>
          <CodeBlock code={cur.legacyCode} lang="php" title={cur.legacyLabel} href={codeHref(cur.legacyFile, cur.legacyChunk)} hrefLabel="Explain this" />
        </div>
        <div>
          <h4>Laravel</h4>
          <CodeBlock
            code={cur.laravelCode}
            lang={cur.laravelLang}
            title={cur.laravelLabel}
            href={cur.laravelFile ? codeHref(cur.laravelFile, cur.laravelChunk) : undefined}
            hrefLabel="Explain this"
          />
        </div>
      </div>
      <p><Rich text={cur.why} /></p>
      {cur.laravelFile && <p className="ui" style={{ fontSize: '0.9rem' }}><Link href={codeHref(cur.laravelFile, cur.laravelChunk)}>Open the Laravel side in the code explorer</Link></p>}
    </div>
  );
}
