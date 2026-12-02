'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';

interface Entry { href: string; title: string; kind: string; where: string; text: string; terms: string }

function score(e: Entry, words: string[]): number {
  const title = e.title.toLowerCase();
  const terms = e.terms;
  const text = e.text;
  let total = 0;
  for (const w of words) {
    let s = 0;
    if (title.includes(w)) s += 6;
    if (e.kind.toLowerCase().includes(w) || e.where.toLowerCase().includes(w)) s += 3;
    if (terms.includes(w)) s += 4;
    if (text.includes(w)) s += 1;
    if (s === 0) return 0;
    total += s;
  }
  return total;
}

function snippet(text: string, words: string[]): string {
  const low = text.toLowerCase();
  const at = words.map((w) => low.indexOf(w)).filter((n) => n >= 0).sort((a, b) => a - b)[0] ?? 0;
  const from = Math.max(0, at - 40);
  return (from > 0 ? '… ' : '') + text.slice(from, from + 150) + (from + 150 < text.length ? ' …' : '');
}

function Hit({ text, words }: { text: string; words: string[] }) {
  if (words.length === 0) return <>{text}</>;
  const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'ig');
  return <>{text.split(re).map((p, i) => (i % 2 ? <mark className="hit" key={i}>{p}</mark> : p))}</>;
}

/** Ctrl/Cmd+K search over every explanation in the code explorer, plus the lesson pages. */
export default function SearchPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const [index, setIndex] = useState<Entry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const typing = tag === 'INPUT' || tag === 'TEXTAREA';
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        setOpen(true);
      } else if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    setQ('');
    setSel(0);
    window.setTimeout(() => input.current?.focus(), 20);
    if (index || failed) return;
    fetch('/search-index.json')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j: Entry[]) => setIndex(j.map((e) => ({ ...e, text: e.text, terms: e.terms.toLowerCase() }))))
      .catch(() => setFailed(true));
  }, [open, index, failed]);

  const words = useMemo(() => q.toLowerCase().split(/\s+/).filter((w) => w.length > 1), [q]);
  const results = useMemo(() => {
    if (!index || words.length === 0) return [];
    const lowered = index.map((e) => ({ e, s: score({ ...e, text: e.text.toLowerCase() }, words) }));
    return lowered.filter((r) => r.s > 0).sort((a, b) => b.s - a.s).slice(0, 12).map((r) => r.e);
  }, [index, words]);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <>
      <button type="button" className="icon-btn" onClick={() => setOpen(true)} aria-label="Search explanations">
        <span aria-hidden="true">⌕</span><span className="lbl">Search</span> <span className="kbd" aria-hidden="true">/</span>
      </button>
      {open && (
        <div className="search-back" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="search-box" role="dialog" aria-modal="true" aria-label="Search">
            <input
              ref={input}
              className="search-input"
              placeholder="Search every explanation: fillable, 403, policy, eager loading…"
              value={q}
              onChange={(e) => { setQ(e.target.value); setSel(0); }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, results.length - 1)); }
                else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
                else if (e.key === 'Enter' && results[sel]) go(results[sel].href);
              }}
              aria-label="Search query"
            />
            <ul className="search-list" role="listbox">
              {failed && <li className="search-item"><a href="/code" onClick={(e) => { e.preventDefault(); go('/code'); }}><b>Search is unavailable offline.</b><small>Open the code explorer instead.</small></a></li>}
              {!index && !failed && <li className="search-item"><small style={{ padding: 12, display: 'block' }}>Loading…</small></li>}
              {index && words.length === 0 && <li className="search-item"><small style={{ padding: 12, display: 'block' }}>Type two or more letters. Matches look at titles, ideas, explanations and the word lists of {index.length} blocks and pages.</small></li>}
              {index && words.length > 0 && results.length === 0 && <li className="search-item"><small style={{ padding: 12, display: 'block' }}>Nothing matches “{q}”. Try a shorter word.</small></li>}
              {results.map((r, i) => (
                <li key={r.href + r.title} className="search-item" role="option" aria-selected={i === sel} onMouseEnter={() => setSel(i)}>
                  <Link href={r.href} onClick={() => setOpen(false)}>
                    <b><Hit text={r.title} words={words} /></b><span className="search-meta">{r.kind} · {r.where}</span>
                    <small><Hit text={snippet(r.text, words)} words={words} /></small>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="search-foot"><span>↑ ↓ to move</span><span>Enter to open</span><span>Esc to close</span></div>
          </div>
        </div>
      )}
    </>
  );
}
