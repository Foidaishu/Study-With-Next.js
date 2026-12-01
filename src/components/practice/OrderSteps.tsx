'use client';

import { useEffect, useState } from 'react';
import { ORDERS, type OrderSet } from '@/data/practice';
import { shuffled } from './store';

function Puzzle({ set }: { set: OrderSet }) {
  const [pool, setPool] = useState<number[]>(() => set.steps.map((_, i) => i));
  const [placed, setPlaced] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);

  const reset = () => {
    setPool(shuffled(set.steps.map((_, i) => i)));
    setPlaced([]);
    setWrong(null);
    setMistakes(0);
  };
  useEffect(reset, []); // shuffle after mount

  const click = (idx: number) => {
    if (idx === placed.length) {
      setPlaced([...placed, idx]);
      setPool(pool.filter((p) => p !== idx));
      setWrong(null);
    } else {
      setWrong(idx);
      setMistakes((m) => m + 1);
      window.setTimeout(() => setWrong(null), 600);
    }
  };
  const finished = placed.length === set.steps.length;

  return (
    <div>
      <p>{set.intro}</p>
      <div className="order-grid">
        <div>
          <h4>Pick the next step</h4>
          <div className="order-pool">
            {pool.map((idx) => (
              <button key={idx} type="button" className={`order-card${wrong === idx ? ' shake' : ''}`} onClick={() => click(idx)}>
                {set.steps[idx].text}
              </button>
            ))}
            {pool.length === 0 && <p className="muted">All placed.</p>}
          </div>
        </div>
        <div>
          <h4>Your order</h4>
          <ol className="order-list">
            {placed.map((idx, n) => (
              <li key={idx}>
                <b>{n + 1}</b>
                <div><span>{set.steps[idx].text}</span><small>{set.steps[idx].why}</small></div>
              </li>
            ))}
          </ol>
          {wrong !== null && <p className="wrongnote" role="status">That one does not come next. Think about what must already have happened.</p>}
        </div>
      </div>
      <div className="row">
        {finished && <strong className="ui">Done with {mistakes} wrong {mistakes === 1 ? 'pick' : 'picks'}.</strong>}
        <button type="button" className="btn ghost" onClick={reset}>Shuffle and restart</button>
      </div>
    </div>
  );
}

export default function OrderSteps() {
  const [k, setK] = useState(0);
  return (
    <div className="practice-pane">
      <p className="hint">Click the steps in the order they happen. Each correct click locks in and tells you why it sits there.</p>
      <div className="chips-row" role="tablist" aria-label="Sequence">
        {ORDERS.map((o, n) => (
          <button key={o.id} type="button" role="tab" aria-selected={k === n} className={`chip-btn${k === n ? ' on' : ''}`} onClick={() => setK(n)}>{o.title}</button>
        ))}
      </div>
      <Puzzle key={ORDERS[k].id} set={ORDERS[k]} />
    </div>
  );
}
