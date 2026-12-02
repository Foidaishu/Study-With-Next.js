export const NAV = [
  { href: '/learn/rest', label: 'REST', full: 'REST basics' },
  { href: '/learn/mvc', label: 'MVC', full: 'Laravel MVC' },
  { href: '/diagrams', label: 'Diagrams', full: 'Diagrams' },
  { href: '/code', label: 'Code', full: 'Code explorer' },
  { href: '/lab', label: 'Break it', full: 'Break-it lab' },
  { href: '/cheatsheets', label: 'Cheat sheets', full: 'Cheat sheets' },
  { href: '/sources', label: 'Sources', full: 'Sources' },
] as const;

export function pageLabel(pathname: string): string {
  if (pathname === '/') return 'start';
  if (pathname.startsWith('/practice')) return 'practice';
  const hit = NAV.find((n) => pathname === n.href || pathname.startsWith(n.href + '/'));
  return hit ? hit.full.toLowerCase() : 'lab';
}
