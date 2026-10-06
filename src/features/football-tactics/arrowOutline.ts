import type { Arrow, Point } from './arrows'
export function attachedStart(
  arrow: Arrow,
  metrics: { width: number; height: number; diameters: Record<string, number> },
): Point {
  return arrow.startPlayer
    ? outlineEnd(
        arrow.end,
        arrow.start,
        metrics.diameters[arrow.startPlayer] ?? 0,
        metrics,
      )
    : arrow.start
}
export function attachedEnd(
  arrow: Arrow,
  metrics: { width: number; height: number; diameters: Record<string, number> },
): Point {
  return arrow.endPlayer
    ? outlineEnd(
        arrow.start,
        arrow.end,
        metrics.diameters[arrow.endPlayer] ?? 0,
        metrics,
      )
    : arrow.end
}
export function outlineEnd(
  start: Point,
  end: Point,
  diameter: number,
  bounds: { width: number; height: number },
): Point {
  const dx = ((end.x - start.x) * bounds.width) / 100
  const dy = ((end.y - start.y) * bounds.height) / 100
  const distance = Math.hypot(dx, dy)
  if (!distance || !bounds.width || !bounds.height) return end
  const offset = Math.min(diameter / 2, distance)
  return {
    x: end.x - (((dx / distance) * offset) / bounds.width) * 100,
    y: end.y - (((dy / distance) * offset) / bounds.height) * 100,
  }
}
