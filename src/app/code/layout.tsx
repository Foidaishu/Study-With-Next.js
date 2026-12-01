import type { ReactNode } from 'react';
import FileTree, { type TreeGroup } from '@/components/explorer/FileTree';
import { FILES, GROUP_ORDER } from '@/data/files';
import { codeHref } from '@/lib/paths';

export default function CodeLayout({ children }: { children: ReactNode }) {
  const groups: TreeGroup[] = GROUP_ORDER.map((name) => ({
    name,
    files: FILES.filter((f) => f.group === name).map((f) => ({
      path: f.path,
      title: f.title,
      href: codeHref(f.path),
      blocks: f.chunks.length,
      repeat: !!f.sameAs,
    })),
  })).filter((g) => g.files.length > 0);

  return (
    <div className="explorer-shell">
      <FileTree groups={groups} />
      <div className="viewer-area">{children}</div>
    </div>
  );
}
