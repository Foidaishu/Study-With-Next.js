import type { Metadata } from 'next';
import PracticeHub from '@/components/practice/PracticeHub';

export const metadata: Metadata = {
  title: 'Practice',
  description: 'Quiz, flashcards, fill-the-code and order-the-steps exercises built from the inventory project.',
};

export default function PracticePage() {
  return (
    <div className="wrap" style={{ paddingTop: 32 }}>
      <h1 style={{ fontSize: 'clamp(2rem,4vw,3rem)' }}>Practice</h1>
      <p className="muted" style={{ maxWidth: '62ch', margin: '12px 0 24px' }}>
        Reading is the first pass. Recalling is what makes it stay. Each mode below uses code and rules from this
        project, so what you practise is what the exam case study asks.
      </p>
      <PracticeHub />
    </div>
  );
}
