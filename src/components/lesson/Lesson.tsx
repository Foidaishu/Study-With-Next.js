'use client';

import { useEffect, useState, type ReactNode } from 'react';

export interface SectionDef { id: string; title: string }

/** Two-column lesson frame: sticky table of contents plus the body. */
export default function Lesson({ sections, children }: { sections: SectionDef[]; children: ReactNode }) {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: '-80px 0px -65% 0px', threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [sections]);

  return (
    <div className="lesson">
      <nav className="toc" aria-label="On this page">
        <ol>
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} aria-current={active === s.id ? 'true' : undefined}>{s.title}</a>
            </li>
          ))}
        </ol>
      </nav>
      <div className="lesson-body">{children}</div>
    </div>
  );
}

export function Section({ id, n, title, children }: { id: string; n: number; title: string; children: ReactNode }) {
  return (
    <section id={id} className="lesson-section">
      <h2><span className="num">{n}</span>{title}</h2>
      {children}
    </section>
  );
}
