import { useRef, useState, type PointerEvent } from 'react'
import { DragPlayerPreview } from './DragPlayerPreview'
import { PlayerPortrait } from './PlayerPortrait'
import type { Language } from '../../i18n/language'
import type { SquadPlayer } from './squads'
import type { Team } from './tactics'
import type { RailSelection } from './railAssignment'
import { sortedSquad } from './roster'

import { railCopy } from './railCopy'

export function SquadRail({
  language,
  team,
  label,
  members,
  used,
  selected,
  onChoose,
  onDrop,
  onHover,
  dropActive = false,
}: Readonly<{
  language: Language
  team: Team
  label: string
  members: readonly SquadPlayer[] | null
  used: readonly number[]
  selected: RailSelection | null
  onChoose: (selection: RailSelection | null) => void
  onDrop: (target: string, selection: RailSelection) => void
  onHover: (target: string | null) => void
  dropActive?: boolean
}>) {
  const c = railCopy[language]
  const [preview, setPreview] = useState<{
    name: string
    x: number
    y: number
  } | null>(null)
  const active = useRef<{
    pointer: number
    id: number
    x: number
    y: number
    moved: boolean
  } | null>(null)
  const suppressClick = useRef(false)
  const available = sortedSquad(members ?? []).filter(
    (member) => !used.includes(member.id),
  )
  function targetAt(event: PointerEvent<HTMLButtonElement>): string | null {
    const marker = document
      .elementsFromPoint(event.clientX, event.clientY)
      .map((element) => element.closest<HTMLElement>('.tactics-player'))
      .find((element) => element?.dataset.team === team)
    return marker?.dataset.slot ?? null
  }
  function finish(event: PointerEvent<HTMLButtonElement>, cancelled: boolean) {
    const gesture = active.current
    if (!gesture || gesture.pointer !== event.pointerId) return
    active.current = null
    setPreview(null)
    onHover(null)
    suppressClick.current = gesture.moved || cancelled
    if (!cancelled && gesture.moved) {
      const target = targetAt(event)
      if (target) onDrop(target, { team, id: gesture.id })
    }
    if (event.currentTarget.hasPointerCapture?.(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId)
  }
  return (
    <section
      className={`tactics-squad-rail tactics-squad-rail--${team}`}
      aria-label={`${label} ${c.title}`}
      data-team={team}
      data-return-target={dropActive || undefined}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          onChoose(null)
          onHover(null)
          active.current = null
          setPreview(null)
        }
      }}
    >
      <h3>{label}</h3>
      <p className="tactics-rail-hint">{c.title}</p>
      <p className="tactics-rail-hint">{c.hint}</p>
      {!members ? (
        <p className="tactics-rail-hint">{c.choose}</p>
      ) : !available.length ? (
        <p className="tactics-rail-hint">{c.empty}</p>
      ) : (
        <div className="tactics-rail-list">
          {available.map((member) => (
            <button
              key={member.id}
              type="button"
              aria-pressed={
                selected?.team === team && selected.id === member.id
              }
              onClick={(event) => {
                if (suppressClick.current && event.detail > 0) {
                  suppressClick.current = false
                  return
                }
                onChoose(
                  selected?.team === team && selected.id === member.id
                    ? null
                    : { team, id: member.id },
                )
              }}
              onPointerDown={(event) => {
                if (!event.isPrimary || event.button !== 0) return
                suppressClick.current = false
                active.current = {
                  pointer: event.pointerId,
                  id: member.id,
                  x: event.clientX,
                  y: event.clientY,
                  moved: false,
                }
                event.currentTarget.setPointerCapture?.(event.pointerId)
              }}
              onPointerMove={(event) => {
                const gesture = active.current
                if (!gesture || gesture.pointer !== event.pointerId) return
                gesture.moved ||=
                  Math.hypot(
                    event.clientX - gesture.x,
                    event.clientY - gesture.y,
                  ) > 6
                if (gesture.moved) {
                  event.preventDefault()
                  setPreview({
                    name: member.name,
                    x: event.clientX,
                    y: event.clientY,
                  })
                  onHover(targetAt(event))
                }
              }}
              onPointerUp={(event) => finish(event, false)}
              onPointerCancel={(event) => finish(event, true)}
              onLostPointerCapture={(event) => finish(event, true)}
            >
              <PlayerPortrait
                photo={member.photo}
                name={member.name}
                number={member.number}
              />
              <span>
                {member.name}
                <small>{member.position}</small>
              </span>
            </button>
          ))}
        </div>
      )}
      {preview && <DragPlayerPreview {...preview} />}
    </section>
  )
}
