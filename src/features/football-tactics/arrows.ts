export type Point = { x: number; y: number }
export type Arrow = { start: Point; end: Point }
export const MAX_ARROWS = 30
export function createArrow(start: Point, end: Point): Arrow | null {
  if (![start.x, start.y, end.x, end.y].every(Number.isFinite)) return null
  const bound = (p: Point): Point => ({
    x: Math.max(0, Math.min(100, p.x)),
    y: Math.max(0, Math.min(100, p.y)),
  })
  const a = bound(start),
    b = bound(end)
  return Math.hypot(b.x - a.x, b.y - a.y) < 2 ? null : { start: a, end: b }
}
