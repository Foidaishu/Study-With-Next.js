'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BREAKS, STATIONS, type Outcome, type BreakScenario } from '@/data/breaks';
import { codeHref } from '@/lib/paths';

type Item = BreakScenario & { code: string };

function CodeView({ code, scenario, broken }: { code: string; scenario: BreakScenario; broken: boolean }) {
  const rows: { text: string; cls: string }[] = [];
  for (const line of code.split('\n')) {
    const m = scenario.mutations.find((x) => line.includes(x.find));
    if (!m) rows.push({ text: line, cls: '' });
    else if (!broken) rows.push({ text: line, cls: 'target' });
    else if (m.replace === undefined) rows.push({ text: line, cls: 'gone' });
    else {
      rows.push({ text: line, cls: 'gone' });
      rows.push({ text: line.replace(m.find, m.replace), cls: 'new' });
    }
  }
  return (
    <div className="lab-code" role="region" aria-label="Code" tabIndex={0}>
      {rows.map((r, i) => (
        <div key={i} className={r.cls}><span className="no">{r.cls === 'new' ? '+' : i + 1}</span>{r.text || ' '}</div>
      ))}
    </div>
  );
}

function Pipeline({ title, outcome, step, broken }: { title: string; outcome: Outcome; step: number; broken?: boolean }) {
  const shown = Math.min(step, outcome.steps.length);
  return (
    <div className={`pipe${broken ? ' broken' : ''}`}>
      <h4>{title}</h4>
      <ol className="stations">
        {outcome.steps.map((s, i) => (
          <li key={i} className={`station ${s.mark}${i < shown ? ' seen' : ''}`}>
            <i aria-hidden="true">{s.mark === 'pass' ? '✓' : s.mark === 'stop' ? '✗' : s.mark === 'skip' ? '–' : '!'}</i>
            <div>
              <b>{STATIONS[s.st].label}</b>
              {i < shown && <small>{s.note}</small>}
            </div>
          </li>
        ))}
      </ol>
      {step >= outcome.steps.length && (
        <div className={`result ${outcome.tone}`} role="status"><strong>{outcome.status}.</strong> {outcome.text}</div>
      )}
    </div>
  );
}

export default function BreakLab({ items }: { items: Item[] }) {
  const [sid, setSid] = useState(items[0].id);
  const [rid, setRid] = useState(items[0].runs[0].id);
  const [broken, setBroken] = useState(false);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<number | null>(null);

  const sc = useMemo(() => items.find((i) => i.id === sid)!, [items, sid]);
  const run = sc.runs.find((r) => r.id === rid) ?? sc.runs[0];
  const max = Math.max(run.before.steps.length, run.after.steps.length);
  const done = step >= max;

  useEffect(() => {
    if (!playing) return;
    timer.current = window.setInterval(() => {
      setStep((s) => {
        if (s + 1 >= max) setPlaying(false);
        return Math.min(s + 1, max);
      });
    }, 900);
    return () => { if (timer.current) window.clearInterval(timer.current); };
  }, [playing, max]);

  const pickScenario = (id: string) => {
    const n = items.find((i) => i.id === id)!;
    setSid(id); setRid(n.runs[0].id); setBroken(false); setStep(0); setPlaying(false);
  };
  const pickRun = (id: string) => { setRid(id); setStep(0); setPlaying(false); };

  return (
    <div>
      <div className="lab-pick" role="tablist" aria-label="Scenario">
        {items.map((i) => (
          <button key={i.id} type="button" role="tab" aria-selected={sid === i.id} className={`chip-btn${sid === i.id ? ' on' : ''}`} onClick={() => pickScenario(i.id)}>{i.title}</button>
        ))}
      </div>

      <div className="lab-top">
        <div>
          <h2 style={{ fontSize: '1.4rem', marginBottom: 8 }}>{sc.title}</h2>
          <p>{sc.idea}</p>
          <CodeView code={sc.code} scenario={sc} broken={broken} />
          <div className="row">
            <button type="button" className={`btn sm${broken ? ' ghost' : ' tape'}`} onClick={() => { setBroken(!broken); setStep(0); setPlaying(false); }}>
              {broken ? 'Restore the code' : 'Break it: change the highlighted line'}
            </button>
            <Link className="ui" href={codeHref(sc.file, sc.chunk)}>Read this block in the explorer</Link>
          </div>
          <p className="muted ui" style={{ fontSize: '0.85rem', marginTop: 10 }}>The code is shown here as a picture of the change. The result on the right is written from reading the repository, not by running it.</p>
        </div>

        <div>
          <h3 style={{ marginBottom: 8 }}>1. Pick a request</h3>
          <div className="lab-pick">
            {sc.runs.map((r) => (
              <button key={r.id} type="button" className={`chip-btn${rid === run.id && r.id === run.id ? ' on' : ''}`} onClick={() => pickRun(r.id)}>{r.label}</button>
            ))}
          </div>
          <p className="ui" style={{ fontSize: '0.92rem' }}><b>Request:</b> {run.request}</p>
          <h3 style={{ margin: '14px 0 8px' }}>2. Walk it through</h3>
          <div className="row" style={{ marginTop: 0 }}>
            <button type="button" className="btn sm tape" disabled={done} onClick={() => setStep(step + 1)}>{step === 0 ? 'Send the request' : 'Next station'}</button>
            <button type="button" className="btn sm" disabled={done || playing} onClick={() => { if (step === 0) setStep(1); setPlaying(true); }}>Play all</button>
            <button type="button" className="btn sm ghost" disabled={step === 0} onClick={() => { setStep(0); setPlaying(false); }}>Reset</button>
          </div>
          <div className="cols2" style={{ marginTop: 14 }}>
            <Pipeline title="Original code" outcome={run.before} step={step} />
            <Pipeline title="After your change" outcome={run.after} step={step} broken />
          </div>
          {!broken && step > 0 && <p className="muted ui" style={{ fontSize: '0.85rem' }}>Tip: press “Break it” to see the code that produces the right-hand column.</p>}
        </div>
      </div>

      {done && <div className="callout" style={{ marginTop: 22 }}><p><strong>Takeaway.</strong> {sc.lesson}</p></div>}
    </div>
  );
}

export { BREAKS };
