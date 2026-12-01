'use client';

import { useState } from 'react';

export interface Question { q: string; options: string[]; answer: number; why: string }

export default function Check({ questions, title = 'Check yourself' }: { questions: Question[]; title?: string }) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  const done = Object.keys(picked).length;
  const right = questions.filter((q, i) => picked[i] === q.answer).length;
  return (
    <div className="quiz">
      <h3>{title}</h3>
      {questions.map((q, i) => (
        <div className="q" key={i}>
          <p>{i + 1}. {q.q}</p>
          {q.options.map((o, j) => {
            const has = picked[i] !== undefined;
            const cls = has ? (j === q.answer ? 'right' : j === picked[i] ? 'wrong' : '') : '';
            return (
              <button key={j} className={`opt ${cls}`} disabled={has} onClick={() => setPicked({ ...picked, [i]: j })}>
                {o}
              </button>
            );
          })}
          {picked[i] !== undefined && <p className="why">{picked[i] === q.answer ? 'Correct. ' : 'Not quite. '}{q.why}</p>}
        </div>
      ))}
      {done === questions.length && <p className="ui"><strong>{right} of {questions.length} correct.</strong></p>}
      {done > 0 && <button className="btn sm ghost" onClick={() => setPicked({})}>Start over</button>}
    </div>
  );
}
