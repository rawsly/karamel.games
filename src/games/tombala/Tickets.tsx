import { ticketColor } from './ticketColor'
import { useEffect, useRef, useState } from 'react'
import type { TableState } from '../../shared/tombala'

type Props = {
  state: TableState
  tr: boolean
  mark: (index: number, number: number) => void
}
function Ticket({ state, tr, mark, index }: { index: number } & Props) {
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)
  const card = useRef<HTMLDivElement>(null)
  const missed = state.missed[index]
  const [nickname, setNickname] = useState('')
  const [gone, setGone] = useState(false)
  useEffect(() => {
    if (!missed) return
    const timer = setTimeout(
      () => setGone(true),
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 720,
    )
    return () => clearTimeout(timer)
  }, [missed])
  if (gone) return null
  const name = (tr ? 'Kart ' : 'Card ') + (index + 1)
  function move(x: number, y: number) {
    const el = card.current!
    const area = el.parentElement!
    const left = Math.min(
      area.clientWidth - el.offsetWidth,
      Math.max(0, el.offsetLeft + x),
    )
    const top = Math.min(
      area.clientHeight - el.offsetHeight,
      Math.max(0, el.offsetTop + y),
    )
    el.style.transform =
      'translate(' +
      (left - el.offsetLeft) +
      'px,' +
      (top - el.offsetTop) +
      'px)'
  }
  function offset() {
    const el = card.current!
    const rect = el.getBoundingClientRect()
    const parent = el.parentElement!.getBoundingClientRect()
    return {
      x: rect.left - parent.left - el.offsetLeft,
      y: rect.top - parent.top - el.offsetTop,
    }
  }
  return (
    <div
      ref={card}
      className="tb-ticket"
      style={ticketColor(state.cardSlots[index])}
      role="group"
      aria-label={nickname.trim() || name}
      data-missed={missed}
      onPointerDown={() => {
        const el = card.current!
        for (const other of el.parentElement!.children)
          other.removeAttribute('data-front')
        el.setAttribute('data-front', '')
      }}
    >
      {missed ? (
        <div className="tb-rip" aria-hidden="true">
          {['left', 'right'].map((side) => (
            <div key={side} className={'tb-piece tb-piece-' + side}>
              <strong>{nickname.trim() || name}</strong>
              {state.cards[index].flat().map((n, j) => (
                <span className={n ? 'number' : ''} key={j}>
                  {n || null}
                </span>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <>
          <button
            className="tb-handle"
            aria-label={(tr ? 'Kartı taşı ' : 'Move card ') + (index + 1)}
            onPointerDown={(e) => {
              if (e.button !== 0) return
              const pos = offset()
              drag.current = {
                id: e.pointerId,
                x: e.clientX - pos.x,
                y: e.clientY - pos.y,
              }
              e.currentTarget.setPointerCapture(e.pointerId)
            }}
            onLostPointerCapture={() => {
              drag.current = null
            }}
            onPointerMove={(e) => {
              const d = drag.current
              if (d?.id === e.pointerId) move(e.clientX - d.x, e.clientY - d.y)
            }}
            onKeyDown={(e) => {
              const steps: Record<string, number[]> = {
                ArrowUp: [0, -16],
                ArrowDown: [0, 16],
                ArrowLeft: [-16, 0],
                ArrowRight: [16, 0],
              }
              const step = steps[e.key]
              if (step) {
                e.preventDefault()
                const pos = offset()
                move(pos.x + step[0], pos.y + step[1])
              }
            }}
          >
            <span aria-hidden="true">⠿</span>
          </button>
          <input
            className="tb-name"
            aria-label={tr ? index + 1 + '. kartın adı' : name + ' name'}
            placeholder={name}
            value={nickname}
            maxLength={24}
            autoComplete="off"
            onChange={(e) => setNickname(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing)
                e.currentTarget.blur()
            }}
          />
          {state.cards[index].flat().map((n, j) => {
            if (!n) return <span key={j} />
            const marked = state.marks[index].includes(n)
            return (
              <button
                className="number"
                key={j}
                aria-pressed={marked}
                disabled={
                  missed ||
                  state.rules.autoMark ||
                  marked ||
                  state.phase !== 'draw' ||
                  !state.called.length
                }
                onClick={() => mark(index, n)}
              >
                {marked ? <s>{n}</s> : n}
              </button>
            )
          })}
        </>
      )}
    </div>
  )
}
export function Tickets(props: Props) {
  const area = useRef<HTMLDivElement>(null)
  function reset() {
    for (const el of area.current?.querySelectorAll<HTMLElement>(
      '.tb-ticket',
    ) ?? [])
      el.style.removeProperty('transform')
  }
  useEffect(() => {
    const observer = new ResizeObserver(reset)
    if (area.current) observer.observe(area.current)
    return () => observer.disconnect()
  }, [])
  return (
    <>
      <div ref={area} className="tb-tickets">
        {props.state.cards.map((_, index) => (
          <Ticket key={index} index={index} {...props} />
        ))}
      </div>
      {props.state.missed.some(Boolean) && (
        <span role="status" className="mr-3">
          {props.tr ? 'Elenen kartlar' : 'Cards out'} ·{' '}
          {props.state.missed.filter(Boolean).length}
        </span>
      )}
      {!props.state.missed.every(Boolean) && (
        <button aria-keyshortcuts="R" className="tb-reset" onClick={reset}>
          {props.tr ? 'Kartları hizala' : 'Reset cards'}
        </button>
      )}
    </>
  )
}
