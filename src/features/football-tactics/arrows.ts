export type Point = { x: number; y: number }
export type Arrow = {
  start: Point
  end: Point
  startPlayer?: string
  endPlayer?: string
}
export type ArrowPlayer = Point & { id: string }
export function resolveArrow(
  arrow: Arrow,
  players: readonly ArrowPlayer[],
): Arrow {
  const start = players.find((player) => player.id === arrow.startPlayer),
    end = players.find((player) => player.id === arrow.endPlayer)
  return {
    ...arrow,
    start: start ? { x: start.x, y: start.y } : arrow.start,
    end: end ? { x: end.x, y: end.y } : arrow.end,
  }
}
export function reshapeArrow(
  arrow: Arrow,
  endpoint: 'start' | 'end',
  point: Point,
  player?: string,
): Arrow | null {
  const next = createArrow(
    endpoint === 'start' ? point : arrow.start,
    endpoint === 'end' ? point : arrow.end,
  )
  return next
    ? {
        ...next,
        startPlayer: endpoint === 'start' ? player : arrow.startPlayer,
        endPlayer: endpoint === 'end' ? player : arrow.endPlayer,
      }
    : null
}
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
