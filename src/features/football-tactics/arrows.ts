export type Point = { x: number; y: number }
export type Arrow = { start: Point; end: Point }
export function translateArrow(arrow: Arrow, dx: number, dy: number): Arrow {
  const x = Math.max(
    -Math.min(arrow.start.x, arrow.end.x),
    Math.min(100 - Math.max(arrow.start.x, arrow.end.x), dx),
  )
  const y = Math.max(
    -Math.min(arrow.start.y, arrow.end.y),
    Math.min(100 - Math.max(arrow.start.y, arrow.end.y), dy),
  )
  return {
    start: { x: arrow.start.x + x, y: arrow.start.y + y },
    end: { x: arrow.end.x + x, y: arrow.end.y + y },
  }
}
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
