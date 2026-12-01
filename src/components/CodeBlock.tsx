import Link from 'next/link';
import { highlight } from '../lib/highlight';
import type { Lang } from '../data/types';

interface Props {
  code: string;
  lang?: Lang | 'text';
  title?: string;
  href?: string;
  hrefLabel?: string;
  highlightLines?: number[];
}

/** Small static snippet. For the full files, use the code explorer. */
export default function CodeBlock({ code, lang = 'php', title, href, hrefLabel, highlightLines = [] }: Props) {
  const lines = lang === 'text' ? code.split('\n').map((l) => [[l, '']] as [string, string][]) : highlight(code, lang);
  return (
    <figure className="codeblock" style={{ margin: '1.2rem 0' }}>
      {(title || href) && (
        <figcaption className="cap">
          <span>{title}</span>
          {href && (
            <Link href={href}>{hrefLabel ?? 'Open in the code explorer'}</Link>
          )}
        </figcaption>
      )}
      <pre>
        {lines.map((toks, i) => (
          <span key={i} className={`ln${highlightLines.includes(i + 1) ? ' hl' : ''}`}>
            {toks.length === 0 ? ' ' : toks.map(([t, c], j) => (c ? <span key={j} className={`tok-${c}`}>{t}</span> : t))}
          </span>
        ))}
      </pre>
    </figure>
  );
}
