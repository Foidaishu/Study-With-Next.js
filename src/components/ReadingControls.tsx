'use client';

import { useEffect, useRef, useState } from 'react';

type Theme = 'dark' | 'light' | 'system';
type Size = 's' | 'm' | 'l' | 'xl';
interface Prefs { theme: Theme; size: Size }
const KEY = 'inventory-lab:prefs';
const DEFAULT: Prefs = { theme: 'dark', size: 'm' };

function readPrefs(): Prefs {
  try {
    return { ...DEFAULT, ...(JSON.parse(window.localStorage.getItem(KEY) ?? '{}') as Partial<Prefs>) };
  } catch {
    return DEFAULT;
  }
}

export function applyPrefs(p: Prefs) {
  const root = document.documentElement;
  const resolved = p.theme === 'system' ? (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : p.theme;
  root.dataset.theme = resolved;
  root.dataset.size = p.size;
}

/** The "Aa" button: theme, text size and print. Stored in this browser only. */
export default function ReadingControls() {
  const [open, setOpen] = useState(false);
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => setPrefs(readPrefs()), []);

  useEffect(() => {
    if (prefs.theme !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const on = () => applyPrefs(prefs);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [prefs]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const set = (patch: Partial<Prefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    applyPrefs(next);
    try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked */ }
  };

  const THEMES: [Theme, string][] = [['dark', 'Dark'], ['light', 'Light'], ['system', 'Auto']];
  const SIZES: [Size, string][] = [['s', 'A−'], ['m', 'A'], ['l', 'A+'], ['xl', 'A++']];

  return (
    <div className="prefs" ref={box}>
      <button type="button" className="icon-btn" aria-expanded={open} aria-controls="prefs-panel" onClick={() => setOpen(!open)}>
        <span aria-hidden="true" style={{ fontWeight: 700 }}>Aa</span><span className="lbl">Reading</span>
      </button>
      {open && (
        <div className="prefs-panel" id="prefs-panel" role="group" aria-label="Reading settings">
          <h3>Theme</h3>
          <div className="seg">
            {THEMES.map(([v, l]) => <button key={v} type="button" aria-pressed={prefs.theme === v} onClick={() => set({ theme: v })}>{l}</button>)}
          </div>
          <h3>Text size</h3>
          <div className="seg">
            {SIZES.map(([v, l]) => <button key={v} type="button" aria-pressed={prefs.size === v} aria-label={`Text size ${l}`} onClick={() => set({ size: v })}>{l}</button>)}
          </div>
          <div className="prefs-row">
            <button type="button" className="btn sm" onClick={() => window.print()}>Print this page</button>
            <button type="button" className="btn sm ghost" onClick={() => set(DEFAULT)}>Reset</button>
          </div>
        </div>
      )}
    </div>
  );
}
