import { useCallback, useEffect, useRef, useState } from 'react'
import type { Language } from '../../i18n/language'
import {
  DRAWING_CATEGORIES,
  type PublicDrawingRoom,
} from '../../../server/drawingSettings'
import { drawingCopy } from './copy'

export function PublicStudios({
  language,
  onPick,
}: {
  language: Language
  onPick: (room: string) => void
}) {
  const c = drawingCopy[language],
    socket = useRef<WebSocket | null>(null),
    timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [rooms, setRooms] = useState<PublicDrawingRoom[] | null>(null)
  const [languageFilter, setLanguageFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const filteredRooms = rooms?.filter(
    (room) =>
      (languageFilter === 'all' || room.language === languageFilter) &&
      (categoryFilter === 'all' || room.category === categoryFilter),
  )
  const [loading, setLoading] = useState(true),
    [failed, setFailed] = useState(false)
  const load = useCallback(() => {
    if (socket.current) return
    setLoading(true)
    setFailed(false)
    const url = new URL('/ws/drawing', window.location.href)
    url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
    try {
      const ws = new WebSocket(url)
      socket.current = ws
      const fail = () => {
        if (socket.current !== ws) return
        clearTimeout(timeout.current)
        socket.current = null
        ws.close()
        setLoading(false)
        setFailed(true)
      }
      timeout.current = setTimeout(fail, 8000)
      ws.onopen = () => ws.send(JSON.stringify({ type: 'list' }))
      ws.onerror = fail
      ws.onclose = () => {
        if (socket.current === ws) fail()
      }
      ws.onmessage = (event) => {
        if (
          socket.current !== ws ||
          typeof event.data !== 'string' ||
          event.data.length > 65536
        )
          return
        try {
          const value = JSON.parse(event.data) as {
            type: string
            rooms: PublicDrawingRoom[]
          }
          if (value.type !== 'rooms' || !Array.isArray(value.rooms)) {
            fail()
            return
          }
          clearTimeout(timeout.current)
          socket.current = null
          ws.close()
          setRooms(value.rooms.slice(0, 128))
          setLoading(false)
        } catch {
          fail()
        }
      }
    } catch {
      setFailed(true)
      setLoading(false)
    }
  }, [])
  useEffect(() => {
    const initial = setTimeout(load, 0)
    const refresh = () => {
      if (document.visibilityState === 'visible') load()
    }
    const timer = setInterval(refresh, 15000)
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearTimeout(initial)
      clearInterval(timer)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
      clearTimeout(timeout.current)
      const ws = socket.current
      socket.current = null
      ws?.close()
    }
  }, [load])
  return (
    <section className="pp-panel pp-public">
      <div className="pp-public-heading">
        <h2>{c.publicTitle}</h2>
        <button
          type="button"
          className="pp-button pp-secondary"
          disabled={loading}
          onClick={load}
        >
          {loading
            ? c.connecting
            : rooms === null
              ? c.findPublic
              : c.refreshPublic}
        </button>
      </div>
      <div className="pp-public-filters">
        <label>
          {c.filterLanguage}
          <select
            value={languageFilter}
            onChange={(event) => setLanguageFilter(event.target.value)}
          >
            <option value="all">{c.allLanguages}</option>
            <option value="en">English</option>
            <option value="tr">Türkçe</option>
          </select>
        </label>
        <label>
          {c.filterCategory}
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
          >
            <option value="all">{c.allCategories}</option>
            {DRAWING_CATEGORIES.map((category) => (
              <option key={category.id} value={category.id}>
                {category[language]}
              </option>
            ))}
          </select>
        </label>
        {(languageFilter !== 'all' || categoryFilter !== 'all') && (
          <button
            type="button"
            className="pp-button pp-secondary"
            onClick={() => {
              setLanguageFilter('all')
              setCategoryFilter('all')
            }}
          >
            {c.clearFilters}
          </button>
        )}
      </div>
      <p className="pp-small">{c.discoveryHelp}</p>
      {failed && <p role="alert">{c.unavailable}</p>}
      {rooms && (
        <p className="pp-small" role="status">
          {c.matchCount
            .replace('{shown}', String(filteredRooms?.length ?? 0))
            .replace('{total}', String(rooms.length))}
        </p>
      )}
      {rooms?.length === 0 && <p className="pp-small">{c.publicEmpty}</p>}
      {rooms && rooms.length > 0 && filteredRooms?.length === 0 && (
        <p className="pp-small" role="status">
          {c.noMatching}
        </p>
      )}
      {rooms && (
        <ul className="pp-public-list">
          {filteredRooms?.map((room) => (
            <li key={room.room}>
              <div>
                <strong>{room.host}</strong>
                <p>
                  {
                    DRAWING_CATEGORIES.find(
                      (cat) => cat.id === room.category,
                    )?.[language]
                  }{' '}
                  · {room.language === 'tr' ? 'Türkçe' : 'English'} ·{' '}
                  {room.players}/{room.maxPlayers} · {room.target} {c.score}
                </p>
                <small>{room.playing ? c.inProgress : c.waitingRoom}</small>
              </div>
              <button
                type="button"
                className="pp-button"
                aria-label={`${c.joinPublic} ${room.host}`}
                disabled={room.players >= room.maxPlayers}
                onClick={() => onPick(room.room)}
              >
                {c.joinPublic} →
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
