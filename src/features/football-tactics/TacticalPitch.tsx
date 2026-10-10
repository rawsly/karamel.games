import {
  useId,
  useRef,
  useState,
  useEffect,
  useEffectEvent,
  type ReactNode,
  type RefObject,
  type PointerEvent,
  type KeyboardEvent,
} from 'react'
import type { Language } from '../../i18n/language'
import { ArrowHeads } from './ArrowHeads'
import { useArrowMetrics } from './useArrowMetrics'
import { attachedEnd, attachedStart } from './arrowOutline'
import { createPortal } from 'react-dom'
import {
  createArrow,
  translateArrow,
  resolveArrow,
  reshapeArrow,
  type ArrowPlayer,
  MAX_ARROWS,
  type Arrow,
  type Point,
} from './arrows'

const copy = {
  en: {
    move: 'Move players',
    toArrow: 'Switch to arrow mode',
    toPlayer: 'Switch to player mode',
    draw: 'Draw arrows',
    delete: 'Delete arrow',
    clear: 'Clear arrows',
    arrow: 'Arrow',
    start: 'Start',
    end: 'End',
    hint: 'Drag from start to end. Escape cancels and returns to moving players.',
    limit: 'Up to 30 arrows. Arrows stay until cleared or you leave this page.',
    help: 'How to use',
    added: 'Arrow added.',
    removed: 'Arrow deleted.',
    cleared: 'Arrows cleared.',
    undo: 'Undo arrow change',
    undone: 'Arrow change undone.',
    shortcuts: 'A: toggle arrows · Ctrl+Z / Cmd+Z: undo arrow change',
    editHint:
      'Select an arrow to edit it. Drag the line to move it, or drag an endpoint to reshape it. Arrow keys adjust the focused arrow or endpoint; Delete removes the selected arrow.',
    edited: 'Arrow updated.',
    stickyHint:
      'Start or finish on a player to attach an arrow. Attached ends follow the player. Drag an endpoint away to detach it; moving the whole arrow detaches both ends.',
  },
  tr: {
    move: 'Oyuncuları taşı',
    toArrow: 'Ok moduna geç',
    toPlayer: 'Oyuncu moduna geç',
    draw: 'Ok çiz',
    delete: 'Oku sil',
    clear: 'Okları temizle',
    arrow: 'Ok',
    start: 'Başlangıç',
    end: 'Bitiş',
    hint: 'Başlangıçtan bitişe sürükle. Escape çizimi iptal eder ve oyuncu taşımaya döner.',
    limit:
      'En fazla 30 ok. Oklar temizlenene veya sayfadan çıkılana kadar kalır.',
    help: 'Nasıl kullanılır?',
    added: 'Ok eklendi.',
    removed: 'Ok silindi.',
    cleared: 'Oklar temizlendi.',
    undo: 'Ok değişikliğini geri al',
    undone: 'Ok değişikliği geri alındı.',
    shortcuts:
      'A: ok çizimini aç/kapat · Ctrl+Z / Cmd+Z: ok değişikliğini geri al',
    editHint:
      'Düzenlemek için oku seç. Çizgiyi sürükleyerek taşı, uçlarını sürükleyerek şeklini değiştir. Ok tuşları odaklanan oku veya ucunu taşır; Delete seçili oku siler.',
    edited: 'Ok güncellendi.',
    stickyHint:
      'Oku oyuncunun üzerinde başlat veya bitir; o uç oyuncuya bağlanır ve oyuncuyu takip eder. Ucu dışarı sürüklemek bağlantıyı kaldırır; tüm oku taşımak iki ucu da ayırır.',
  },
} as const

