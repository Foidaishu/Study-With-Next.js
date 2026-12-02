'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { ResolvedChunk } from '@/data/types';
import type { Token } from '@/lib/highlight';
import { CONCEPT_COLOR } from '@/data/files';
import { TRAIL_BY_ID } from '@/data/trails';
import { codeHref } from '@/lib/paths';
import { Rich } from '@/lib/rich';

type Rating = 'got' | 'partly' | 'missed';
interface Saved { rating: Rating; title: string; file: string; chunk: string }
const PKEY = 'inventory-lab:predict';
function readSaved(): Record<string, Saved> {
  try { return JSON.parse(window.localStorage.getItem(PKEY) ?? '{}'); } catch { return {}; }
}
function writeSaved(v: Record<string, Saved>) {
  try { window.localStorage.setItem(PKEY, JSON.stringify(v)); } catch { /* storage blocked */ }
}

interface FileInfo {
  path: string;
  title: string;
  summary: string;
  group: string;
  sameAs?: string;
  sameAsTitle?: string;
}

interface Props {
  file: FileInfo;
  lines: Token[][];
  chunks: ResolvedChunk[];
  slice?: [number, number][];
}

const colorOf = (concept: string) => CONCEPT_COLOR[concept] ?? 'var(--c-support)';

function LineText({ toks }: { toks: Token[] }) {
  if (toks.length === 0) return <>{' '}</>;
  return (
    <>
      {toks.map(([t, c], i) => (c ? <span key={i} className={`tok-${c}`}>{t}</span> : <Fragment key={i}>{t}</Fragment>))}
    </>
  );
}

