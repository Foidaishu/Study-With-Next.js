'use client';

import { useEffect, useMemo, useState } from 'react';
import { QUESTIONS, TOPICS, type Q, type Topic } from '@/data/practice';
import { load, save, shuffled } from './store';

type Best = Partial<Record<Topic | 'all', number>>;

export default function QuizBank() {
  const [topic, setTopic] = useState<Topic | 'all'>('all');
  const [deck, setDeck] = useState<Q[]>(QUESTIONS);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [missed, setMissed] = useState<Q[]>([]);
  const [right, setRight] = useState(0);
  const [done, setDone] = useState(false);
  const [best, setBest] = useState<Best>({});

  useEffect(() => setBest(load<Best>('quiz-best', {})), []);

  const pool = useMemo(() => (topic === 'all' ? QUESTIONS : QUESTIONS.filter((q) => q.topic === topic)), [topic]);

  const start = (qs: Q[], t: Topic | 'all' = topic) => {
    setTopic(t);
    setDeck(qs);
    setI(0);
    setPicked(null);
    setMissed([]);
    setRight(0);
    setDone(false);
  };

  const q = deck[i];
  const answer = (j: number) => {
    if (picked !== null) return;
    setPicked(j);
    if (j === q.answer) setRight((r) => r + 1);
    else setMissed((m) => [...m, q]);
  };
  const next = () => {
    if (i + 1 < deck.length) {
      setI(i + 1);
      setPicked(null);
    } else {
      setDone(true);
      const pct = Math.round((right / deck.length) * 100);
      const nb = { ...best, [topic]: Math.max(best[topic] ?? 0, pct) };
      setBest(nb);
      save('quiz-best', nb);
    }
  };

  return (
    <div className="practice-pane">
      <p className="hint">Pick a topic, answer, and read the reason after each question. Wrong answers are collected so you can replay only those.</p>
      <div className="chips-row" role="group" aria-label="Topic">
        <button type="button" className={`chip-btn${topic === 'all' ? ' on' : ''}`} onClick={() => start(QUESTIONS, 'all')}>
          All topics <small>{QUESTIONS.length}</small>
        </button>
        {TOPICS.map((t) => {
          const n = QUESTIONS.filter((x) => x.topic === t.id).length;
          return (
            <button key={t.id} type="button" className={`chip-btn${topic === t.id ? ' on' : ''}`} onClick={() => start(QUESTIONS.filter((x) => x.topic === t.id), t.id)} title={t.hint}>
              {t.label} <small>{n}{best[t.id] !== undefined ? ` · best ${best[t.id]}%` : ''}</small>
            </button>
          );
        })}
      </div>

      {!done && q && (
        <div className="qcard">
          <div className="qmeta">
            <span>Question {i + 1} of {deck.length}</span>
            <span className="qbar" aria-hidden="true"><i style={{ width: `${(i / deck.length) * 100}%` }} /></span>
            <span>{TOPICS.find((t) => t.id === q.topic)?.label}</span>
          </div>
          <h3>{q.q}</h3>
          {q.code && <pre className="mini"><code>{q.code}</code></pre>}
          <div className="opts">
            {q.options.map((o, j) => {
              const state = picked === null ? '' : j === q.answer ? 'right' : j === picked ? 'wrong' : 'dim';
              return (
                <button key={j} type="button" className={`opt2 ${state}`} disabled={picked !== null} onClick={() => answer(j)}>
                  <b>{String.fromCharCode(65 + j)}</b>
                  <span>{o}</span>
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <div className={`feedback ${picked === q.answer ? 'good' : 'bad'}`} role="status">
              <strong>{picked === q.answer ? 'Correct.' : `Not quite. The answer is ${String.fromCharCode(65 + q.answer)}.`}</strong> {q.why}
              <div><button type="button" className="btn sm" onClick={next} autoFocus>{i + 1 < deck.length ? 'Next question' : 'See results'}</button></div>
            </div>
          )}
        </div>
      )}

      {done && (
        <div className="qcard result">
          <h3>{right} of {deck.length} correct ({Math.round((right / deck.length) * 100)}%)</h3>
          <p>{missed.length === 0 ? 'Clean sheet. Try another topic, or the code-filling tab for the exam format.' : `You missed ${missed.length}. Replaying only those is the quickest way to fix them.`}</p>
          <div className="row">
            {missed.length > 0 && <button type="button" className="btn tape" onClick={() => start(shuffled(missed))}>Replay the {missed.length} missed</button>}
            <button type="button" className="btn" onClick={() => start(shuffled(pool))}>Shuffle and restart</button>
          </div>
        </div>
      )}
    </div>
  );
}
