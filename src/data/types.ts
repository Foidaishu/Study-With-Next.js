export type Lang = 'php' | 'blade';

export interface Term {
  t: string; // the token or phrase as it appears in the code
  d: string; // plain-language definition
}

export interface ChunkSpec {
  id: string;
  title: string;
  /** Short concept tag, e.g. "Routing". Also used to colour the chunk. */
  concept: string;
  /** Anchor: first line that contains this text. `nth` picks a later match (1-based). */
  start: string;
  nth?: number;
  /** Ends at the next line that has the same indent as the start line and begins with } ] or ). */
  block?: boolean;
  /** Ends at the first line at or after start that contains this text. */
  end?: string;
  /** Explicit 1-based inclusive line range, used when anchors are awkward. */
  lines?: [number, number];

  /** The concept in plain words. Always read first. */
  idea: string;
  /** What happens in this code, as a short story rather than a line-by-line list. */
  how: string;
  why?: string;
  watch?: string;
  terms?: Term[];
  links?: { label: string; href: string }[];
}

export interface FileSpec {
  path: string;
  group: string;
  title: string;
  /** Concept-first overview shown when no chunk is selected. */
  summary: string;
  /** Show only these 1-based inclusive line ranges; gaps become a fold (used for the long legacy page). */
  slice?: [number, number][];
  /** Pointer for files that repeat another file's pattern. */
  sameAs?: string;
  chunks: ChunkSpec[];
}

export interface ResolvedChunk extends ChunkSpec {
  from: number; // 1-based inclusive
  to: number;
}

export interface Trail {
  id: string;
  title: string;
  blurb: string;
  steps: { file: string; chunk: string; note: string }[];
}
