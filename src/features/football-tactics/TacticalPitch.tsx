import {
  useId,
  useRef,
  useState,
  useEffect,
  useEffectEvent,
  type ReactNode,
  type RefObject,
  type PointerEvent,
} from 'react'
import type { Language } from '../../i18n/language'
import { createArrow, MAX_ARROWS, type Arrow, type Point } from './arrows'

const copy = {
  en: {
    move: 'Move players',
    draw: 'Draw arrows',
    add: 'Add arrow',
    delete: 'Delete arrow',
    clear: 'Clear arrows',
    select: 'Selected arrow',
    none: 'Choose an arrow',
    arrow: 'Arrow',
    start: 'Start',
    end: 'End',
    x: 'horizontal %',
    y: 'vertical %',
    hint: 'Drag from start to end. Escape cancels and returns to moving players. Or enter coordinates below.',
    limit: 'Up to 30 arrows. Arrows stay until cleared or you leave this page.',
    coordinates: 'Draw with coordinates',
    added: 'Arrow added.',
    removed: 'Arrow deleted.',
    cleared: 'Arrows cleared.',
    undo: 'Undo arrow change',
    undone: 'Arrow change undone.',
    shortcuts: 'A: toggle arrows · Ctrl+Z / Cmd+Z: undo arrow change',
  },
  tr: {
    move: 'Oyuncuları taşı',
    draw: 'Ok çiz',
    add: 'Ok ekle',
    delete: 'Oku sil',
    clear: 'Okları temizle',
    select: 'Seçili ok',
    none: 'Bir ok seç',
    arrow: 'Ok',
    start: 'Başlangıç',
    end: 'Bitiş',
    x: 'yatay %',
    y: 'dikey %',
    hint: 'Başlangıçtan bitişe sürükle. Escape çizimi iptal eder ve oyuncu taşımaya döner. Aşağıdan konum da girebilirsin.',
    limit:
      'En fazla 30 ok. Oklar temizlenene veya sayfadan çıkılana kadar kalır.',
    coordinates: 'Konumlarla çiz',
    added: 'Ok eklendi.',
    removed: 'Ok silindi.',
    cleared: 'Oklar temizlendi.',
    undo: 'Ok değişikliğini geri al',
    undone: 'Ok değişikliği geri alındı.',
    shortcuts:
      'A: ok çizimini aç/kapat · Ctrl+Z / Cmd+Z: ok değişikliğini geri al',
  },
} as const

