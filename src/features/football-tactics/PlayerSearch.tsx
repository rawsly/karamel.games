import { useEffect, useRef, useState } from 'react'
import type { Language } from '../../i18n/language'
import type { SquadPlayer } from './squads'
import { parsePlayerSearch, requestSquadData, SquadError } from './squads'
import { squadCopy } from './squadCopy'
export function PlayerSearch({
  language,
  renderPlayers,
}: Readonly<{
  language: Language
  renderPlayers: (players: SquadPlayer[]) => React.ReactNode
}>) {
  const copy = squadCopy[language]
  const [query, setQuery] = useState('')
  const [result, setResult] = useState<ReturnType<
    typeof parsePlayerSearch
  > | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const controller = useRef<AbortController | null>(null)
  useEffect(() => () => controller.current?.abort(), [])
  async function search(page = 1) {
    const value = query.trim().normalize('NFKC')
    if (value.length < 4 || value.length > 60) return
    controller.current?.abort()
    const active = new AbortController()
    controller.current = active
    setLoading(true)
    setError('')
    try {
      const data = parsePlayerSearch(
        await requestSquadData(
          `/api/football/players?${new URLSearchParams({ search: value, page: String(page) })}`,
          active.signal,
        ),
      )
      if (active.signal.aborted) return
      if (data.page !== page) throw new SquadError('upstream_failed')
      setResult((previous) => ({
        ...data,
        players:
          page === 1
            ? data.players
            : [...(previous?.players ?? []), ...data.players].filter(
                (p, i, all) =>
                  all.findIndex((other) => other.id === p.id) === i,
              ),
      }))
    } catch (failure) {
      if (!active.signal.aborted)
        setError(
          copy.errors[
            failure instanceof SquadError && failure.code in copy.errors
              ? (failure.code as keyof typeof copy.errors)
              : 'upstream_failed'
          ],
        )
    } finally {
      if (!active.signal.aborted) setLoading(false)
    }
  }
  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          void search()
        }}
        className="tactics-player-search-form"
      >
        <label htmlFor="tactics-player-surname">{copy.surname}</label>
        <input
          id="tactics-player-surname"
          type="search"
          value={query}
          maxLength={60}
          aria-describedby="tactics-player-search-hint"
          onChange={(event) => {
            controller.current?.abort()
            setQuery(event.target.value)
            setResult(null)
            setError('')
            setLoading(false)
          }}
        />
        <p id="tactics-player-search-hint" className="tactics-hint">
          {copy.playerSearchHint}
        </p>
        <button type="submit" disabled={loading || query.trim().length < 4}>
          {copy.playerSearch}
        </button>
      </form>
      <div className="tactics-player-results" aria-busy={loading}>
        {loading && <p role="status">{copy.loading}</p>}
        {error && <p role="alert">{error}</p>}
        {result && (
          <>
            <p className="tactics-hint">
              {result.stale
                ? copy.olderPlayers
                : result.cached
                  ? copy.savedPlayers
                  : copy.fetched}{' '}
              · {new Date(result.fetchedAt).toLocaleString(language)}
            </p>
            {!result.players.length && <p role="status">{copy.noMatches}</p>}
            {renderPlayers(result.players)}
            {result.hasMore && (
              <button
                type="button"
                disabled={loading}
                onClick={() => void search(result.page + 1)}
              >
                {copy.morePlayers}
              </button>
            )}
          </>
        )}
      </div>
    </>
  )
}
