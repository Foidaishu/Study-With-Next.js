import { NextResponse } from 'next/server';
import { FILES } from '@/data/files';
import { codeHref } from '@/lib/paths';

export const dynamic = 'force-static';

const strip = (s: string) => s.replace(/[`*_]/g, '');

const PAGES = [
  { href: '/learn/rest#idea', title: 'What an API is', where: 'REST lesson', text: 'client server request response restaurant waiter menu nouns verbs stateless' },
  { href: '/learn/rest#http', title: 'HTTP messages', where: 'REST lesson', text: 'start line headers body request response verb path header content-type accept' },
  { href: '/learn/rest#resources', title: 'Resources and verbs', where: 'REST lesson', text: 'GET POST PUT PATCH DELETE resource collection member idempotent' },
  { href: '/learn/rest#status', title: 'Status codes', where: 'REST lesson', text: '200 201 302 401 403 404 419 422 500 unauthorized forbidden validation' },
  { href: '/learn/rest#json', title: 'JSON and data shape', where: 'REST lesson', text: 'json resource pagination data links meta ItemResource' },
  { href: '/learn/rest#auth', title: 'Who is calling', where: 'REST lesson', text: 'session cookie token sanctum bearer stateless authentication' },
  { href: '/learn/rest#playground', title: 'Try the API', where: 'REST lesson', text: 'playground simulate request role token' },
  { href: '/learn/mvc#idea', title: 'What MVC means', where: 'MVC lesson', text: 'model view controller town hall counter separation of concerns' },
  { href: '/learn/mvc#folders', title: 'Where things live', where: 'MVC lesson', text: 'folders app http controllers models resources views routes database' },
  { href: '/learn/mvc#routing', title: 'Routing', where: 'MVC lesson', text: 'route group prefix name binding match controller' },
  { href: '/learn/mvc#middleware', title: 'Middleware', where: 'MVC lesson', text: 'middleware alias role auth active pipeline csrf throttle' },
  { href: '/learn/mvc#controllers', title: 'Controllers', where: 'MVC lesson', text: 'controller validate authorize redirect flash store update destroy' },
  { href: '/learn/mvc#models', title: 'Models', where: 'MVC lesson', text: 'eloquent fillable mass assignment creating hook relation belongsTo eager loading' },
  { href: '/learn/mvc#views', title: 'Views', where: 'MVC lesson', text: 'blade directive escape csrf method forelse can' },
  { href: '/learn/mvc#authz', title: 'Policies', where: 'MVC lesson', text: 'policy gate authorize viewAny create update delete role owner' },
  { href: '/practice', title: 'Practice: quiz, flashcards, fill the code, order the steps', where: 'Practice', text: 'quiz flashcards exam fill blanks order steps review' },
  { href: '/lab', title: 'Break-it lab', where: 'Lab', text: 'remove line csrf policy middleware escape n+1 query what breaks' },
  { href: '/cheatsheets', title: 'Cheat sheets', where: 'Print', text: 'status codes verbs routes middleware eloquent blade validation permissions print' },
];

export function GET() {
  const entries = [
    ...FILES.flatMap((f) =>
      f.chunks.map((c) => ({
        href: codeHref(f.path, c.id),
        title: c.title,
        kind: c.concept,
        where: f.path.split('/').pop() ?? f.path,
        text: strip([c.idea, c.how, c.why, c.watch].filter(Boolean).join(' ')),
        terms: (c.terms ?? []).map((t) => t.t).join(' '),
      })),
    ),
    ...FILES.map((f) => ({
      href: codeHref(f.path),
      title: f.title,
      kind: 'File',
      where: f.path,
      text: strip(f.summary),
      terms: f.path,
    })),
    ...PAGES.map((p) => ({ ...p, kind: 'Page', terms: '' })),
  ];
  return NextResponse.json(entries);
}
