'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { NAV } from '@/lib/nav';
import ReadingControls from './ReadingControls';
import SearchPalette from './SearchPalette';

export default function SiteHeader() {
  const pathname = usePathname() ?? '/';
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand" onClick={() => setOpen(false)}>
          <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
            <rect x="2" y="16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <rect x="16" y="16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <rect x="9" y="3" width="12" height="12" fill="var(--tape)" stroke="currentColor" strokeWidth="1.8" />
          </svg>
          Study with Next.js
        </Link>
        <nav id="site-nav" className="nav" data-open={open} aria-label="Main">
          {NAV.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={pathname === l.href || pathname.startsWith(l.href + '/') ? 'page' : undefined}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="header-tools">
          <SearchPalette />
          <ReadingControls />
          <Link href="/practice" className="nav-cta" onClick={() => setOpen(false)}>
            Practice <span aria-hidden="true">→</span>
          </Link>
        </div>
        <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
          Menu
        </button>
      </div>
    </header>
  );
}
