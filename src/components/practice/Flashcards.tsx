'use client';

import { useEffect, useState } from 'react';
import { CARDS, TOPICS, type Card, type Topic } from '@/data/practice';
import { shuffled } from './store';

export default function Flashcards() {
  const [topic, setTopic] = useState<Topic | 'all'>('all');
  const [queue, setQueue] = useState<Card[]>(CARDS);
  const [flip, setFlip] = useState(false);
  const [known, setKnown] = useState(0);
  const [total, setTotal] = useState(CARDS.length);

  const build = (t: Topic | 'all', mix: boolean) => {
    const base = t === 'all' ? CARDS : CARDS.filter((c) => c.topic === t);
    setTopic(t);
    setQueue(mix ? shuffled(base) : base);
    setTotal(base.length);
    setKnown(0);
    setFlip(false);
  };
  useEffect(() => build('all', true), []); // shuffle only after mount, so server and client markup match

  const card = queue[0];
  const grade = (gotIt: boolean) => {
    if (!card) return;
    setFlip(false);
    if (gotIt) {
      setKnown((k) => k + 1);
      setQueue(queue.slice(1));
    } else {
      // "Again" cards come back a few cards later instead of at the very end.
      const rest = queue.slice(1);
      rest.splice(Math.min(3, rest.length), 0, card);
      setQueue(rest);
    }
  };

  return (
    <div className="practice-pane">
      <p className="hint">Say the answer out loud first, then flip. Cards you miss come back a few cards later until you get them.</p>
      <div className="chips-row" role="group" aria-label="Topic">
        <button type="button" className={`chip-btn${topic === 'all' ? ' on' : ''}`} onClick={() => build('all', true)}>All</button>
        {TOPICS.map((t) => (
          <button key={t.id} type="button" className={`chip-btn${topic === t.id ? ' on' : ''}`} onClick={() => build(t.id, true)}>{t.label}</button>
        ))}
      </div>
      <div className="qmeta"><span>{known} of {total} known</span><span className="qbar" aria-hidden="true"><i style={{ width: `${(known / Math.max(total, 1)) * 100}%` }} /></span><span>{queue.length} left</span></div>
      {card ? (
        <>
          <button type="button" className={`flip${flip ? ' on' : ''}`} onClick={() => setFlip(!flip)} aria-label={flip ? 'Showing the answer. Click to show the term.' : 'Showing the term. Click to show the answer.'}>
            <span className="flip-label">{flip ? 'Meaning' : 'Term'}</span>
            <span className="flip-text">{flip ? card.back : card.front}</span>
            <span className="flip-tip">{flip ? '' : 'Click to flip'}</span>
          </button>
          <div className="row center">
            <button type="button" className="btn ghost" disabled={!flip} onClick={() => grade(false)}>Again</button>
            <button type="button" className="btn tape" disabled={!flip} onClick={() => grade(true)}>Got it</button>
          </div>
        </>
      ) : (
        <div className="qcard result">
          <h3>Deck finished</h3>
          <p>All {total} cards known. Shuffle again tomorrow; recalling after a gap is what makes it stick.</p>
          <button type="button" className="btn" onClick={() => build(topic, true)}>Restart this deck</button>
        </div>
      )}
    </div>
  );
}
