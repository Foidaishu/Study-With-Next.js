'use client';

import { useEffect, useState } from 'react';

const key = (id: string) => `inventory-lab:done:${id}`;

function read(id: string): boolean {
  try {
    return window.localStorage.getItem(key(id)) === '1';
  } catch {
    return false;
  }
}

/** Small "done" label shown on the home page. */
export function DoneMark({ id }: { id: string }) {
  const [done, setDone] = useState(false);
  useEffect(() => setDone(read(id)), [id]);
  return done ? <span className="done">Done</span> : null;
}

/** Button at the end of a lesson. State lives in this browser only. */
export function MarkDone({ id }: { id: string }) {
  const [done, setDone] = useState(false);
  useEffect(() => setDone(read(id)), [id]);
  const toggle = () => {
    const next = !done;
    setDone(next);
    try {
      window.localStorage.setItem(key(id), next ? '1' : '0');
    } catch {
      /* storage can be blocked; the button still toggles for this visit */
    }
  };
  return (
    <button type="button" className={done ? 'btn ghost' : 'btn tape'} onClick={toggle} aria-pressed={done}>
      {done ? 'Marked as done (click to undo)' : 'Mark this lesson as done'}
    </button>
  );
}
