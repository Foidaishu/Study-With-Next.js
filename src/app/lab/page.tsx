import type { Metadata } from 'next';
import BreakLab from '@/components/lesson/BreakLab';
import { BREAKS } from '@/data/breaks';
import { excerpt } from '@/lib/excerpt';

export const metadata: Metadata = {
  title: 'Break-it lab',
  description: 'Change one line of the real code and replay a request station by station to see what breaks.',
};

export default function LabPage() {
  const items = BREAKS.map((b) => ({ ...b, code: excerpt(b.file, b.chunk) }));
  return (
    <div className="wrap-wide" style={{ paddingTop: 32 }}>
      <h1 style={{ fontSize: 'clamp(2rem,4vw,3rem)' }}>Break it</h1>
      <p className="muted" style={{ maxWidth: '66ch', margin: '12px 0 26px' }}>
        You understand a safety check when you see what happens without it. Pick a scenario, change the highlighted
        line, then walk one request through the app station by station, once with the original code and once with your
        change. Failures here are replayed from the real files in this project.
      </p>
      <BreakLab items={items} />
    </div>
  );
}