export function TacticalPitch({
  language,
  pitchRef,
  children,
}: Readonly<{
  language: Language
  pitchRef: RefObject<HTMLDivElement | null>
  children: ReactNode
}>) {
  const c = copy[language],
    marker = useId(),
    hintId = useId()
  const [drawing, setDrawing] = useState(false)
  const [arrows, setArrows] = useState<(Arrow & { id: number })[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [history, setHistory] = useState<
    { arrows: (Arrow & { id: number })[]; selected: number | null }[]
  >([])
  const [draft, setDraft] = useState<Arrow | null>(null)
  const [coords, setCoords] = useState<Arrow>({
    start: { x: 30, y: 65 },
    end: { x: 60, y: 35 },
  })
  const [announcement, setAnnouncement] = useState<
    'added' | 'removed' | 'cleared' | 'undone' | null
  >(null)
  const nextId = useRef(1)
  const gesture = useRef<{ pointer: number; start: Point; end: Point } | null>(
    null,
  )
  const overlay = useRef<SVGSVGElement>(null)
  function commit(next: (Arrow & { id: number })[], selection: number | null) {
    setHistory((current) => [...current.slice(-99), { arrows, selected }])
    setArrows(next)
    setSelected(selection)
  }
  function undo() {
    if (gesture.current) {
      cancel()
      return
    }
    const previous = history.at(-1)
    if (!previous) return
    cancel()
    setArrows(previous.arrows)
    setSelected(previous.selected)
    setHistory((current) => current.slice(0, -1))
    setAnnouncement('undone')
  }
  function toggle() {
    cancel()
    setDrawing((current) => !current)
  }
  const shortcut = useEffectEvent((event: globalThis.KeyboardEvent) => {
    const target = event.target
    if (
      event.defaultPrevented ||
      event.repeat ||
      (target instanceof Element &&
        target.closest(
          'input, textarea, select, [contenteditable]:not([contenteditable="false"])',
        )) ||
      document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]')
    )
      return
    if (
      event.key.toLowerCase() === 'a' &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      event.preventDefault()
      toggle()
    }
    if (
      event.key.toLowerCase() === 'z' &&
      (event.ctrlKey || event.metaKey) &&
      !event.altKey &&
      !event.shiftKey &&
      (history.length || gesture.current)
    ) {
      event.preventDefault()
      undo()
    }
  })
  useEffect(() => {
    const listener = (event: globalThis.KeyboardEvent) => shortcut(event)
    document.addEventListener('keydown', listener)
    return () => document.removeEventListener('keydown', listener)
  }, [])
  function cancel() {
    const active = gesture.current
    gesture.current = null
    setDraft(null)
    if (active && overlay.current?.hasPointerCapture(active.pointer))
      overlay.current.releasePointerCapture(active.pointer)
  }
  function add(arrow: Arrow | null) {
    if (!arrow || arrows.length >= MAX_ARROWS) return
    const id = nextId.current++
    commit([...arrows, { ...arrow, id }], id)
    setAnnouncement('added')
  }
  function point(event: PointerEvent<SVGSVGElement>): Point {
    const bounds = event.currentTarget.getBoundingClientRect()
    return {
      x: Math.max(
        0,
        Math.min(100, ((event.clientX - bounds.left) / bounds.width) * 100),
      ),
      y: Math.max(
        0,
        Math.min(100, ((event.clientY - bounds.top) / bounds.height) * 100),
      ),
    }
  }
  function remove() {
    commit(
      arrows.filter((arrow) => arrow.id !== selected),
      null,
    )
    setAnnouncement('removed')
  }
  return (
    <>
      <div
        className="tactics-arrow-tools"
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            cancel()
            setDrawing(false)
          }
        }}
      >
        <div className="tactics-arrow-actions">
          <button
            type="button"
            aria-pressed={!drawing}
            onClick={() => {
              cancel()
              setDrawing(false)
            }}
          >
            {c.move}
          </button>
          <button
            type="button"
            aria-pressed={drawing}
            aria-keyshortcuts="A"
            onClick={toggle}
          >
            {c.draw}
          </button>
          <button type="button" disabled={selected === null} onClick={remove}>
            {c.delete}
          </button>
          <button
            type="button"
            disabled={!history.length}
            aria-keyshortcuts="Control+Z Meta+Z"
            onClick={undo}
          >
            {c.undo}
          </button>
          <button
            type="button"
            disabled={!arrows.length}
            onClick={() => {
              cancel()
              commit([], null)
              setAnnouncement('cleared')
            }}
          >
            {c.clear}
          </button>
        </div>
        <p>{c.shortcuts}</p>
        <label>
          {c.select}
          <select
            value={selected ?? ''}
            onChange={(event) =>
              setSelected(
                event.target.value ? Number(event.target.value) : null,
              )
            }
          >
            <option value="">{c.none}</option>
            {arrows.map((arrow, index) => (
              <option key={arrow.id} value={arrow.id}>
                {c.arrow} {index + 1}
              </option>
            ))}
          </select>
        </label>
        {drawing && (
          <>
            <p id={hintId}>{c.hint}</p>
            <details>
              <summary>{c.coordinates}</summary>
              <div className="tactics-arrow-coordinates">
                {(['start', 'end'] as const).flatMap((end) =>
                  (['x', 'y'] as const).map((axis) => (
                    <label key={end + axis}>
                      {c[end]} {c[axis]}
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="1"
                        value={
                          Number.isFinite(coords[end][axis])
                            ? coords[end][axis]
                            : ''
                        }
                        onChange={(event) =>
                          setCoords((current) => ({
                            ...current,
                            [end]: {
                              ...current[end],
                              [axis]:
                                event.target.value === ''
                                  ? NaN
                                  : Number(event.target.value),
                            },
                          }))
                        }
                      />
                    </label>
                  )),
                )}
              </div>
              <button
                type="button"
                disabled={
                  arrows.length >= MAX_ARROWS ||
                  !createArrow(coords.start, coords.end)
                }
                onClick={() => add(createArrow(coords.start, coords.end))}
              >
                {c.add}
              </button>
            </details>
            <p>{c.limit}</p>
          </>
        )}
        <p className="sr-only" aria-live="polite">
          {announcement ? c[announcement] : ''}
        </p>
      </div>
      <div
        className="tactics-pitch"
        ref={pitchRef}
        aria-describedby={drawing ? hintId : 'tactics-instructions'}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            cancel()
            setDrawing(false)
          }
        }}
      >
        {children}
        <svg
          ref={overlay}
          className={['tactics-arrows', drawing && 'tactics-arrows--drawing']
            .filter(Boolean)
            .join(' ')}
          viewBox="0 0 68 105"
          preserveAspectRatio="none"
          aria-label={c.draw}
          tabIndex={drawing ? 0 : undefined}
          onPointerDown={(event) => {
            if (
              !drawing ||
              !event.isPrimary ||
              event.button !== 0 ||
              arrows.length >= MAX_ARROWS
            )
              return
            event.preventDefault()
            event.currentTarget.focus()
            const p = point(event)
            gesture.current = { pointer: event.pointerId, start: p, end: p }
            event.currentTarget.setPointerCapture(event.pointerId)
            setDraft({ start: p, end: p })
          }}
          onPointerMove={(event) => {
            const active = gesture.current
            if (!active || active.pointer !== event.pointerId) return
            active.end = point(event)
            setDraft({ start: active.start, end: active.end })
          }}
          onPointerUp={(event) => {
            const active = gesture.current
            if (!active || active.pointer !== event.pointerId) return
            const end = point(event)
            cancel()
            add(createArrow(active.start, end))
          }}
          onPointerCancel={cancel}
          onLostPointerCapture={cancel}
        >
          <defs>
            <marker
              id={marker}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M0 0L10 5L0 10Z" fill="#fff9ed" />
            </marker>
          </defs>
          {arrows.map((arrow, index) => (
            <g
              key={arrow.id}
              role="button"
              tabIndex={0}
              aria-label={`${c.arrow} ${index + 1}`}
              aria-pressed={selected === arrow.id}
              onClick={() => setSelected(arrow.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  setSelected(arrow.id)
                }
                if (event.key === 'Delete' || event.key === 'Backspace') {
                  event.preventDefault()
                  commit(
                    arrows.filter((item) => item.id !== arrow.id),
                    null,
                  )
                  setAnnouncement('removed')
                }
              }}
            >
              <line
                className="tactics-arrow-hit"
                x1={arrow.start.x * 0.68}
                y1={arrow.start.y * 1.05}
                x2={arrow.end.x * 0.68}
                y2={arrow.end.y * 1.05}
              />
              <line
                className={[
                  'tactics-arrow-line',
                  selected === arrow.id && 'tactics-arrow-line--selected',
                ]
                  .filter(Boolean)
                  .join(' ')}
                x1={arrow.start.x * 0.68}
                y1={arrow.start.y * 1.05}
                x2={arrow.end.x * 0.68}
                y2={arrow.end.y * 1.05}
                markerEnd={`url(#${marker})`}
              />
            </g>
          ))}
          {draft && (
            <line
              className="tactics-arrow-line tactics-arrow-draft"
              x1={draft.start.x * 0.68}
              y1={draft.start.y * 1.05}
              x2={draft.end.x * 0.68}
              y2={draft.end.y * 1.05}
              markerEnd={`url(#${marker})`}
            />
          )}
        </svg>
      </div>
    </>
  )
}
