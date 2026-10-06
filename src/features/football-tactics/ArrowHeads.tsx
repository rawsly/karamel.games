import type { Arrow } from './arrows'
import { useEffect, useState, type RefObject } from 'react'
import { outlineEnd } from './arrowOutline'

export function ArrowHeads({
  arrows,
  draft,
  selected,
  pitchRef,
}: Readonly<{
  arrows: readonly (Arrow & { id: number })[]
  draft: Arrow | null
  selected: number | null
  pitchRef: RefObject<HTMLDivElement | null>
}>) {
  const [metrics, setMetrics] = useState<{
    width: number
    height: number
    diameters: Record<string, number>
  }>({
    width: 0,
    height: 0,
    diameters: {},
  })
  useEffect(() => {
    const pitch = pitchRef.current
    if (!pitch) return
    function measure() {
      const bounds = pitch!.getBoundingClientRect()
      const diameters: Record<string, number> = {}
      pitch!
        .querySelectorAll<HTMLElement>('.tactics-player')
        .forEach((player) => {
          const shape =
            window.innerWidth <= 480
              ? (player.querySelector('.tactics-portrait') ?? player)
              : player
          if (player.dataset.slot)
            diameters[player.dataset.slot] = shape.getBoundingClientRect().width
        })
      setMetrics({ width: bounds.width, height: bounds.height, diameters })
    }
    measure()
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    observer?.observe(pitch)
    window.addEventListener('resize', measure)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [pitchRef])
  function head(arrow: Arrow, key: number | string, active = false) {
    const end = arrow.endPlayer
      ? outlineEnd(
          arrow.start,
          arrow.end,
          metrics.diameters[arrow.endPlayer] ?? 0,
          metrics,
        )
      : arrow.end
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
        transform={`translate(${x} ${y}) rotate(${angle})`}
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