/** Splits /code/<path>#<chunk> into its parts. */
function parseCodeHref(href: string): { path: string; chunk?: string } | null {
  const m = /^\/code\/(.+?)(?:#(.+))?$/.exec(href);
  if (!m) return null;
  return { path: m[1].split('/').map(decodeURIComponent).join('/'), chunk: m[2] };
}

export default function Viewer({ file, lines, chunks, slice }: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);
  const [trail, setTrail] = useState<{ id: string; step: number } | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [predict, setPredict] = useState(false);
  const [guesses, setGuesses] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [saved, setSaved] = useState<Record<string, Saved>>({});

  useEffect(() => {
    setSaved(readSaved());
    try { setPredict(window.localStorage.getItem('inventory-lab:predict-on') === '1'); } catch { /* ignore */ }
  }, []);
  const togglePredict = (on: boolean) => {
    setPredict(on);
    try { window.localStorage.setItem('inventory-lab:predict-on', on ? '1' : '0'); } catch { /* ignore */ }
  };
  const rate = (c: ResolvedChunk, rating: Rating) => {
    const next = { ...saved, [`${file.path}#${c.id}`]: { rating, title: c.title, file: file.path, chunk: c.id } };
    setSaved(next);
    writeSaved(next);
  };
  const ratingOf = (id: string) => saved[`${file.path}#${id}`]?.rating;

  const chunkById = useMemo(() => new Map(chunks.map((c) => [c.id, c])), [chunks]);
  const current = selected ? chunkById.get(selected) ?? null : null;
  const idx = current ? chunks.indexOf(current) : -1;

  const scrollTo = useCallback((id: string) => {
    const el = document.getElementById(`chunk-${id}`);
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  }, []);

  const select = useCallback(
    (id: string | null, opts?: { scroll?: boolean }) => {
      setSelected(id);
      const url = `${window.location.pathname}${window.location.search}${id ? `#${id}` : ''}`;
      window.history.replaceState(null, '', url);
      if (id && opts?.scroll) window.setTimeout(() => scrollTo(id), 30);
    },
    [scrollTo],
  );

  // Read the chunk from the URL hash and the trail from the query string once per file.
  useEffect(() => {
    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (hash && chunkById.has(hash)) {
      setSelected(hash);
      window.setTimeout(() => scrollTo(hash), 60);
    }
    const sp = new URLSearchParams(window.location.search);
    const id = sp.get('trail');
    const step = Number(sp.get('step') ?? 0);
    if (id && TRAIL_BY_ID.has(id) && Number.isFinite(step)) setTrail({ id, step });
  }, [chunkById, scrollTo]);

  // On small screens the panel is a bottom sheet; Escape closes it.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && selected && select(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected, select]);

  const goto = (href: string, trailState?: { id: string; step: number }) => {
    const target = parseCodeHref(href);
    if (target && target.path === file.path && target.chunk && chunkById.has(target.chunk)) {
      if (trailState) {
        setTrail(trailState);
        const sp = new URLSearchParams({ trail: trailState.id, step: String(trailState.step) });
        window.history.replaceState(null, '', `${window.location.pathname}?${sp}#${target.chunk}`);
        setSelected(target.chunk);
        window.setTimeout(() => scrollTo(target.chunk!), 30);
      } else select(target.chunk, { scroll: true });
    } else {
      router.push(trailState ? `${href.split('#')[0]}?trail=${trailState.id}&step=${trailState.step}#${href.split('#')[1] ?? ''}` : href);
    }
  };

  // ───── rows ─────
  const total = lines.length;
  const ranges: [number, number][] = slice ?? [[1, total]];
  const chunkAt = new Map<number, ResolvedChunk>();
  for (const c of chunks) chunkAt.set(c.from, c);

  const rows: ReactNode[] = [];
  ranges.forEach(([a, b], ri) => {
    if (ri > 0) {
      const prevEnd = ranges[ri - 1][1];
      rows.push(
        <div className="fold" key={`fold-${ri}`}>
          … lines {prevEnd + 1} to {a - 1} hidden (HTML and CSS, not part of this lesson)
        </div>,
      );
    } else if (a > 1) {
      rows.push(<div className="fold" key="fold-top">… lines 1 to {a - 1} hidden</div>);
    }
    for (let n = a; n <= b; n++) {
      const c = chunkAt.get(n);
      if (c) {
        const color = colorOf(c.concept);
        rows.push(
          <div
            key={`c-${c.id}`}
            id={`chunk-${c.id}`}
            className="chunk"
            role="button"
            tabIndex={0}
            aria-pressed={selected === c.id}
            data-rating={ratingOf(c.id)}
            aria-label={`${c.title} (${c.concept}), lines ${c.from} to ${c.to}`}
            style={{ ['--cc' as string]: color }}
            onClick={() => select(selected === c.id ? null : c.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                select(selected === c.id ? null : c.id);
              }
            }}
          >
            <div className="chunk-head"><i />{c.title}</div>
            {Array.from({ length: c.to - c.from + 1 }, (_, k) => c.from + k).map((ln) => (
              <div className="cl" key={ln}>
                <span className="no">{ln}</span>
                <span className="tx"><LineText toks={lines[ln - 1]} /></span>
              </div>
            ))}
          </div>,
        );
        n = c.to;
      } else {
        rows.push(
          <div className="cl" key={`l-${n}`}>
            <span className="no">{n}</span>
            <span className="tx"><LineText toks={lines[n - 1]} /></span>
          </div>,
        );
      }
    }
  });
  const lastRange = ranges[ranges.length - 1];
  if (lastRange[1] < total) rows.push(<div className="fold" key="fold-end">… lines {lastRange[1] + 1} to {total} hidden</div>);

  // ───── trail bar ─────
  const trailDef = trail ? TRAIL_BY_ID.get(trail.id) : undefined;
  const trailStep = trailDef ? trailDef.steps[trail!.step] : undefined;
  const trailHref = (i: number) => {
    const s = trailDef!.steps[i];
    return codeHref(s.file, s.chunk);
  };

  return (
    <div>
      <div className="file-head">
        <div className="path">{file.path}</div>
        <h1>{file.title}</h1>
      </div>

      {trailDef && trailStep && (
        <div className="trailbar" role="region" aria-label="Trail">
          <strong>{trailDef.title}: stop {trail!.step + 1} of {trailDef.steps.length}</strong>
          <button className="btn sm ghost" disabled={trail!.step === 0} onClick={() => goto(trailHref(trail!.step - 1), { id: trail!.id, step: trail!.step - 1 })}>Previous stop</button>
          <button className="btn sm tape" disabled={trail!.step === trailDef.steps.length - 1} onClick={() => goto(trailHref(trail!.step + 1), { id: trail!.id, step: trail!.step + 1 })}>Next stop</button>
          <Link className="btn sm ghost" href={`/code/${file.path.split('/').map(encodeURIComponent).join('/')}`} onClick={() => setTrail(null)}>Leave trail</Link>
          <span style={{ flexBasis: '100%' }}><Rich text={trailStep.note} /></span>
        </div>
      )}

      {file.sameAs && (
        <div className="repeat-note">
          This file repeats the pattern of{' '}
          <Link href={codeHref(file.sameAs)}>{file.sameAsTitle ?? file.sameAs}</Link>, where each part is explained in full.
          Only the names change.
        </div>
      )}

      <div className="viewer-grid">
        <div>
          {chunks.length > 0 && (
            <div className="predict-bar">
              <span>Click a coloured block to open it.</span>
              <span className="seg" role="group" aria-label="Predict first">
                <button type="button" aria-pressed={!predict} onClick={() => togglePredict(false)}>Read</button>
                <button type="button" aria-pressed={predict} onClick={() => togglePredict(true)}>Predict first</button>
              </span>
            </div>
          )}
          <div className="codepane">
            <div className="codepane-scroll">
              <div className="code-lines">{rows}</div>
            </div>
          </div>
        </div>

        <aside className={`panel${current ? '' : ' idle'}`} ref={panelRef} aria-label="Explanation" aria-live="polite">
          {current ? (
            <>
              <div className="panel-head">
                <div style={{ flex: 1 }}>
                  <span className="concept-pill" style={{ ['--cc' as string]: colorOf(current.concept) }}>{current.concept}</span>
                  <h2>{current.title}</h2>
                </div>
                <button className="close-x" onClick={() => select(null)} aria-label="Close explanation">Close</button>
              </div>
              {predict && !revealed.has(current.id) ? (
                <div className="panel-body">
                  <div className="predict-card">
                    <h3>Predict first</h3>
                    <p>Read the highlighted code. In your own words, what does this block do, and why might the team have written it this way? A rough guess is fine. Guessing first is what makes the explanation stick.</p>
                    <textarea
                      aria-label="Your guess"
                      value={guesses[current.id] ?? ''}
                      onChange={(e) => setGuesses({ ...guesses, [current.id]: e.target.value })}
                      placeholder="I think this…"
                    />
                    <div className="row">
                      <button type="button" className="btn sm tape" onClick={() => setRevealed(new Set(revealed).add(current.id))}>Reveal the explanation</button>
                    </div>
                  </div>
                </div>
              ) : (
              <div className="panel-body">
                {predict && (
                  <>
                    {guesses[current.id]?.trim() && <blockquote className="guess-quote"><small>Your guess</small>{guesses[current.id]}</blockquote>}
                    <div className="rate-row" role="group" aria-label="How close was your guess">
                      <span>How close was it?</span>
                      {([['got', 'Right'], ['partly', 'Partly'], ['missed', 'Missed it']] as [Rating, string][]).map(([r, l]) => (
                        <button key={r} type="button" className={`btn sm${ratingOf(current.id) === r ? ' tape' : ' ghost'}`} aria-pressed={ratingOf(current.id) === r} onClick={() => rate(current, r)}>{l}</button>
                      ))}
                    </div>
                  </>
                )}
                <div className="sec idea"><h3>The idea</h3><p><Rich text={current.idea} /></p></div>
                <div className="sec"><h3>How it works here</h3><p><Rich text={current.how} /></p></div>
                {current.why && <div className="sec"><h3>Why it is written this way</h3><p><Rich text={current.why} /></p></div>}
                {current.watch && <div className="sec watch"><h3>Watch out</h3><p><Rich text={current.watch} /></p></div>}
                {current.terms && current.terms.length > 0 && (
                  <div className="sec">
                    <h3>Words in this block</h3>
                    <dl>
                      {current.terms.map((t) => (
                        <Fragment key={t.t}>
                          <dt>{t.t}</dt>
                          <dd><Rich text={t.d} /></dd>
                        </Fragment>
                      ))}
                    </dl>
                  </div>
                )}
                {current.links && current.links.length > 0 && (
                  <div className="sec">
                    <h3>Connected</h3>
                    <div className="linklist">
                      {current.links.map((l) =>
                        l.href.startsWith('/code/') ? (
                          <a key={l.href + l.label} href={l.href} onClick={(e) => { e.preventDefault(); goto(l.href); }}>{l.label}</a>
                        ) : (
                          <Link key={l.href + l.label} href={l.href}>{l.label}</Link>
                        ),
                      )}
                    </div>
                  </div>
                )}
              </div>
              )}
              {chunks.length > 1 && (
                <div className="nav2">
                  <button className="btn sm ghost" disabled={idx <= 0} onClick={() => select(chunks[idx - 1].id, { scroll: true })}>Previous block</button>
                  <button className="btn sm ghost" disabled={idx >= chunks.length - 1} onClick={() => select(chunks[idx + 1].id, { scroll: true })}>Next block</button>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="panel-head"><h2>About this file</h2></div>
              <div className="panel-body">
                <div className="sec"><p><Rich text={file.summary} /></p></div>
                {chunks.length > 0 && (
                  <div className="sec">
                    <h3>Blocks in this file</h3>
                    <ul className="blocks">
                      {chunks.map((c) => (
                        <li key={c.id}>
                          <button style={{ ['--cc' as string]: colorOf(c.concept) }} onClick={() => select(c.id, { scroll: true })}>
                            {c.title}{ratingOf(c.id) ? ` ${ratingOf(c.id) === 'got' ? '✓' : ratingOf(c.id) === 'partly' ? '~' : '✗'}` : ''}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
