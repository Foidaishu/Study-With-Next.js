'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PATH_NODES, SCENARIOS, type PathNode } from '@/data/scenarios';
import { Rich } from '@/lib/rich';
import { codeHref } from '@/lib/paths';

const byId = new Map(PATH_NODES.map((n) => [n.id, n]));

function edgePoint(n: PathNode, tx: number, ty: number) {
  const dx = tx - n.x;
  const dy = ty - n.y;
  const t = Math.min((n.w / 2 + 4) / Math.abs(dx || 1e-6), (n.h / 2 + 4) / Math.abs(dy || 1e-6));
  return { x: n.x + dx * t, y: n.y + dy * t };
}

interface Props {
  initialScenario?: string;
  autoplay?: boolean;
}

export default function RequestPath({ initialScenario, autoplay = false }: Props) {
  const startIdx = Math.max(0, SCENARIOS.findIndex((s) => s.id === initialScenario));
  const [si, setSi] = useState(startIdx);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const reduced = useRef(false);
  const scenario = SCENARIOS[si];
  const last = scenario.steps.length - 1;

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (autoplay && !reduced.current) setPlaying(true);
  }, [autoplay]);

  useEffect(() => {
    if (!playing) return;
    if (step >= last) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setStep((s) => s + 1), 2300);
    return () => window.clearTimeout(t);
  }, [playing, step, last]);

  const pick = useCallback((i: number) => {
    setSi(i);
    setStep(0);
    setPlaying(false);
  }, []);

  const cur = scenario.steps[step];
  const curNode = byId.get(cur.node)!;

  const edges = useMemo(() => {
    const out: { key: string; d: string; state: 'live' | 'trail' }[] = [];
    for (let i = 1; i <= step; i++) {
      const a = byId.get(scenario.steps[i - 1].node)!;
      const b = byId.get(scenario.steps[i].node)!;
      if (a.id === b.id) continue;
      const p1 = edgePoint(a, b.x, b.y);
      const p2 = edgePoint(b, a.x, a.y);
      out.push({ key: `${si}-${i}`, d: `M${p1.x},${p1.y} L${p2.x},${p2.y}`, state: i === step ? 'live' : 'trail' });
    }
    return out;
  }, [scenario, si, step]);

  const visited = new Set(scenario.steps.slice(0, step).map((s) => s.node));
  const onNode = (id: string) => {
    const idx = scenario.steps.findIndex((s) => s.node === id);
    if (idx >= 0) {
      setStep(idx);
      setPlaying(false);
    }
  };
  const usedNodes = new Set(scenario.steps.map((s) => s.node));

  return (
    <div>
      <div className="tabs" role="tablist" aria-label="Scenario">
        {SCENARIOS.map((s, i) => (
          <button key={s.id} role="tab" aria-selected={i === si} onClick={() => pick(i)}>
            {s.label}
          </button>
        ))}
      </div>
      <p className="hint" style={{ margin: '12px 0' }}>
        <code>{scenario.request}</code> · click a station or use the buttons to step through. Stations this request does not use stay faded.
      </p>
      <div className="widget-grid">
        <svg className="diagram" viewBox="0 0 1060 400" role="img" aria-label={`Request path for: ${scenario.label}`}>
          <defs>
            <marker id="arr-live" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="var(--ink)" />
            </marker>
            <marker id="arr-trail" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="var(--rack)" />
            </marker>
          </defs>
          <rect className="zone" x="170" y="20" width="880" height="360" rx="10" />
          <text className="zone-label" x="184" y="42">Laravel application</text>
          {PATH_NODES.map((n) => {
            const used = usedNodes.has(n.id);
            const cls = ['node', n.id === cur.node ? 'active' : visited.has(n.id) ? 'visited' : '', used ? '' : 'dim'].join(' ');
            return (
              <g
                key={n.id}
                className={cls}
                tabIndex={used ? 0 : -1}
                role="button"
                aria-label={`${n.label}: ${n.sub}`}
                onClick={() => onNode(n.id)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onNode(n.id))}
              >
                <rect className="box" x={n.x - n.w / 2} y={n.y - n.h / 2} width={n.w} height={n.h} rx="3" />
                <text className="t1" x={n.x} y={n.y - 2} textAnchor="middle">{n.label}</text>
                <text className="t2" x={n.x} y={n.y + 15} textAnchor="middle">{n.sub}</text>
              </g>
            );
          })}
          {edges.map((e) => (
            <path key={e.key} className={`edge ${e.state}`} d={e.d} markerEnd={`url(#arr-${e.state === 'live' ? 'live' : 'trail'})`} />
          ))}
          <rect className="pkg" width="22" height="22" rx="3" style={{ transform: `translate(${curNode.x - 11}px, ${curNode.y - (curNode.h / 2) - 26}px)` }} />
        </svg>

        <div>
          <div className="detail" aria-live="polite">
            <span className={`phase ${cur.phase}`}>
              {cur.phase === 'req' ? 'Request going in' : cur.phase === 'res' ? 'Response coming out' : 'Request refused'} · step {step + 1} of {scenario.steps.length}
            </span>
            <h4>{cur.title}</h4>
            <p><Rich text={cur.text} /></p>
            {cur.code && (
              <div className="links">
                <Link href={codeHref(cur.code.file, cur.code.chunk)}>
                  Read the code: {cur.code.label}
                </Link>
              </div>
            )}
          </div>
          <div className="stepper">
            <div className="dots" role="group" aria-label="Steps">
              {scenario.steps.map((_, i) => (
                <button
                  key={i}
                  className={i < step ? 'past' : ''}
                  aria-current={i === step ? 'step' : undefined}
                  aria-label={`Step ${i + 1}`}
                  onClick={() => { setStep(i); setPlaying(false); }}
                />
              ))}
            </div>
            <button className="btn sm ghost" disabled={step === 0} onClick={() => { setStep(step - 1); setPlaying(false); }}>Back</button>
            <button className="btn sm ghost" disabled={step === last} onClick={() => { setStep(step + 1); setPlaying(false); }}>Next</button>
            <button className="btn sm tape" onClick={() => { if (step >= last) setStep(0); setPlaying(!playing); }}>
              {playing ? 'Pause' : step >= last ? 'Replay' : 'Play'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
