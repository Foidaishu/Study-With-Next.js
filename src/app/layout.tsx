import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import SiteHeader from '@/components/SiteHeader';

export const metadata: Metadata = {
  title: { default: 'Inventory Lab', template: '%s | Inventory Lab' },
  description:
    'Interactive study guide: REST API basics, Laravel MVC and a clickable walkthrough of the inventory system code.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=JetBrains+Mono:wght@400;600&family=Source+Serif+4:ital,opsz,wght@0,8..60,400..700;1,8..60,400..600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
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
