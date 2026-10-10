import type { Arrow } from './arrows'
import type { useArrowMetrics } from './useArrowMetrics'
import { attachedEnd } from './arrowOutline'

export function ArrowHeads({
  arrows,
  draft,
  selected,
  metrics,
  scale = 1,
}: Readonly<{
  arrows: readonly (Arrow & { id: number })[]
  draft: Arrow | null
  selected: number | null
  metrics: ReturnType<typeof useArrowMetrics>
  scale?: number
}>) {
  function head(arrow: Arrow, key: number | string, active = false) {
    const end = attachedEnd(arrow, metrics)
    const x = end.x * 0.68
    const y = end.y * 1.05
    const angle =
      (Math.atan2(
        (arrow.end.y - arrow.start.y) * 1.05,
        (arrow.end.x - arrow.start.x) * 0.68,
      ) *
        180) /
      Math.PI
    return (
      <path
        key={key}
        className="tactics-arrowhead"
        d="M-3.6 -1.8L0 0L-3.6 1.8Z"
        transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}
        fill={active ? '#ffe76a' : '#fff9ed'}
      />
    )
  }
  return (
    <svg
      className="tactics-arrowheads"
      viewBox="0 0 68 105"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {arrows.map((arrow) => head(arrow, arrow.id, selected === arrow.id))}
      {draft && head(draft, 'draft')}
    </svg>
  )
}
