import { useEffect, useId, useRef, useState } from 'react'
import type { Language } from '../../i18n/language'
import { squadCopy } from './squadCopy'
import { CountryFlag } from './CountryFlag'
import {
  parseClubs,
  parseSquad,
  requestSquadData,
  SquadError,
  type Club,
  type Squad,
} from './squads'

type Task =
  | { kind: 'search'; query: string; wider?: boolean }
  | { kind: 'squad'; id: number }
export function TeamSearchDialog({
  language,
  label,
  onLoad,
  onClose,
}: Readonly<{
  language: Language
  label: string
  onLoad: (squad: Squad) => void
  onClose: () => void
}>) {
  const copy = squadCopy[language]
  const inputId = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const controller = useRef<AbortController | null>(null)
  const pending = useRef<string | null>(null)
  const searches = useRef(new Map<string, { clubs: Club[]; local: boolean }>())
  const last = useRef<Task | null>(null)
  const [query, setQuery] = useState('')
  const [clubs, setClubs] = useState<Club[] | null>(null)
  const [local, setLocal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<keyof typeof copy.errors | null>(null)
  function clearTimer() {
    if (timer.current !== null) clearTimeout(timer.current)
    timer.current = null
  }
  useEffect(() => {
    const opener = document.activeElement
    const element = dialog.current!
    element.showModal()
    input.current?.focus()
    return () => {
      if (timer.current !== null) clearTimeout(timer.current)
      controller.current?.abort()
      element.close()
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
    }
  }, [])
  async function run(task: Task, retry = false) {
    clearTimer()
    const path =
      task.kind === 'search'
        ? `/api/football/teams?search=${encodeURIComponent(task.query.trim())}${task.wider ? '&scope=provider' : ''}`
        : `/api/football/squad?team=${task.id}`
    if (pending.current === path) return
    controller.current?.abort()
    last.current = task
    setError(null)
    if (task.kind === 'search' && !retry) {
      const saved = searches.current.get(path)
      if (saved) {
        setClubs(saved.clubs)
        setLocal(saved.local)
        setLoading(false)
        pending.current = null
        return
      }
    }
    const active = new AbortController()
    controller.current = active
    pending.current = path
    setLoading(true)
    try {
      const data = await requestSquadData(
        path,
        AbortSignal.any([active.signal, AbortSignal.timeout(15000)]),
      )
      if (active.signal.aborted) return
      if (task.kind === 'search') {
        const result = {
          clubs: parseClubs(data),
          local:
            !!data &&
            typeof data === 'object' &&
            'local' in data &&
            data.local === true,
        }
        if (searches.current.size >= 20)
          searches.current.delete(searches.current.keys().next().value!)
        searches.current.set(path, result)
        setClubs(result.clubs)
        setLocal(result.local)
      } else {
        const result = parseSquad(data)
        if (result.team && result.team.id !== task.id)
          throw new SquadError('upstream_failed')
        const club = clubs?.find((club) => club.id === task.id)
        onLoad({
          ...result,
          team: result.team ? { ...club, ...result.team } : null,
        })
        onClose()
      }
    } catch (failure) {
      if (active.signal.aborted) return
      const code =
        failure instanceof SquadError ? failure.code : 'upstream_failed'
      setError(
        code === 'unavailable' || code === 'rate_limited'
          ? code
          : 'upstream_failed',
      )
    } finally {
      if (!active.signal.aborted) {
        setLoading(false)
        pending.current = null
      }
    }
  }
  function changeQuery(value: string) {
    clearTimer()
    controller.current?.abort()
    pending.current = null
    setQuery(value)
    setClubs(null)
    setLocal(false)
    setError(null)
    setLoading(false)
    const next = value.trim()
    if (next.length >= 3)
      timer.current = setTimeout(
        () => void run({ kind: 'search', query: next }),
        600,
      )
  }
  return (
    <dialog
      ref={dialog}
      className="tactics-panel tactics-search-dialog"
      aria-label={`${label} ${copy.searchLabel}`}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onKeyDown={(event) => {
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
          <p className="tactics-kicker">
            {label} {copy.squad}
          </p>
          <h2>{copy.choose}</h2>
        </div>
        <button
          type="button"
          className="tactics-dialog-close"
          onClick={onClose}
          aria-label={copy.close}
        >
          ×
        </button>
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (query.trim().length >= 3)
            void run({ kind: 'search', query: query.trim() })
        }}
      >
        <label htmlFor={inputId}>{copy.searchLabel}</label>
        <input
          ref={input}
          id={inputId}
          type="search"
          minLength={3}
          maxLength={60}
          value={query}
          onChange={(event) => changeQuery(event.target.value)}
          aria-describedby={`${inputId}-hint`}
          autoComplete="off"
        />
        <p className="tactics-hint" id={`${inputId}-hint`}>
          {copy.searchHint}
        </p>
      </form>
      <div className="tactics-search-results" aria-busy={loading}>
        {loading && <p role="status">{copy.loading}</p>}
        {error && (
          <div role="alert">
            <p>{copy.errors[error]}</p>
            <button
              type="button"
              className="tactics-reset"
              disabled={loading}
              onClick={() => {
                if (last.current) void run(last.current, true)
              }}
            >
              {copy.retry}
            </button>
          </div>
        )}
        {clubs?.length === 0 && !loading && <p role="status">{copy.noTeams}</p>}
        {clubs && clubs.length > 0 && (
          <>
            <p role="status" className="tactics-hint">
              {local ? copy.local : copy.selectTeam}
            </p>
            <ul className="tactics-club-results">
              {clubs.map((club) => (
                <li key={club.id}>
                  <button
                    type="button"
                    disabled={loading}
                    aria-label={`${club.name}${club.country ? ' · ' + club.country : ''}`}
                    onClick={() => void run({ kind: 'squad', id: club.id })}
                  >
                    {club.logo && (
                      <img
                        className="tactics-team-crest"
                        src={club.logo}
                        alt=""
                        referrerPolicy="no-referrer"
                        onError={(event) => {
                          event.currentTarget.hidden = true
                        }}
                      />
                    )}
                    <span className="tactics-club-name">{club.name}</span>
                    {club.country && (
                      <span className="tactics-club-country">
                        <CountryFlag country={club.country} />
                        <span className="tactics-club-country-name">
                          {club.country}
                        </span>
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        {clubs && (
          <button
            type="button"
            className="tactics-reset tactics-search-more"
            disabled={loading}
            onClick={() =>
              void run({ kind: 'search', query: query.trim(), wider: true })
            }
          >
            {copy.more}
          </button>
        )}
      </div>
      <p className="tactics-hint">{copy.change}</p>
    </dialog>
  )
}
