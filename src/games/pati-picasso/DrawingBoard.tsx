import { useEffect, useRef } from 'react'
import type { PointerEvent } from 'react'
import type { Stroke } from '../../../server/drawingGame'

export function DrawingBoard({
  strokes,
  enabled,
  color,
  size,
  label,
  onStroke,
}: {
  strokes: Stroke[]
  enabled: boolean
  color: string
  size: number
  label: string
  onStroke: (stroke: Stroke) => void
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const draft = useRef<Stroke | null>(null)
  const pointer = useRef<number | null>(null)
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined)
  const sender = useRef(onStroke)
  useEffect(() => {
    sender.current = onStroke
  }, [onStroke])
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, 900, 600)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (const stroke of strokes) {
      ctx.strokeStyle = stroke.color
      ctx.fillStyle = stroke.color
      ctx.lineWidth = stroke.size
      const first = stroke.points[0]
      ctx.beginPath()
      ctx.moveTo(first[0] * 900, first[1] * 600)
      for (const p of stroke.points.slice(1)) ctx.lineTo(p[0] * 900, p[1] * 600)
      if (stroke.points.length === 1) {
        ctx.arc(first[0] * 900, first[1] * 600, stroke.size / 2, 0, Math.PI * 2)
        ctx.fill()
      } else ctx.stroke()
    }
  }, [strokes])
  useEffect(() => () => clearInterval(timer.current), [])
  useEffect(() => {
    if (!enabled) {
      draft.current = null
      pointer.current = null
      clearInterval(timer.current)
    }
  }, [enabled])
  const point = (e: PointerEvent<HTMLCanvasElement>): [number, number] => {
    const box = e.currentTarget.getBoundingClientRect()
    return [
      Math.max(0, Math.min(1, (e.clientX - box.left) / box.width)),
      Math.max(0, Math.min(1, (e.clientY - box.top) / box.height)),
    ]
  }
  function flush(final = false) {
    const stroke = draft.current
    if (!stroke) return
    if (stroke.points.length > 1 || final)
      sender.current({ ...stroke, points: [...stroke.points] })
    draft.current = final
      ? null
      : { ...stroke, points: [stroke.points.at(-1)!] }
  }
  function end(e: PointerEvent<HTMLCanvasElement>) {
    if (e.pointerId !== pointer.current) return
    clearInterval(timer.current)
    flush(true)
    pointer.current = null
    if (e.currentTarget.hasPointerCapture(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId)
  }
  return (
    <canvas
      ref={canvas}
      width={900}
      height={600}
      aria-label={label}
      tabIndex={enabled ? 0 : -1}
      role="img"
      className={`pp-canvas ${enabled ? 'pp-canvas-active' : ''}`}
      onPointerDown={(e) => {
        if (
          !enabled ||
          pointer.current !== null ||
          (e.pointerType === 'mouse' && e.button !== 0)
        )
          return
        e.preventDefault()
        e.currentTarget.focus({ preventScroll: true })
        e.currentTarget.setPointerCapture(e.pointerId)
        pointer.current = e.pointerId
        draft.current = { color, size, points: [point(e)] }
        timer.current = setInterval(() => flush(), 40)
      }}
      onPointerMove={(e) => {
        if (e.pointerId !== pointer.current || !draft.current) return
        draft.current.points.push(point(e))
        if (draft.current.points.length >= 32) flush()
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
    />
  )
}
