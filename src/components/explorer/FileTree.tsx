'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo, useState } from 'react';

export interface TreeGroup {
  name: string;
  files: { path: string; title: string; href: string; blocks: number; repeat: boolean }[];
}

export default function FileTree({ groups }: { groups: TreeGroup[] }) {
  const pathname = decodeURIComponent(usePathname() ?? '');
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();

  const shown = useMemo(
    () =>
      groups
        .map((g) => ({ ...g, files: g.files.filter((f) => !needle || f.path.toLowerCase().includes(needle) || f.title.toLowerCase().includes(needle)) }))
        .filter((g) => g.files.length > 0),
    [groups, needle],
  );

  return (
    <nav className="tree" aria-label="Project files">
      <Link href="/code" className="home-link">All trails and tips</Link>
      <div className="field" style={{ marginBottom: 10 }}>
        <label htmlFor="tree-filter" className="sr-only">Filter files</label>
        <input id="tree-filter" type="text" placeholder="Filter files" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%' }} />
      </div>
      {shown.map((g) => {
        const hasCurrent = g.files.some((f) => pathname === f.href);
        return (
          <details key={g.name} open={needle ? true : hasCurrent || g.name === 'Routes'}>
            <summary>{g.name}</summary>
            <ul>
              {g.files.map((f) => (
                <li key={f.path}>
                  <Link href={f.href} aria-current={pathname === f.href ? 'page' : undefined} title={f.path}>
                    <span className={f.repeat ? 'repeat' : undefined}>{f.title}</span>
                    {f.blocks > 0 && <span className="count">{f.blocks}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        );
      })}
      {shown.length === 0 && <p className="muted">No file matches.</p>}
    </nav>
  );
}
