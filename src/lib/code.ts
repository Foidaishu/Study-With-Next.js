import fs from 'node:fs';
import path from 'node:path';
import type { ChunkSpec, FileSpec, ResolvedChunk } from '../data/types';

const ROOT = path.join(process.cwd(), 'content', 'repo');

export function readRepoFile(rel: string): string {
  const full = path.resolve(ROOT, rel);
  if (!full.startsWith(ROOT + path.sep)) throw new Error(`Path escapes content/repo: ${rel}`);
  return fs.readFileSync(full, 'utf8');
}

const indentOf = (s: string) => s.length - s.trimStart().length;

function resolveOne(lines: string[], c: ChunkSpec, file: string): ResolvedChunk {
  if (c.lines) return { ...c, from: c.lines[0], to: c.lines[1] };

  let seen = 0;
  const want = c.nth ?? 1;
  let startIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes(c.start) && ++seen === want) {
      startIdx = i;
      break;
    }
  }
  if (startIdx < 0) throw new Error(`[${file}] chunk "${c.id}": start anchor not found: ${c.start}`);

  let endIdx = startIdx;
  if (c.end) {
    endIdx = -1;
    for (let i = startIdx; i < lines.length; i++) {
      if (lines[i].includes(c.end)) {
        endIdx = i;
        break;
      }
    }
    if (endIdx < 0) throw new Error(`[${file}] chunk "${c.id}": end anchor not found: ${c.end}`);
  } else if (c.block) {
    const base = indentOf(lines[startIdx]);
    endIdx = -1;
    for (let i = startIdx + 1; i < lines.length; i++) {
      if (indentOf(lines[i]) === base && /^[}\])]/.test(lines[i].trimStart())) {
        endIdx = i;
        break;
      }
    }
    if (endIdx < 0) throw new Error(`[${file}] chunk "${c.id}": no closing line for block at ${startIdx + 1}`);
  }
  return { ...c, from: startIdx + 1, to: endIdx + 1 };
}

export function resolveChunks(source: string, spec: FileSpec): ResolvedChunk[] {
  const lines = source.replace(/\n$/, '').split('\n');
  const resolved = spec.chunks.map((c) => resolveOne(lines, c, spec.path));
  const sorted = [...resolved].sort((a, b) => a.from - b.from);
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i].from <= sorted[i - 1].to) {
      throw new Error(
        `[${spec.path}] chunks "${sorted[i - 1].id}" (${sorted[i - 1].from}-${sorted[i - 1].to}) and "${sorted[i].id}" (${sorted[i].from}-${sorted[i].to}) overlap`,
      );
    }
  }
  return sorted;
}
