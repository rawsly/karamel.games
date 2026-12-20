import { useState } from 'react'
import type { TableState } from '../../shared/tombala'
import { TicketPreview } from './PlayerSidebar'

export function Spectator({
  players,
  tr,
}: {
  players: TableState['players']
  tr: boolean
}) {
  const [id, setId] = useState('')
  const live = players.filter((p) => p.tickets.some((t) => !t.missed))
  const player = live.find((p) => p.id === id) ?? live[0]
  if (!player) return null
  const current = live.indexOf(player)
  function cycle(delta: number) {
    setId(live[(current + delta + live.length) % live.length].id)
  }
  return (
    <section className="tb-spectate">
      <nav aria-label={tr ? 'İzlenen oyuncu' : 'Watching'}>
        <button
          aria-keyshortcuts="ArrowLeft"
          aria-label={tr ? 'Önceki oyuncu' : 'Previous player'}
          disabled={live.length < 2}
          onClick={() => cycle(-1)}
        >
          ←
        </button>
        <div>
          <output>{player.name}</output>
          <small>
            {current + 1} / {live.length} · 🪙 {player.balance} Karamelira
          </small>
        </div>
        <button
          aria-keyshortcuts="ArrowRight"
          aria-label={tr ? 'Sonraki oyuncu' : 'Next player'}
          disabled={live.length < 2}
          onClick={() => cycle(1)}
        >
          →
        </button>
      </nav>
      <div>
        {player.tickets
          .filter((t) => !t.missed)
          .map((ticket) => (
            <TicketPreview key={ticket.slot} ticket={ticket} tr={tr} />
          ))}
      </div>
    </section>
  )
}
