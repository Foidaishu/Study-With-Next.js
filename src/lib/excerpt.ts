import { FILE_BY_PATH } from '../data/files';
import { readRepoFile, resolveChunks } from './code';

/** Returns the source text of one annotated chunk. Server-side only. */
export function excerpt(file: string, chunkId: string): string {
  const spec = FILE_BY_PATH.get(file);
  if (!spec) throw new Error(`excerpt: unknown file ${file}`);
  const src = readRepoFile(file).replace(/\n$/, '').split('\n');
  const chunk = resolveChunks(src.join('\n'), spec).find((c) => c.id === chunkId);
  if (!chunk) throw new Error(`excerpt: unknown chunk ${file}#${chunkId}`);
  const body = src.slice(chunk.from - 1, chunk.to);
  const indent = Math.min(...body.filter((l) => l.trim()).map((l) => l.length - l.trimStart().length));
  return body.map((l) => l.slice(indent)).join('\n');
}
