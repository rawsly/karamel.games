import { useEffect, useRef, useState } from 'react'
import type { Language } from '../../i18n/language'
import type { Player, Formation } from './tactics'
import type { Squad, SquadPlayer } from './squads'
import { PlayerSearch } from './PlayerSearch'
import { PlayerPortrait } from './PlayerPortrait'
import { squadCopy } from './squadCopy'
import { slotRole, squadRole, sortedSquad } from './roster'
export function PlayerPicker({
  language,
  label,
  player,
  formation,
  squad,
  players,
  onSelect,
  onClose,
  onCustomSelect,
}: Readonly<{
  language: Language
  label: string
  player: Player
  formation: Formation
  squad: Squad | null
  players: readonly Player[]
  onCustomSelect: (member: SquadPlayer) => void
  onSelect: (id: number) => void
  onClose: () => void
}>) {
  const copy = squadCopy[language]
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const [global, setGlobal] = useState(false)
  const normalize = (value: string) =>
    value.toLocaleLowerCase(language).normalize('NFD').replace(/\p{M}/gu, '')
  const members = sortedSquad(squad?.players ?? []).filter((member) =>
    normalize(member.name).includes(normalize(query.trim())),
  )
  function renderPlayers(candidates: SquadPlayer[], custom = false) {
    return (
      <ul className="tactics-club-results">
        {candidates.map((member) => {
          const used = players.some(
            (candidate) =>
              candidate.team === player.team &&
              candidate.id !== player.id &&
              candidate.squadId === member.id,
          )
          return (
            <li key={member.id}>
              <button
                type="button"
                aria-pressed={player.squadId === member.id}
                disabled={used}
                onClick={() => {
                  if (custom) onCustomSelect(member)
                  else onSelect(member.id)
                  onClose()
                }}
              >
                <PlayerPortrait
                  photo={member.photo}
                  name={member.name}
                  number={member.number}
                />
                <span>
                  {member.name}
                  {member.position ? ' · ' + member.position : ''}
                  {member.number ? ' · #' + member.number : ''}
                  {used ? ' · ' + copy.used : ''}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    )
  }
  const role = slotRole(player.number, formation)
  const suitable = members.filter(
    (member) => squadRole(member.position) === role,
  )
  const others = members.filter((member) => squadRole(member.position) !== role)
  useEffect(() => {
    const opener = document.activeElement
    const element = dialog.current!
    element.showModal()
    return () => {
      element.close()
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
    }
  }, [])
  return (
    <dialog
      ref={dialog}
      className="tactics-panel tactics-search-dialog tactics-player-dialog"
      aria-label={`${label} · ${copy.choosePlayer}`}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          onClose()
          return
        }
        if (event.key !== 'Tab') return
        const controls = event.currentTarget.querySelectorAll<HTMLElement>(
          'button:not(:disabled), input:not(:disabled)',
        )
        const first = controls[0],
          last = controls[controls.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
      }}
    >
      <div className="tactics-search-header">
        <div>
          <p className="tactics-kicker">{label}</p>
          <h2>{copy.choosePlayer}</h2>
        </div>
        <button
          type="button"
          className="tactics-dialog-close"
          aria-label={copy.closePlayer}
          onClick={onClose}
        >
          ×
        </button>
      </div>
      <div className="tactics-player-modes" aria-label={copy.choosePlayer}>
        <button
          type="button"
          aria-pressed={!global}
          onClick={() => setGlobal(false)}
        >
          {copy.squadPlayers}
        </button>
        <button
          type="button"
          aria-pressed={global}
          onClick={() => setGlobal(true)}
        >
          {copy.allPlayers}
        </button>
      </div>
      {global ? (
        <PlayerSearch
          language={language}
          renderPlayers={(members) => renderPlayers(members, true)}
        />
      ) : (
        <>
          <label htmlFor="tactics-squad-filter">{copy.filterPlayers}</label>
          <input
            id="tactics-squad-filter"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <div className="tactics-player-results">
            <p className="tactics-hint">{copy.suggestion}</p>
            {!squad?.players.length && (
              <p role="status" className="tactics-hint">
                {copy.chooseTeamFirst}
              </p>
            )}
            {!!squad?.players.length && !members.length && (
              <p role="status">{copy.noMatches}</p>
            )}
            {[
              { heading: copy.suitable, candidates: suitable },
              { heading: copy.otherPlayers, candidates: others },
            ].map(
              ({ heading, candidates }) =>
                candidates.length > 0 && (
                  <section key={heading} className="tactics-player-group">
                    <h3>{heading}</h3>
                    {renderPlayers(candidates)}
                  </section>
                ),
            )}
          </div>
        </>
      )}
    </dialog>
  )
}
