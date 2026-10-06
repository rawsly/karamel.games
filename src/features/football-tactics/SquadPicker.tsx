import { useState } from 'react'
import type { Language } from '../../i18n/language'
import { squadCopy } from './squadCopy'
import type { Squad } from './squads'
import { TeamSearchDialog } from './TeamSearchDialog'

export function SquadPicker({
  language,
  label,
  squad,
  onLoad,
}: Readonly<{
  language: Language
  label: string
  squad: Squad | null
  onLoad: (squad: Squad) => void
}>) {
  const copy = squadCopy[language]
  const [open, setOpen] = useState(false)
  return (
    <section
      className="tactics-panel tactics-squad"
      aria-label={`${label} ${copy.squad}`}
    >
      <h2>
        {label} {copy.squad}
      </h2>
      <button
        type="button"
        className="tactics-reset tactics-choose-team"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        {squad?.team ? copy.changeTeam : copy.choose}
      </button>
      {squad && (
        <div className="tactics-squad-result">
          {squad.team && <h3>{squad.team.name}</h3>}
          <p>
            {squad.players.length} {copy.players}
          </p>
          <p className="tactics-hint">
            {copy.fetched}:{' '}
            <time dateTime={squad.fetchedAt}>
              {new Date(squad.fetchedAt).toLocaleString(
                language === 'tr' ? 'tr-TR' : 'en-GB',
              )}
            </time>
          </p>
          {squad.stale ? (
            <p role="status" className="tactics-hint">
              {copy.stale}
            </p>
          ) : (
            squad.cached && <p className="tactics-hint">{copy.cached}</p>
          )}
          <a
            href="https://www.api-football.com/"
            target="_blank"
            rel="noreferrer"
          >
            API-Football
          </a>
          {squad.players.length === 0 && <p role="status">{copy.noPlayers}</p>}
          <p className="tactics-hint">{copy.registered}</p>
        </div>
      )}

      {!squad && <p className="tactics-hint">{copy.change}</p>}
      {open && (
        <TeamSearchDialog
          language={language}
          label={label}
          onLoad={onLoad}
          onClose={() => setOpen(false)}
        />
      )}
    </section>
  )
}
