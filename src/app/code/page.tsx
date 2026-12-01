import type { Metadata } from 'next';
import Link from 'next/link';
import { FILES } from '@/data/files';
import { TRAILS } from '@/data/trails';
import { codeHref } from '@/lib/paths';

export const metadata: Metadata = { title: 'Code explorer' };

export default function CodeIndex() {
  const blocks = FILES.reduce((n, f) => n + f.chunks.length, 0);
  return (
    <div className="code-index">
      <h1 style={{ fontSize: 'clamp(1.8rem,3.4vw,2.6rem)' }}>Code explorer</h1>
      <p className="intro" style={{ marginTop: 12 }}>
        This is the team’s real code, unchanged, split into {blocks} blocks. Each coloured block is clickable. Clicking one
        opens an explanation on the right that starts with the idea behind the block, then how it works here, then pitfalls
        and links to the code it connects to.
      </p>
      <div className="callout tip">
        <strong>Not sure where to start? </strong>
        Pick a trail below. It visits the files one request touches, in the order they run, with a short note at each stop.
      </div>
      <h2 className="section-title" style={{ marginTop: 28 }}>Trails</h2>
      <ul className="trail-list">
        {TRAILS.map((t) => (
          <li key={t.id}>
            <Link href={`${codeHref(t.steps[0].file, t.steps[0].chunk)}?trail=${t.id}&step=0`}>{t.title}</Link>
            <p>{t.blurb} ({t.steps.length} stops)</p>
          </li>
        ))}
      </ul>
      <h2 className="section-title" style={{ marginTop: 36 }}>Reading tips</h2>
      <ul className="stack ui" style={{ lineHeight: 1.6, maxWidth: '70ch' }}>
        <li>Files in italics in the tree repeat the pattern of another file. Their page links to the file that is explained in full.</li>
        <li>The number next to a file is how many blocks it has. Files without a number have a summary only.</li>
        <li>The links at the bottom of an explanation jump to the code it depends on, so you can follow a call from the route to the database.</li>
      </ul>
    </div>
  );
}
