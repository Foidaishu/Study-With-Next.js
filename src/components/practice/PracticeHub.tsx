'use client';

import { useEffect, useState } from 'react';
import QuizBank from './QuizBank';
import Flashcards from './Flashcards';
import CodeFill from './CodeFill';
import OrderSteps from './OrderSteps';
import ReviewBlocks from './ReviewBlocks';
import { CARDS, QUESTIONS } from '@/data/practice';

const TABS = [
  { id: 'quiz', label: 'Quiz', note: `${QUESTIONS.length} questions with reasons` },
  { id: 'cards', label: 'Flashcards', note: `${CARDS.length} terms` },
  { id: 'fill', label: 'Fill the code', note: 'exam format' },
  { id: 'order', label: 'Order the steps', note: 'request journeys' },
  { id: 'review', label: 'Review', note: 'blocks you missed' },
] as const;
type Tab = (typeof TABS)[number]['id'];

export default function PracticeHub() {
  const [tab, setTab] = useState<Tab>('quiz');
  useEffect(() => {
    const h = window.location.hash.slice(1) as Tab;
    if (TABS.some((t) => t.id === h)) setTab(h);
  }, []);
  const go = (t: Tab) => {
    setTab(t);
    try { window.history.replaceState(null, '', `#${t}`); } catch { /* ignore */ }
  };
  return (
    <div>
      <div className="practice-tabs" role="tablist" aria-label="Practice mode">
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'on' : ''} onClick={() => go(t.id)}>
            <b>{t.label}</b><small>{t.note}</small>
          </button>
        ))}
      </div>
      {tab === 'quiz' && <QuizBank />}
      {tab === 'cards' && <Flashcards />}
      {tab === 'fill' && <CodeFill />}
      {tab === 'order' && <OrderSteps />}
      {tab === 'review' && <ReviewBlocks />}
    </div>
  );
}
