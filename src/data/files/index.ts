import type { FileSpec } from '../types';
import { routeFiles } from './routes';
import { httpFiles } from './http';
import { domainFiles } from './domain';
import { viewFiles } from './views';
import { databaseFiles } from './database';
import { testFiles, legacyFiles } from './tests';

export const GROUP_ORDER = [
  'Routes',
  'Bootstrap',
  'Middleware',
  'Controllers',
  'API',
  'Models',
  'Policies',
  'Support',
  'Views',
  'Database',
  'Tests',
  'Legacy',
] as const;

export const FILES: FileSpec[] = [
  ...routeFiles,
  ...httpFiles,
  ...domainFiles,
  ...viewFiles,
  ...databaseFiles,
  ...testFiles,
  ...legacyFiles,
];

export const FILE_BY_PATH = new Map(FILES.map((f) => [f.path, f]));

export const CONCEPT_COLOR: Record<string, string> = {
  Routing: 'var(--c-routing)',
  Middleware: 'var(--c-middleware)',
  Controller: 'var(--c-controller)',
  Validation: 'var(--c-validation)',
  Authorization: 'var(--c-authz)',
  Auth: 'var(--c-authz)',
  Model: 'var(--c-model)',
  Database: 'var(--c-database)',
  View: 'var(--c-view)',
  API: 'var(--c-api)',
  Testing: 'var(--c-testing)',
  Legacy: 'var(--c-legacy)',
  Support: 'var(--c-support)',
  Config: 'var(--c-config)',
};
