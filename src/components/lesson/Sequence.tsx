'use client';

import { useState } from 'react';
import { Rich } from '@/lib/rich';

export interface SeqMsg { from: number; to: number; text: string; note: string }

/** Minimal sequence diagram: lifelines on top, one arrow per message. */
export default function Sequence({ actors, messages, label }: { actors: string[]; messages: SeqMsg[]; label: string }) {
  const [sel, setSel] = useState(0);
  const W = 720;
  const gap = W / actors.length;
  const x = (i: number) => gap * i + gap / 2;
  const top = 64;
  const rowH = 56;
  const H = top + messages.length * rowH + 20;
  return (
    <div className="widget-grid">
      <svg className="diagram seq" viewBox={`0 0 ${W} ${H}`} role="group" aria-label={label}>
        <defs>
          <marker id="seq-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="var(--ink)" />
          </marker>
        </defs>
        {actors.map((a, i) => (
          <g key={a}>
            <rect x={x(i) - 70} y={8} width={140} height={34} fill="var(--ink)" rx="3" />
            <text x={x(i)} y={30} textAnchor="middle" style={{ fill: 'var(--paper)', fontWeight: 800, fontSize: 14 }}>{a}</text>
            <line className="lifeline" x1={x(i)} x2={x(i)} y1={44} y2={H - 6} />
          </g>
        ))}
        {messages.map((m, i) => {
          const y = top + i * rowH + 28;
          const x1 = x(m.from);
          const x2 = x(m.to);
          const dir = x2 >= x1 ? 1 : -1;
          return (
            <g
              key={i}
              className={`msg${sel === i ? ' sel' : ''}`}
              tabIndex={0}
              role="button"
              aria-pressed={sel === i}
              onClick={() => setSel(i)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setSel(i))}
            >
              <rect x={Math.min(x1, x2) - 6} y={y - 24} width={Math.abs(x2 - x1) + 12} height={40} fill="transparent" />
              <line className="arrow-line" x1={x1 + dir * 4} x2={x2 - dir * 4} y1={y} y2={y} stroke="var(--ink)" strokeWidth="2" markerEnd="url(#seq-arrow)" />
              <text x={(x1 + x2) / 2} y={y - 7} textAnchor="middle" style={{ fontSize: 12.5 }}>{i + 1}. {m.text}</text>
            </g>
          );
        })}
      </svg>
      <div className="detail" aria-live="polite">
        <h4>Step {sel + 1}</h4>
        <p><Rich text={messages[sel].note} /></p>
      </div>
    </div>
  );
}
