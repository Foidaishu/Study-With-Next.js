// Tiny localStorage helper. Storage can be blocked, so every call is wrapped.
export function load<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(`inventory-lab:${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
export function save(key: string, value: unknown) {
  try {
    window.localStorage.setItem(`inventory-lab:${key}`, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}
export function shuffled<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
