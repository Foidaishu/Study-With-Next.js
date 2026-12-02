import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Bricolage_Grotesque, Figtree, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import SiteHeader from '@/components/SiteHeader';
import SideRail from '@/components/SideRail';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://study-with-next-js.vercel.app';
const DESCRIPTION =
  'Interactive study guide: REST API basics, Laravel MVC and a clickable walkthrough of the inventory system code.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Study with Next.js', template: '%s | Study with Next.js' },
  description: DESCRIPTION,
  openGraph: {
    type: 'website',
    siteName: 'Study with Next.js',
    title: 'Study with Next.js: REST and Laravel MVC from real code',
    description: DESCRIPTION,
    url: '/',
    locale: 'en',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Study with Next.js: REST and Laravel MVC from real code',
    description: DESCRIPTION,
  },
};

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--ff-display', display: 'swap' });
const body = Figtree({ subsets: ['latin'], variable: '--ff-body', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--ff-mono', display: 'swap' });

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning data-theme="dark" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var p=JSON.parse(localStorage.getItem('inventory-lab:prefs')||'{}');var t=p.theme||'dark';if(t==='system')t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';document.documentElement.dataset.theme=t;if(p.size)document.documentElement.dataset.size=p.size}catch(e){}})()`,
          }}
        />
      </head>
      <body>
        <SideRail />
        <a className="skip" href="#main">Skip to content</a>
        <SiteHeader />
        <main id="main">{children}</main>
        <footer className="site-footer">
          <div className="inner">
            <p>
              Study guide for the Inventory Information System (Web Application Development, SI-49-INT, Group 4).
              The code shown is copied unchanged from the team’s repository. The explanations are written for learning and
              simplify some Laravel internals.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
