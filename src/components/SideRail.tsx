'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV, pageLabel } from '@/lib/nav';
import { applyPrefs } from './ReadingControls';

/** Thin vertical rail shown on wide screens: one tick per page, the current page name, quick theme switch. */
export default function SideRail() {
  const pathname = usePathname() ?? '/';
  const toggle = () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    let prefs: { theme: string; size: string } = { theme: next, size: document.documentElement.dataset.size ?? 'm' };
    try {
      prefs = { ...JSON.parse(window.localStorage.getItem('inventory-lab:prefs') ?? '{}'), theme: next };
      window.localStorage.setItem('inventory-lab:prefs', JSON.stringify(prefs));
    } catch { /* storage blocked */ }
    applyPrefs(prefs as Parameters<typeof applyPrefs>[0]);
  };
  return (
    <aside className="rail" aria-label="Page rail">
      <Link href="/" className="rail-logo" aria-label="Home">
        <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
          <rect x="2" y="16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <rect x="16" y="16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <rect x="9" y="3" width="12" height="12" fill="var(--tape)" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      </Link>
      <nav className="rail-ticks" aria-label="Pages">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} title={n.full} aria-label={n.full} aria-current={pathname === n.href || pathname.startsWith(n.href + '/') ? 'page' : undefined} />
        ))}
      </nav>
      <div className="rail-title" aria-hidden="true">{pageLabel(pathname)}</div>
      <div className="rail-bottom">
        <button type="button" onClick={toggle}>dark / light</button>
      </div>
    </aside>
  );
}
