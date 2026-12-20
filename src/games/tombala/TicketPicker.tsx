import { ticketColor } from './ticketColor'
import { useState } from 'react'
import { type TicketShop, reserve, TICKET_COST } from '../../shared/tombala'

export function TicketPicker({
  shop,
  autoPick,
  balance,
  round,
  tr,
  send,
}: {
  autoPick: boolean
  balance: number
  round: number
  shop: TicketShop
  tr: boolean
  send: (type: 'pick' | 'release', option: string | null, count: number) => void
}) {
  const [quantity, setQuantity] = useState(0)
  const held = reserve(round)
  const budget = balance - held
  const count = shop.limit || quantity
  return (
    <>
      <div className="tb-quantities">
        {[1, 2, 3].map((n) => (
          <button
            key={n}
            disabled={TICKET_COST[n] > budget || (!!shop.limit && n !== count)}
            aria-pressed={count === n}
            onClick={() => (autoPick ? send('pick', null, n) : setQuantity(n))}
          >
            {n} {tr ? 'kart' : n === 1 ? 'card' : 'cards'} · {TICKET_COST[n]}{' '}
            Karamelira
          </button>
        ))}
      </div>
      <p className="text-sm font-bold">
        {tr
          ? `Bu tur için ${budget} Karamelira · Sonraki turlar için ${held} Karamelira ayrıldı.`
          : `${budget} Karamelira available this round · ${held} Karamelira reserved for future rounds.`}
      </p>
      {autoPick ? (
        <p>
          {tr
            ? 'Adedi seçtiğinde kartların otomatik dağıtılır. Süre dolarsa bir kart alırsın.'
            : 'Choose a quantity to receive random cards immediately. At timeout you get one card.'}
        </p>
      ) : (
        <>
          <p className="text-sm">
            {tr
              ? 'Son seçim satın almayı tamamlar. Süre dolarsa 10 Karamelira ile ilk seçtiğin kartı, seçim yapmadıysan rastgele bir kartı alırsın.'
              : 'Your last pick confirms the purchase. At timeout, you get your first pick or a random card for 10 Karamelira.'}
          </p>
          <p className="my-2 font-bold" role="status">
            {count
              ? (tr ? 'Seçilen' : 'Selected') +
                ' ' +
                shop.selected.length +
                ' / ' +
                count
              : tr
                ? 'Önce kart adedini seç.'
                : 'Choose how many cards to buy first.'}
          </p>
          <div className="tb-options">
            {shop.options.map(({ id, numbers, slot }, index) => {
              const picked = shop.selected.includes(id)
              return (
                <button
                  key={id}
                  className="tb-option"
                  style={ticketColor(slot)}
                  aria-pressed={picked}
                  disabled={!numbers || !count}
                  onClick={() => send(picked ? 'release' : 'pick', id, count)}
                >
                  <span className="tb-option-header">
                    {tr ? 'Kart' : 'Card'} {index + 1}{' '}
                    {picked
                      ? tr
                        ? '✓ Seçildi · Geri al'
                        : '✓ Selected · Undo'
                      : null}
                  </span>
                  {numbers ? (
                    <span className="tb-face">
                      {numbers.flat().map((n, i) => (
                        <span key={i}>{n || null}</span>
                      ))}
                    </span>
                  ) : (
                    <span className="tb-taken">{tr ? 'Alındı' : 'Taken'}</span>
                  )}
                </button>
              )
            })}
          </div>
        </>
      )}
    </>
  )
}
