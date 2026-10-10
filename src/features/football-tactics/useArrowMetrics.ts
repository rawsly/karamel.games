import { useEffect, useState, type RefObject } from 'react'

export function useArrowMetrics(
  pitchRef: RefObject<HTMLDivElement | null>,
  horizontal = false,
) {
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
      setMetrics({
        width: horizontal ? bounds.height : bounds.width,
        height: horizontal ? bounds.width : bounds.height,
        diameters,
      })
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
  }, [pitchRef, horizontal])
  return metrics
}
