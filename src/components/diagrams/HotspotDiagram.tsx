'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { edgePoint } from '@/lib/geom';
import { Rich } from '@/lib/rich';

export interface HNode {
  id: string;
  label: string;
  sub?: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
  detail: { title: string; text: string[]; links?: { label: string; href: string }[] };
}
export interface HEdge { from: string; to: string; label?: string; dashed?: boolean }
export interface HZone { x: number; y: number; w: number; h: number; label: string }

interface Props {
  nodes: HNode[];
  edges: HEdge[];
  width: number;
  height: number;
  zones?: HZone[];
  initial?: string;
  ariaLabel: string;
  hint?: string;
}

let uid = 0;

export default function HotspotDiagram({ nodes, edges, width, height, zones = [], initial, ariaLabel, hint }: Props) {
  const [sel, setSel] = useState<string | null>(initial ?? null);
  const [mid] = useState(() => `hs${++uid}`);
  const box = useMemo(() => new Map(nodes.map((n) => [n.id, { ...n, w: n.w ?? 150, h: n.h ?? 56 }])), [nodes]);

  const linked = useMemo(() => {
    const s = new Set<string>();
    if (sel) {
      s.add(sel);
      for (const e of edges) {
        if (e.from === sel) s.add(e.to);
        if (e.to === sel) s.add(e.from);
      }
    }
    return s;
  }, [sel, edges]);

  const cur = sel ? box.get(sel) : undefined;
  const neighbours = cur ? [...linked].filter((id) => id !== cur.id).map((id) => box.get(id)!) : [];

  return (
    <div>
      {hint && <p className="hint">{hint}</p>}
      <div className="widget-grid">
        <svg className="diagram" viewBox={`0 0 ${width} ${height}`} role="group" aria-label={ariaLabel}>
          <defs>
            <marker id={`${mid}-a`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="var(--line-strong)" />
            </marker>
            <marker id={`${mid}-b`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="var(--ink)" />
            </marker>
          </defs>
          {zones.map((z) => (
            <g key={z.label}>
              <rect className="zone" x={z.x} y={z.y} width={z.w} height={z.h} rx="10" />
              <text className="zone-label" x={z.x + 12} y={z.y + 20}>{z.label}</text>
            </g>
          ))}
          {edges.map((e, i) => {
            const a = box.get(e.from)!;
            const b = box.get(e.to)!;
            const p1 = edgePoint(a, b.x, b.y);
            const p2 = edgePoint(b, a.x, a.y);
            const live = sel && (e.from === sel || e.to === sel);
            const dim = sel && !live;
            return (
              <g key={i}>
                <path
                  className={`edge${live ? ' live' : ''}${e.dashed ? ' dashed' : ''}${dim ? ' dim' : ''}`}
                  d={`M${p1.x},${p1.y} L${p2.x},${p2.y}`}
                  markerEnd={`url(#${mid}-${live ? 'b' : 'a'})`}
                />
                {e.label && (
                  <text className="edge-label" x={(p1.x + p2.x) / 2} y={(p1.y + p2.y) / 2 - 5} textAnchor="middle" opacity={dim ? 0.3 : 1}>
                    {e.label}
                  </text>
                )}
              </g>
            );
          })}
          {nodes.map((n0) => {
            const n = box.get(n0.id)!;
            const cls = ['node', sel === n.id ? 'active' : '', sel && !linked.has(n.id) ? 'dim' : ''].join(' ');
            return (
              <g
                key={n.id}
                className={cls}
                tabIndex={0}
                role="button"
                aria-pressed={sel === n.id}
                aria-label={`${n.label}${n.sub ? `, ${n.sub}` : ''}`}
                onClick={() => setSel(sel === n.id ? null : n.id)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setSel(sel === n.id ? null : n.id))}
              >
                <rect className="box" x={n.x - n.w / 2} y={n.y - n.h / 2} width={n.w} height={n.h} rx="3" />
                <text className="t1" x={n.x} y={n.sub ? n.y - 3 : n.y + 5} textAnchor="middle">{n.label}</text>
                {n.sub && <text className="t2" x={n.x} y={n.y + 14} textAnchor="middle">{n.sub}</text>}
              </g>
            );
          })}
        </svg>
        <div className="detail" aria-live="polite">
          {cur ? (
            <>
              <h4>{cur.detail.title}</h4>
              {cur.detail.text.map((t, i) => <p key={i}><Rich text={t} /></p>)}
              {neighbours.length > 0 && (
                <p className="ui" style={{ fontSize: '0.88rem' }}>
                  Connected to:{' '}
                  {neighbours.map((nb, i) => (
                    <span key={nb.id}>
                      <button className="seg-btn" onClick={() => setSel(nb.id)}>{nb.label}</button>{i < neighbours.length - 1 ? ', ' : ''}
                    </span>
                  ))}
                </p>
              )}
              {cur.detail.links && (
                <div className="links">
                  {cur.detail.links.map((l) => <Link key={l.href + l.label} href={l.href}>{l.label}</Link>)}
                </div>
              )}
            </>
          ) : (
            <p className="muted">Click any box to see what it is and what it connects to.</p>
          )}
        </div>
      </div>
    </div>
  );
}
