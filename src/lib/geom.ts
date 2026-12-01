export interface Box { x: number; y: number; w: number; h: number } // x,y = centre

/** Point where a line from the box centre toward (tx, ty) leaves the box. */
export function edgePoint(b: Box, tx: number, ty: number, pad = 4) {
  const dx = tx - b.x;
  const dy = ty - b.y;
  const t = Math.min((b.w / 2 + pad) / Math.abs(dx || 1e-6), (b.h / 2 + pad) / Math.abs(dy || 1e-6));
  return { x: b.x + dx * t, y: b.y + dy * t };
}
