import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Viewer from '@/components/explorer/Viewer';
import { FILES, FILE_BY_PATH } from '@/data/files';
import { highlight, langOf } from '@/lib/highlight';
import { readRepoFile, resolveChunks } from '@/lib/code';

type Params = { slug: string[] };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return FILES.map((f) => ({ slug: f.path.split('/') }));
}

const pathOf = (slug: string[]) => slug.map(decodeURIComponent).join('/');

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const spec = FILE_BY_PATH.get(pathOf(slug));
  return { title: spec ? spec.title : 'Code explorer' };
}

export default async function CodeFile({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const path = pathOf(slug);
  const spec = FILE_BY_PATH.get(path);
  if (!spec) notFound();

  const source = readRepoFile(path);
  const lines = highlight(source, langOf(path));
  const chunks = resolveChunks(source, spec);
  const ref = spec.sameAs ? FILE_BY_PATH.get(spec.sameAs) : undefined;

  return (
    <Viewer
      key={path}
      file={{ path, title: spec.title, summary: spec.summary, group: spec.group, sameAs: spec.sameAs, sameAsTitle: ref?.title }}
      lines={lines}
      chunks={chunks}
      slice={spec.slice}
    />
  );
}
