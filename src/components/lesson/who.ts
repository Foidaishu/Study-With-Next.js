import type { Who } from '../../data/routes';

export type WhoId = 'visitor' | 'viewer' | 'staff' | 'admin' | 'inactive';

export const WHO_OPTIONS: { id: WhoId; label: string }[] = [
  { id: 'visitor', label: 'Visitor (not signed in)' },
  { id: 'viewer', label: 'Viewer' },
  { id: 'staff', label: 'Staff' },
  { id: 'admin', label: 'Admin' },
  { id: 'inactive', label: 'Deactivated staff' },
];

export function whoOf(id: WhoId): Who {
  switch (id) {
    case 'visitor': return { signedIn: false, role: 'viewer', active: true };
    case 'inactive': return { signedIn: true, role: 'staff', active: false };
    default: return { signedIn: true, role: id, active: true };
  }
}