export function TacticalPitch({
  language,
  pitchRef,
  children,
  players = [],
  toolbar,
  modeIndicator,
  horizontal = false,
}: Readonly<{
  language: Language
  pitchRef: RefObject<HTMLDivElement | null>
  children: ReactNode
  players?: readonly ArrowPlayer[]
  toolbar?: HTMLElement | null
  modeIndicator?: HTMLElement | null
  horizontal?: boolean
}>) {
  const c = copy[language],
    hintId = useId()
  const [drawing, setDrawing] = useState(false)
  const metrics = useArrowMetrics(pitchRef, horizontal)
  const [arrows, setArrows] = useState<(Arrow & { id: number })[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [history, setHistory] = useState<
    { arrows: (Arrow & { id: number })[]; selected: number | null }[]
  >([])
  const [draft, setDraft] = useState<Arrow | null>(null)
  const [editPreview, setEditPreview] = useState<{
    id: number
    arrow: Arrow
  } | null>(null)
  const edit = useRef<{
    id: number
    pointer: number
    origin: Point
    before: Arrow
    endpoint: 'start' | 'end' | null
  } | null>(null)
  const [announcement, setAnnouncement] = useState<
    'added' | 'removed' | 'cleared' | 'undone' | 'edited' | null
  >(null)
  const nextId = useRef(1)
  const gesture = useRef<{
    pointer: number
    start: Point
    end: Point
    startPlayer?: string
  } | null>(null)
  const overlay = useRef<SVGSVGElement>(null)
  function commit(next: (Arrow & { id: number })[], selection: number | null) {
    setHistory((current) => [...current.slice(-99), { arrows, selected }])
    setArrows(next)
    setSelected(selection)
  }
  function undo() {
    if (gesture.current || edit.current) {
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
    setSelected(null)
    setDrawing((current) => !current)
  }
  function clearArrows() {
    cancel()
    if (!arrows.length) return
    commit([], null)
    setAnnouncement('cleared')
  }
  const shortcut = useEffectEvent((event: globalThis.KeyboardEvent) => {
    const target = event.target
    if (
      event.defaultPrevented ||
      event.repeat ||
      (target instanceof Element &&
        target.closest(
          'input, textarea, select, [role="menu"], [contenteditable]:not([contenteditable="false"])',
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
      event.key.toLowerCase() === 'c' &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      event.preventDefault()
      clearArrows()
    }
    if (event.key === 'Escape' && drawing) {
      cancel()
      setSelected(null)
      setDrawing(false)
    }
    if (
      event.key.toLowerCase() === 'z' &&
      (event.ctrlKey || event.metaKey) &&
      !event.altKey &&
      !event.shiftKey &&
      (history.length || gesture.current || edit.current)
    ) {
      event.preventDefault()
      undo()
    }
    if (
      event.key === 'Delete' &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      selected !== null
    ) {
      event.preventDefault()
      cancel()
      remove()
    }
  })
  useEffect(() => {
    const listener = (event: globalThis.KeyboardEvent) => shortcut(event)
    document.addEventListener('keydown', listener)
    return () => document.removeEventListener('keydown', listener)
  }, [])
  function cancel() {
    const active = gesture.current ?? edit.current
    gesture.current = null
    edit.current = null
    setEditPreview(null)
    setDraft(null)
    if (active && overlay.current?.hasPointerCapture?.(active.pointer))
      overlay.current.releasePointerCapture?.(active.pointer)
  }
  function add(arrow: Arrow | null) {
    if (!arrow || arrows.length >= MAX_ARROWS) return
    const id = nextId.current++
    commit([...arrows, { ...arrow, id }], id)
    setAnnouncement('added')
  }
  function point(event: PointerEvent<SVGElement>): Point {
    const bounds = overlay.current!.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return { x: 0, y: 0 }
    return {
      x: Math.max(
        0,
        Math.min(
          100,
          (horizontal
            ? (event.clientY - bounds.top) / bounds.height
            : (event.clientX - bounds.left) / bounds.width) * 100,
        ),
      ),
      y: Math.max(
        0,
        Math.min(
          100,
          (horizontal
            ? 1 - (event.clientX - bounds.left) / bounds.width
            : (event.clientY - bounds.top) / bounds.height) * 100,
        ),
      ),
    }
  }
  function editedPoint(event: PointerEvent<SVGElement>): Arrow | null {
    const active = edit.current
    if (!active || active.pointer !== event.pointerId) return null
    const p = point(event)
    if (Math.hypot(p.x - active.origin.x, p.y - active.origin.y) < 0.25)
      return active.before
    return active.endpoint
      ? reshapeArrow(
          active.before,
          active.endpoint,
          snap(event).point,
          snap(event).player,
        )
      : translateArrow(
          active.before,
          p.x - active.origin.x,
          p.y - active.origin.y,
        )
  }
  function snap(event: PointerEvent<SVGElement>): {
    point: Point
    player?: string
  } {
    const marker = document
      .elementsFromPoint?.(event.clientX, event.clientY)
      .map((element) => element.closest<HTMLElement>('.tactics-player'))
      .find(Boolean)
    const player = players.find((player) => player.id === marker?.dataset.slot)
    return player
      ? { point: { x: player.x, y: player.y }, player: player.id }
      : { point: point(event) }
  }
  function updateArrow(id: number, next: Arrow) {
    commit(
      arrows.map((arrow) => (arrow.id === id ? { ...next, id } : arrow)),
      id,
    )
    setAnnouncement('edited')
  }
  function editKeys(
    event: KeyboardEvent<SVGElement>,
    id: number,
    arrow: Arrow,
    endpoint: 'start' | 'end' | null,
  ) {
    const delta: Record<string, Point> = {
      ArrowLeft: { x: -1, y: 0 },
      ArrowRight: { x: 1, y: 0 },
      ArrowUp: { x: 0, y: -1 },
      ArrowDown: { x: 0, y: 1 },
    }
    if (!delta[event.key] || event.ctrlKey || event.metaKey || event.altKey)
      return
    event.preventDefault()
    event.stopPropagation()
    const raw = delta[event.key]
    const d = horizontal ? { x: raw.y, y: -raw.x } : raw,
      step = event.shiftKey ? 5 : 1
    const p = endpoint
      ? { x: arrow[endpoint].x + d.x * step, y: arrow[endpoint].y + d.y * step }
      : null
    const next = p
      ? reshapeArrow(arrow, endpoint!, p)
      : translateArrow(arrow, d.x * step, d.y * step)
    if (next) updateArrow(id, next)
  }
  function remove() {
    commit(
      arrows.filter((arrow) => arrow.id !== selected),
      null,
    )
    setAnnouncement('removed')
  }
  const tools = (
    <div
      className="tactics-arrow-tools"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          cancel()
          setDrawing(false)
        }
      }}
    >
      {!modeIndicator && (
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
            aria-keyshortcuts="C"
            onClick={clearArrows}
          >
            {c.clear}
          </button>
        </div>
      )}
      <details className="tactics-arrow-help">
        <summary>{c.help}</summary>
        <p>{c.shortcuts}</p>
        <p>{c.editHint}</p>
        <p>{c.stickyHint}</p>
        <p id={hintId}>{c.hint}</p>
        <p>{c.limit}</p>
      </details>
      <p className="sr-only" aria-live="polite">
        {announcement ? c[announcement] : ''}
      </p>
    </div>
  )
  return (
    <>
      {modeIndicator &&
        createPortal(
          <>
            <button
              type="button"
              className="tactics-mode-indicator"
              data-mode={drawing ? 'draw' : 'move'}
              aria-pressed={drawing}
              aria-keyshortcuts="A"
              onClick={toggle}
              aria-live="polite"
            >
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {!drawing ? (
                  <path d="M4 20L20 4M11 4H20V13" />
                ) : (
                  <path d="M12 3V21M3 12H21M8 7L12 3L16 7M8 17L12 21L16 17M7 8L3 12L7 16M17 8L21 12L17 16" />
                )}
              </svg>
              {drawing ? c.toPlayer : c.toArrow}
            </button>
            <kbd className="tactics-mode-shortcut">A</kbd>
            {horizontal && (
              <button
                type="button"
                className="tactics-clear-arrows"
                aria-keyshortcuts="C"
                disabled={!arrows.length && !draft}
                onClick={clearArrows}
              >
                {c.clear}
                <span aria-hidden="true"> · C</span>
              </button>
            )}
          </>,
          modeIndicator,
        )}
      {toolbar ? createPortal(tools, toolbar) : tools}
      <div
        className="tactics-pitch"
        ref={pitchRef}
        aria-describedby={drawing ? hintId : 'tactics-instructions'}
        onPointerDownCapture={(event) => {
          if (
            !drawing &&
            event.target instanceof Element &&
            event.target.closest('.tactics-player')
          )
            setSelected(null)
        }}
        onFocusCapture={(event) => {
          if (
            event.target instanceof Element &&
            event.target.closest('.tactics-player')
          )
            setSelected(null)
        }}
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
            const hit = snap(event),
              p = hit.point
            gesture.current = {
              pointer: event.pointerId,
              start: p,
              end: p,
              startPlayer: hit.player,
            }
            event.currentTarget.setPointerCapture?.(event.pointerId)
            setDraft({ start: p, end: p })
          }}
          onPointerMove={(event) => {
            const next = editedPoint(event)
            if (next && edit.current) {
              setEditPreview({ id: edit.current.id, arrow: next })
              return
            }
            const active = gesture.current
            if (!active || active.pointer !== event.pointerId) return
            active.end = snap(event).point
            setDraft({ start: active.start, end: active.end })
          }}
          onPointerUp={(event) => {
            if (edit.current?.pointer === event.pointerId) {
              const active = edit.current,
                next = editedPoint(event)
              cancel()
              if (
                next &&
                JSON.stringify(next) !== JSON.stringify(active.before)
              )
                updateArrow(active.id, next)
              return
            }
            const active = gesture.current
            if (!active || active.pointer !== event.pointerId) return
            const hit = snap(event),
              end = hit.point
            cancel()
            const arrow = createArrow(active.start, end)
            add(
              arrow
                ? {
                    ...arrow,
                    startPlayer: active.startPlayer,
                    endPlayer: hit.player,
                  }
                : null,
            )
          }}
          onPointerCancel={cancel}
          onLostPointerCapture={cancel}
        >
          {arrows.map((saved, index) => {
            const arrow =
              editPreview?.id === saved.id
                ? { ...editPreview.arrow, id: saved.id }
                : { ...resolveArrow(saved, players), id: saved.id }
            const end = attachedEnd(arrow, metrics)
            const start = attachedStart(arrow, metrics)
            return (
              <g
                key={arrow.id}
                role="button"
                tabIndex={0}
                aria-label={`${c.arrow} ${index + 1}`}
                aria-pressed={selected === arrow.id}
                onClick={() => setSelected(arrow.id)}
                onFocus={() => setSelected(arrow.id)}
                onPointerDown={(event) => {
                  if (drawing || !event.isPrimary || event.button !== 0) return
                  event.preventDefault()
                  event.stopPropagation()
                  const target = event.target as Element
                  const handle = target
                    .closest('[data-endpoint]')
                    ?.getAttribute('data-endpoint')
                  const endpoint =
                    handle === 'start' || handle === 'end' ? handle : null
                  if (endpoint)
                    (event.target as SVGElement).focus({ preventScroll: true })
                  else event.currentTarget.focus({ preventScroll: true })
                  setSelected(arrow.id)
                  edit.current = {
                    id: arrow.id,
                    pointer: event.pointerId,
                    origin: point(event),
                    before: {
                      start: arrow.start,
                      end: arrow.end,
                      startPlayer: arrow.startPlayer,
                      endPlayer: arrow.endPlayer,
                    },
                    endpoint,
                  }
                  overlay.current!.setPointerCapture?.(event.pointerId)
                }}
                onKeyDown={(event) => {
                  editKeys(event, arrow.id, arrow, null)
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
                  x1={start.x * 0.68}
                  y1={start.y * 1.05}
                  x2={end.x * 0.68}
                  y2={end.y * 1.05}
                />
                {!drawing &&
                  selected === arrow.id &&
                  (['start', 'end'] as const).map((endpoint) => {
                    const attached =
                      endpoint === 'start' ? arrow.startPlayer : arrow.endPlayer
                    const x =
                      arrow[endpoint].x * 0.68 +
                      (attached ? (arrow[endpoint].x > 85 ? -6 : 6) : 0)
                    return (
                      <g key={endpoint}>
                        <circle
                          key={endpoint}
                          className="tactics-arrow-handle"
                          data-attached={!!attached || undefined}
                          data-endpoint={endpoint}
                          cx={x}
                          cy={arrow[endpoint].y * 1.05}
                          r="1.8"
                          tabIndex={0}
                          role="button"
                          aria-label={`${c.arrow} ${index + 1} ${c[endpoint]}`}
                          onKeyDown={(event) =>
                            editKeys(event, arrow.id, arrow, endpoint)
                          }
                        />
                      </g>
                    )
                  })}
              </g>
            )
          })}
          {draft && (
            <line
              className="tactics-arrow-line tactics-arrow-draft"
              x1={attachedStart(draft, metrics).x * 0.68}
              y1={attachedStart(draft, metrics).y * 1.05}
              x2={attachedEnd(draft, metrics).x * 0.68}
              y2={attachedEnd(draft, metrics).y * 1.05}
            />
          )}
        </svg>
        <ArrowHeads
          metrics={metrics}
          scale={horizontal ? 0.65 : 1}
          arrows={arrows.map((saved) => ({
            ...(editPreview?.id === saved.id
              ? editPreview.arrow
              : resolveArrow(saved, players)),
            id: saved.id,
          }))}
          draft={draft}
          selected={selected}
        />
      </div>
    </>
  )
}
