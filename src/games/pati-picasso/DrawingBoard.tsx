import { useEffect, useImperativeHandle, useRef } from 'react'
import type { PointerEvent, Ref } from 'react'
import type { Stroke, Fill, BoardOperation } from '../../../server/drawingGame'
import { bucketPaint } from './bucketPaint'
export type DrawingBoardHandle = { finishStroke: () => void }

export function DrawingBoard({
  strokes,
  enabled,
  color,
  size,
  label,
  onStroke,
  tool,
  onFill,
  ref,
}: {
  strokes: BoardOperation[]
  tool: 'brush' | 'bucket'
  onFill: (fill: Fill) => void
  enabled: boolean
  color: string
  size: number
  label: string
  onStroke: (stroke: Stroke) => void
  ref?: Ref<DrawingBoardHandle>
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const rendered = useRef<BoardOperation[]>([])
  const draft = useRef<Stroke | null>(null)
  const pointer = useRef<number | null>(null)
  const gesture = useRef(0)
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined)
  const sender = useRef(onStroke)
  useEffect(() => {
    sender.current = onStroke
  }, [onStroke])
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    const append =
      rendered.current.length <= strokes.length &&
      rendered.current.every((operation, i) => strokes[i] === operation)
    if (!append) ctx.clearRect(0, 0, 900, 600)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (const stroke of strokes.slice(append ? rendered.current.length : 0)) {
      if ('kind' in stroke) {
        const pixels = ctx.getImageData(0, 0, 900, 600)
        bucketPaint(
          pixels.data,
          900,
          600,
          Math.min(899, Math.floor(stroke.point[0] * 900)),
          Math.min(599, Math.floor(stroke.point[1] * 600)),
          stroke.color,
        )
        ctx.putImageData(pixels, 0, 0)
        continue
      }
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
    rendered.current = strokes
  }, [strokes])
  useEffect(() => () => clearInterval(timer.current), [])
  useEffect(() => {
    if (!enabled || tool === 'bucket') {
      draft.current = null
      pointer.current = null
      clearInterval(timer.current)
    }
  }, [enabled, tool])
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
  useImperativeHandle(ref, () => ({
    finishStroke() {
      clearInterval(timer.current)
      flush(true)
      const activePointer = pointer.current
      pointer.current = null
      if (
        activePointer !== null &&
        canvas.current?.hasPointerCapture(activePointer)
      )
        canvas.current.releasePointerCapture(activePointer)
    },
  }))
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
        if (tool === 'bucket') {
          onFill({ kind: 'fill', color, point: point(e) })
          return
        }
        e.currentTarget.setPointerCapture(e.pointerId)
        pointer.current = e.pointerId
        draft.current = {
          color,
          size,
          points: [point(e)],
          gesture: `stroke-${++gesture.current}`,
        }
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
