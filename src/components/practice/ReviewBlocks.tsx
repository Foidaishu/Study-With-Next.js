'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { codeHref } from '@/lib/paths';

interface Saved { rating: 'got' | 'partly' | 'missed'; title: string; file: string; chunk: string }

/** Lists the explorer blocks you rated "Missed it" or "Partly" in predict-first mode. */
export default function ReviewBlocks() {
  const [items, setItems] = useState<Saved[] | null>(null);
  useEffect(() => {
    try {
      setItems(Object.values(JSON.parse(window.localStorage.getItem('inventory-lab:predict') ?? '{}') as Record<string, Saved>));
    } catch {
      setItems([]);
    }
  }, []);
  if (!items) return null;
  const weak = items.filter((i) => i.rating !== 'got');
  const got = items.filter((i) => i.rating === 'got').length;
  return (
    <div className="practice-pane">
      <p className="hint">
        In the code explorer, switch on <b>Predict first</b>, write a guess before each explanation, then rate it. Blocks you
        missed collect here, so you can revisit exactly those.
      </p>
      {items.length === 0 ? (
        <div className="qcard"><p>Nothing rated yet. <Link href="/code">Open the code explorer</Link>, turn on Predict first, and try a block.</p></div>
      ) : (
        <>
          <p><strong>{got}</strong> right, <strong>{weak.length}</strong> to review.</p>
          <ul className="review-list">
            {weak.map((w) => (
              <li key={w.file + w.chunk}>
                <span>{w.rating === 'missed' ? '✗' : '~'}</span>
                <Link href={codeHref(w.file, w.chunk)}>{w.title}</Link>
                <code>{w.file.split('/').pop()}</code>
              </li>
            ))}
            {weak.length === 0 && <li>Nothing to review. Every rated block was a right guess.</li>}
          </ul>
        </>
      )}
    </div>
  );
}
