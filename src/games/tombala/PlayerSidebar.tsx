import { useEffect, type RefObject } from 'react'
import type { TableState, WatchedTicket } from '../../shared/tombala'
import { ticketColor } from './ticketColor'

export function TicketPreview({
  ticket,
  tr,
}: {
  ticket: WatchedTicket
  tr: boolean
}) {
  const { numbers, marks, missed, slot } = ticket
  const lines = numbers.filter((row) =>
    row.every((n) => !n || marks.includes(n)),
  ).length
  const stages = tr
    ? ['Oyunda', 'Birinci çinko', 'İkinci çinko', 'Tombala!']
    : ['In play', '1 line', '2 lines', 'Bingo!']
  const status = missed ? (tr ? 'Elendi' : 'Eliminated') : stages[lines]
  return (
    <figure className="tb-watch-card" style={ticketColor(slot)}>
      <figcaption className="flex justify-between">
        <span>
          {tr ? 'Kart' : 'Card'} {slot + 1} · {marks.length}/15
        </span>
        <strong className={missed ? 'text-red-800' : 'text-emerald-800'}>
          {status}
        </strong>
      </figcaption>
      <div className="tb-watch-grid">
        {numbers.flat().map((n, i) =>
          n ? (
            <span className="tb-watch-number" key={i}>
              {marks.includes(n) ? (
                <mark aria-label={n + (tr ? ' işaretli' : ' marked')}>{n}</mark>
              ) : (
                n
              )}
            </span>
          ) : (
            <span key={i} />
          ),
        )}
      </div>
    </figure>
  )
}
export function PlayerSidebar({
  panel,
  state,
  you,
  tr,
}: {
  panel: RefObject<HTMLDialogElement | null>
  state: TableState
  you: string
  tr: boolean
}) {
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1200px)')
    const close = () => panel.current?.close()
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape' && desktop.matches) close()
    }
    desktop.addEventListener('change', close)
    window.addEventListener('keydown', escape)
    return () => {
      desktop.removeEventListener('change', close)
      window.removeEventListener('keydown', escape)
    }
  }, [panel])
  const title = tr ? 'Oyuncu kartları' : 'Player cards'
  return (
    <dialog
      ref={panel}
      id="tb-players"
      className="tb-sidebar"
      aria-label={title}
    >
      <div className="sticky top-0 z-10 flex items-center justify-between bg-[#ffefcb] px-4 py-2">
        <strong>
          {title} · {tr ? 'Tur' : 'Round'} {state.round}
        </strong>
        <button
          aria-label={tr ? 'Paneli kapat' : 'Close panel'}
          onClick={() => panel.current?.close()}
        >
          ✕
        </button>
      </div>
      {state.players
        .filter((p) => p.id !== you)
        .map((p) => (
          <section key={p.id} className="border-t border-amber-900/20 p-3">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <strong>{p.name}</strong>
              <span className="text-sm font-bold tabular-nums">
                🪙 {p.balance} Karamelira
              </span>
            </div>
            {p.tickets.map((ticket) => (
              <TicketPreview key={ticket.slot} ticket={ticket} tr={tr} />
            ))}
            {!p.count && (
              <small>
                {state.phase === 'shop'
                  ? tr
                    ? 'Kart seçiyor…'
                    : 'Choosing cards…'
                  : tr
                    ? 'Kart yok'
                    : 'No cards'}
              </small>
            )}
          </section>
        ))}
    </dialog>
  )
}
