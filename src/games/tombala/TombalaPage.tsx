import { WinterIllustration } from './WinterIllustration'
import { Welcome } from './Welcome'
import { RoomChat } from './RoomChat'
import { GameSettings } from './GameSettings'
import { Spectator } from './Spectator'
import { PlayerSidebar } from './PlayerSidebar'
import { TicketPicker } from './TicketPicker'
import { useGameSounds } from './useGameSounds'
import { Reactions } from './Reactions'
import { useTableKeys } from './useTableKeys'
import { VoiceChat } from './VoiceChat'
import { Tickets } from './Tickets'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Language } from '../../i18n/language'
import {
  TABLE_LIMIT,
  roomRules,
  MARK_WINDOW,
  MIX_MS,
  type TableState,
  type TableMessage,
} from '../../shared/tombala'
import './tombala.css'

type Props = { language: Language }
function Balls() {
  return (
    <div className="tb-balls" aria-hidden="true">
      <b>24</b>
      <b>90</b>
      <b>7</b>
    </div>
  )
}
export function TombalaTile({ language }: Props) {
  const tr = language === 'tr'
  return (
    <Link
      to="/tombala"
      className="rounded-[2rem] border-2 border-ink bg-[#ffddd4] shadow-[6px_7px_0_#2d1b29] focus-visible:ring-4"
    >
      <div>
        <strong>
          {tr ? '2–8 oyuncu · 10 tur' : '2–8 players · 10 rounds'}
        </strong>
        <h3 className="font-display font-black">Tombala</h3>
        <p>
          {tr
            ? 'Arkadaşlarınla veya botlarla yılbaşı tombalası oyna!'
            : 'New Year’s bingo with friends or bots. Fill your card to win the pot!'}
        </p>
        <span className="mt-5 inline-flex rounded-full bg-ink px-5 py-3 font-black text-white">
          {tr ? 'Tombala oyna' : 'Play Bingo'} →
        </span>
      </div>
      <div className="home-feature-art">
        <WinterIllustration />
      </div>
    </Link>
  )
}
function Countdown({ seconds }: { seconds: number }) {
  const [left, setLeft] = useState(seconds)
  useEffect(() => {
    const timer = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(timer)
  }, [])
  return <span>{left}s</span>
}
function Reminder({ tr, elapsed }: { tr: boolean; elapsed: number }) {
  const [passed, setPassed] = useState(elapsed >= 5000)
  useEffect(() => {
    const timer = setTimeout(() => setPassed(true), Math.max(0, 5000 - elapsed))
    return () => clearTimeout(timer)
  }, [elapsed])
  return (
    <span role="status">
      {passed
        ? tr
          ? '5 saniye geçti. Son üç sayıyı hâlâ işaretleyebilirsin.'
          : '5 seconds have passed. You can still mark the last three numbers.'
        : tr
          ? 'Son üç sayıyı kartlarında işaretleyebilirsin.'
          : 'You can mark the last three numbers.'}
    </span>
  )
}
function Avatar({
  player,
  tr,
}: {
  player: TableState['players'][number]
  tr: boolean
}) {
  const status =
    player.voice === 'speaking'
      ? tr
        ? 'Konuşuyor'
        : 'Speaking'
      : player.voice === 'muted'
        ? tr
          ? 'Mikrofon kapalı'
          : 'Microphone muted'
        : ''
  return (
    <div
      className="tb-avatar"
      data-voice={player.voice}
      role="img"
      aria-label={status ? player.name + ' · ' + status : player.name}
    >
      {player.bot ? '🤖' : Array.from(player.name)[0]}
      {player.voice === 'muted' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
        >
          <path d="M9 5a3 3 0 0 1 6 0v6M9 9v2a3 3 0 0 0 4.5 2.6M5 10v1a7 7 0 0 0 12 5M19 10v1q0 1-.3 2M12 18v4M9 22h6M2 2l20 20" />
        </svg>
      )}
    </div>
  )
}
function Opponents({
  players,
  you,
  tr,
}: {
  players: TableState['players']
  you: string
  tr: boolean
}) {
  return (
    <ul
      className="tb-seats"
      aria-label={
        tr ? 'Masadaki diğer oyuncular' : 'Other players at the table'
      }
    >
      {players
        .filter((p) => p.id !== you)
        .map((p) => (
          <li key={p.id} className="tb-seat">
            <Avatar player={p} tr={tr} />
            <strong>{p.name}</strong>
            <span className="tb-bank" aria-label={p.balance + ' Karamelira'}>
              🪙 {p.balance}
            </span>
            {p.id === players[0].id && (
              <small>{tr ? 'Yönetici' : 'Host'}</small>
            )}
            {p.count ? (
              <div
                className="tb-hand"
                role="img"
                aria-label={
                  tr
                    ? p.count + ' kapalı kart'
                    : p.count +
                      (p.count === 1 ? ' face-down card' : ' face-down cards')
                }
              >
                {Array.from({ length: p.count }, (_, i) => (
                  <span className="tb-back" key={i} />
                ))}
              </div>
            ) : (
              <small>{tr ? 'Kart seçiyor…' : 'Choosing cards…'}</small>
            )}
          </li>
        ))}
    </ul>
  )
}
export function TombalaPage({ language }: Props) {
  const tr = language === 'tr'
  const [room, setRoom] = useState(
    () => new URLSearchParams(location.search).get('room') ?? '',
  )
  const [draftRules, setDraftRules] = useState(() => roomRules())
  const [name, setName] = useState('')
  const [message, setMessage] = useState<TableMessage>()
  const mixing = message?.state.phase === 'mixing'
  const sounds = useGameSounds(mixing && !message?.state.paused)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const socket = useRef<WebSocket | null>(null)
  const root = useRef<HTMLElement>(null)
  useTableKeys(root)
  useEffect(
    () => () => {
      const ws = socket.current
      socket.current = null
      ws?.close()
    },
    [],
  )
  function connect() {
    sounds.activate()
    setBusy(true)
    setError('')
    const ws = new WebSocket(
      (location.protocol === 'https:' ? 'wss://' : 'ws://') +
        location.host +
        '/ws/tombala',
    )
    socket.current = ws
    ws.onopen = () =>
      ws.send(
        JSON.stringify({
          type: room.trim() ? 'join' : 'create',
          rules: room.trim() ? undefined : draftRules,
          room: room.trim().toLowerCase(),
          name,
          language,
        }),
      )
    let joined = false
    ws.onmessage = (e) => {
      if (socket.current !== ws) return
      if (typeof e.data !== 'string') return
      const data = JSON.parse(e.data) as
        | TableMessage
        | { type: 'voiceRoster' | 'voiceSignal' }
        | { type: 'error'; code: string }
      if (data.type === 'error') {
        setError(data.code)
        if (!joined) {
          socket.current = null
          ws.close()
          setBusy(false)
        }
        return
      }
      if (data.type !== 'state') return
      joined = true
      setBusy(false)
      setError('')
      setMessage(data)
    }
    ws.onclose = () => {
      if (socket.current !== ws) return
      setMessage(undefined)
      setError('closed')
      setBusy(false)
    }
  }
  const state = message?.state
  const me = state?.players.find((p) => p.id === message?.you)
  const host = state?.players[0].id === message?.you
  const caller = state?.players.find((p) => p.id === state.caller)
  const manageBots =
    host && (state?.phase === 'lobby' || state?.phase === 'finished')
  const settings = (
    <GameSettings
      tr={tr}
      rules={state?.rules ?? draftRules}
      editable={state ? manageBots : !busy && !room.trim()}
      enabled={sounds.enabled}
      toggle={sounds.toggle}
      update={(key, enabled) => {
        if (!state)
          setDraftRules((previous) => ({ ...previous, [key]: enabled }))
        else if (manageBots)
          socket.current?.send(
            JSON.stringify({ type: 'configure', key, enabled }),
          )
      }}
    />
  )
  const panel = useRef<HTMLDialogElement>(null)
  const atTable = state && state.phase !== 'lobby'
  const ranking = state
    ? [...state.players].sort((a, b) => b.balance - a.balance)
    : []
  const invite = location.origin + '/tombala?room=' + message?.room
  const errors: Record<string, string> = tr
    ? {
        closed: 'Bağlantı kesildi.',
        missing: 'Oda bulunamadı.',
        playing: 'Oyun başladı.',
        full: 'Oda dolu.',
        unavailable: 'Kart artık uygun değil. Başka bir kart seç.',
        action: 'Bu işlem artık yapılamıyor.',
        mark: 'Kartında yalnızca son üç sayıdan birini işaretleyebilirsin.',
      }
    : {
        closed: 'Connection lost.',
        missing: 'Room not found.',
        playing: 'Match already started.',
        full: 'Room full.',
        unavailable: 'Card unavailable. Choose another card.',
        action: 'That action is no longer available.',
        mark: 'Only the last three numbers can be marked on your card.',
      }
  return (
    <main
      ref={root}
      className={
        atTable
          ? 'tb tb-active mx-auto w-full flex-1 px-3 py-4 text-ink sm:px-6'
          : 'tb mx-auto max-w-5xl flex-1 px-4 py-3 text-ink sm:py-6'
      }
    >
      {!atTable && (
        <div className="mb-2 flex items-center justify-between gap-2 sm:mb-5">
          <h1 className="font-display text-4xl font-black">Tombala</h1>
          {state ? (
            settings
          ) : (
            <strong>
              90 {tr ? 'top · 2–8 oyuncu' : 'balls · 2–8 players'}
            </strong>
          )}
        </div>
      )}
      {error && (
        <p role="alert">
          {errors[error] ??
            (tr
              ? 'Adı ve oda kodunu kontrol et. Farklı bir ad dene.'
              : 'Check the room code and try a unique name.')}
        </p>
      )}
      {!state || !me || !message ? (
        <Welcome tr={tr} balls={<Balls />}>
          <form
            className="tb-paper grid gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              connect()
            }}
          >
            <label>
              {tr ? 'Adın' : 'Your name'}
              <input
                required
                maxLength={20}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              {tr ? 'Oda kodu' : 'Room code'}
              <input
                placeholder={
                  tr
                    ? 'Yeni oda için boş bırak'
                    : 'Leave blank to create a room'
                }
                maxLength={8}
                pattern="[a-zA-Z0-9]{8}"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
              />
            </label>
            {!room.trim() && settings}
            <button disabled={busy || !name.trim()}>
              {room.trim()
                ? tr
                  ? 'Katıl'
                  : 'Join room'
                : tr
                  ? 'Oda kur'
                  : 'Create room'}
            </button>
          </form>
        </Welcome>
      ) : (
        <div
          className={
            atTable
              ? 'grid min-w-0 gap-5'
              : 'grid items-start gap-5 md:grid-cols-[1fr_17rem]'
          }
        >
          <section className="tb-felt min-w-0" data-phase={state.phase}>
            {state.phase === 'lobby' ? (
              <>
                <Balls />
                <h2>{tr ? 'Arkadaşlarını davet et' : 'Invite friends'}</h2>
                <p>
                  {tr ? 'Oda kodu' : 'Room code'} ·{' '}
                  <strong>{message.room}</strong>
                </p>
                <input
                  aria-label={tr ? 'Davet bağlantısı' : 'Invite link'}
                  readOnly
                  value={invite}
                  onFocus={(e) => e.target.select()}
                />
                <p className="my-2">
                  {state.rules.autoDraw
                    ? tr
                      ? `Her ${state.rules.drawSeconds} saniyede bir otomatik sayı çekilir.`
                      : `Automatic draws every ${state.rules.drawSeconds} seconds.`
                    : state.rules.rotate
                      ? tr
                        ? 'Her tur farklı bir oyuncu sayı çeker.'
                        : 'Players take turns calling each round.'
                      : tr
                        ? 'Sayıları yönetici çeker. Ayrılırsan yerini kaybedersin.'
                        : 'The host draws every number. Leaving forfeits your seat.'}
                </p>
              </>
            ) : (
              <>
                <div className="tb-top flex flex-wrap items-center justify-between gap-2 font-bold">
                  <div className="tb-title">
                    <h1 className="font-display font-black">Tombala</h1>
                    <strong>
                      {tr ? 'Tur ' : 'Round '}
                      {state.round} / 10
                    </strong>
                  </div>
                  <span>
                    {tr ? 'Kasa' : 'Pot'} 🪙 {state.pot} Karamelira
                  </span>
                  <div className="tb-self">
                    <Avatar player={me} tr={tr} />
                    <strong>
                      {me.name} · {tr ? 'Sen' : 'You'}
                    </strong>
                  </div>
                  <span>
                    {tr ? 'Bakiye' : 'Balance'} 🪙 {me.balance} Karamelira
                  </span>
                  {settings}
                  <button
                    className="tb-panel-toggle"
                    aria-haspopup="dialog"
                    aria-controls="tb-players"
                    onClick={() => {
                      const el = panel.current
                      if (!el) return
                      if (el.open) el.close()
                      else if (window.matchMedia('(min-width: 1200px)').matches)
                        el.show()
                      else el.showModal()
                    }}
                  >
                    {tr ? 'Oyuncu kartları' : 'Player cards'}
                  </button>
                </div>
                <Opponents players={state.players} you={me.id} tr={tr} />
                {state.phase === 'shop' ? (
                  <div className="my-5 text-center">
                    <h2>
                      {tr ? 'Kartlarını seç' : 'Choose your cards'} ·{' '}
                      <Countdown
                        key={state.round}
                        seconds={Math.ceil(
                          (state.deadline - message.now) / 1000,
                        )}
                      />
                    </h2>
                    {state.shop ? (
                      <TicketPicker
                        key={state.round}
                        shop={state.shop}
                        autoPick={state.rules.autoPick}
                        balance={me.balance}
                        round={state.round}
                        tr={tr}
                        send={(type, option, count) =>
                          socket.current?.send(
                            JSON.stringify({
                              type,
                              option,
                              count,
                              round: state.round,
                            }),
                          )
                        }
                      />
                    ) : (
                      <p>
                        {tr
                          ? 'Diğer oyuncular bekleniyor…'
                          : 'Waiting for other players…'}
                      </p>
                    )}
                  </div>
                ) : (
                  <>
                    {state.phase === 'finished' && (
                      <h2 role="status">
                        🏆 {tr ? 'Şampiyon' : 'Champion'} ·{' '}
                        {state.champions.join(', ')}
                      </h2>
                    )}
                    {!state.winners.length &&
                      ['result', 'finished'].includes(state.phase) && (
                        <p role="status">
                          {tr
                            ? 'Kazanan yok. Kart ücretleri iade edildi.'
                            : 'No winner. Card purchases refunded.'}
                        </p>
                      )}
                    {state.winners.length > 0 && (
                      <p className="my-3 text-xl font-black" role="status">
                        🎉 Tombala! {state.winners.join(', ')} · 🪙 {state.pot}{' '}
                        Karamelira{' '}
                        {state.phase === 'result' && (
                          <span>
                            {' '}
                            · {tr ? 'Yeni tur' : 'Next round'}{' '}
                            <Countdown seconds={8} />
                          </span>
                        )}
                      </p>
                    )}
                    <div className="tb-call-row">
                      <div
                        className="tb-balls tb-current"
                        aria-live="polite"
                        aria-atomic="false"
                      >
                        <b key={state.called.length}>
                          {mixing ? '…' : (state.called.at(-1) ?? '…')}
                        </b>
                        {state.called
                          .slice(-MARK_WINDOW, -1)
                          .reverse()
                          .map((n) => (
                            <span key={'n' + n}>{n}</span>
                          ))}
                      </div>
                      {(state.phase === 'draw' || mixing) && (
                        <div className="tb-caller">
                          {state.rules.autoDraw ? (
                            <>
                              <strong>
                                {tr ? 'Otomatik çekiliş' : 'Automatic draws'} ·{' '}
                                {state.rules.drawSeconds} {tr ? 'sn' : 's'}
                              </strong>
                              {host && (
                                <button
                                  onClick={() =>
                                    socket.current?.send(
                                      JSON.stringify({
                                        type: 'pauseDraw',
                                        round: state.round,
                                        paused: !state.paused,
                                      }),
                                    )
                                  }
                                >
                                  {state.paused
                                    ? tr
                                      ? 'Devam ettir'
                                      : 'Resume draws'
                                    : tr
                                      ? 'Duraklat'
                                      : 'Pause draws'}
                                </button>
                              )}
                            </>
                          ) : caller?.id === me.id ? (
                            <button
                              disabled={mixing}
                              aria-keyshortcuts={
                                state.closing ? undefined : 'D'
                              }
                              aria-label={
                                state.closing
                                  ? undefined
                                  : tr
                                    ? 'Sayı çek'
                                    : 'Draw number'
                              }
                              onClick={() =>
                                socket.current?.send(
                                  JSON.stringify({
                                    type: 'draw',
                                    round: state.round,
                                    previous: state.called.length,
                                  }),
                                )
                              }
                            >
                              {state.closing
                                ? tr
                                  ? 'Turu bitir'
                                  : 'End round'
                                : tr
                                  ? 'Sayı çek'
                                  : 'Draw number'}
                            </button>
                          ) : (
                            <strong>
                              {state.rules.rotate
                                ? tr
                                  ? 'Sayı çeken'
                                  : 'Caller'
                                : tr
                                  ? 'Yönetici'
                                  : 'Host'}{' '}
                              · {caller?.name}
                            </strong>
                          )}
                          {state.paused ? (
                            <span role="status">
                              {tr ? 'Çekiliş duraklatıldı' : 'Draws paused'}
                            </span>
                          ) : mixing ? (
                            <span role="status">
                              {tr ? 'Torba karıştırılıyor…' : 'Mixing the bag…'}
                            </span>
                          ) : state.rules.autoDraw ? (
                            <span>
                              {state.closing
                                ? tr
                                  ? 'Tur bitiyor'
                                  : 'Round ending'
                                : tr
                                  ? 'Sonraki sayı'
                                  : 'Next number'}{' '}
                              ·{' '}
                              <Countdown
                                key={
                                  state.deadline + (state.closing ? 0 : MIX_MS)
                                }
                                seconds={Math.max(
                                  0,
                                  Math.ceil(
                                    (state.deadline +
                                      (state.closing ? 0 : MIX_MS) -
                                      message.now) /
                                      1000,
                                  ),
                                )}
                              />
                            </span>
                          ) : state.called.length > 0 ? (
                            <Reminder
                              tr={tr}
                              key={state.called.length}
                              elapsed={message.now - state.calledAt}
                            />
                          ) : (
                            <span>
                              {tr
                                ? 'İlk sayı bekleniyor'
                                : 'Waiting for the first call'}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <p className="text-center">
                      {state.called.length} / 90 ·{' '}
                      {state.lines === 2
                        ? tr
                          ? '2. Çinko!'
                          : 'Two lines!'
                        : state.lines === 1
                          ? tr
                            ? '1. Çinko!'
                            : 'One line!'
                          : ''}{' '}
                      {state.missed.every(Boolean)
                        ? tr
                          ? 'Bu tur elendin'
                          : 'Out this round'
                        : state.left + (tr ? ' sayı kaldı' : ' to go')}
                    </p>
                  </>
                )}
                {state.rules.autoMark && (state.phase === 'draw' || mixing) && (
                  <p className="text-center">
                    {tr
                      ? 'Otomatik işaretleme açık'
                      : 'Automatic marking is on'}
                  </p>
                )}
                {state.cards.length > 0 &&
                  state.missed.every(Boolean) &&
                  (state.phase === 'draw' || mixing) && (
                    <Spectator
                      key={'spectator-' + state.round}
                      players={state.players}
                      tr={tr}
                    />
                  )}
                {state.cards.length > 0 && (
                  <Tickets
                    key={'hand-' + state.round}
                    state={state}
                    tr={tr}
                    mark={(index, number) => {
                      sounds.tap()
                      socket.current?.send(
                        JSON.stringify({
                          type: 'mark',
                          round: state.round,
                          index,
                          number,
                        }),
                      )
                    }}
                  />
                )}
                {state.called.length > 0 && (
                  <details>
                    <summary>{tr ? 'Çıkan sayılar' : 'All calls'}</summary>
                    {state.called.join(' · ')}
                  </details>
                )}
              </>
            )}
            <div className="flex flex-wrap items-center gap-2">
              {manageBots && (
                <button
                  disabled={state.players.length >= TABLE_LIMIT}
                  onClick={() =>
                    socket.current?.send(JSON.stringify({ type: 'addBot' }))
                  }
                >
                  {tr ? 'Bot ekle' : 'Add bot'}
                </button>
              )}
              {['lobby', 'finished'].includes(state.phase) &&
                (host ? (
                  <button
                    disabled={state.players.length < 2}
                    onClick={() =>
                      socket.current?.send(JSON.stringify({ type: 'start' }))
                    }
                  >
                    {state.phase === 'finished'
                      ? tr
                        ? 'Tekrar oyna'
                        : 'Play again'
                      : tr
                        ? 'Başlat'
                        : 'Start match'}
                  </button>
                ) : (
                  <p>{tr ? 'Oda sahibi bekleniyor' : 'Waiting for host'}</p>
                ))}
            </div>
          </section>
          <aside className="tb-paper">
            <h2>
              {tr ? 'Sıralama' : 'Standings'}{' '}
              <small>
                {state.players.length}/{TABLE_LIMIT}
              </small>
            </h2>
            <div className={atTable ? 'tb-scores' : undefined}>
              {ranking.map((p) => (
                <div className="border-b border-ink/20 py-3" key={p.id}>
                  <div className="flex flex-wrap justify-between gap-2">
                    <strong
                      className={
                        p.bot ? 'rounded-lg bg-amber-200 px-2' : 'wrap-anywhere'
                      }
                    >
                      {p.name} {me.id === p.id ? '★' : ''}
                    </strong>
                    {p.id === state.players[0].id && (
                      <small className="font-bold">
                        {tr ? 'Yönetici' : 'Host'}
                      </small>
                    )}
                    <span className="shrink-0">🪙 {p.balance} Karamelira</span>
                  </div>
                  {manageBots && p.bot && (
                    <button
                      className="mt-2 text-sm"
                      aria-label={
                        tr ? p.name + ' adlı botu kaldır' : 'Remove ' + p.name
                      }
                      onClick={() =>
                        socket.current?.send(
                          JSON.stringify({ type: 'removeBot', id: p.id }),
                        )
                      }
                    >
                      {tr ? 'Botu kaldır' : 'Remove bot'}
                    </button>
                  )}
                  {state.round > 0 && (
                    <small>
                      {p.count}{' '}
                      {tr ? 'kart' : p.count === 1 ? 'card' : 'cards'}{' '}
                    </small>
                  )}
                </div>
              ))}
            </div>
            <div className="tb-tools mt-1 flex flex-wrap items-center justify-between gap-2">
              <RoomChat socket={socket} tr={tr} />
              <Reactions
                socket={socket}
                tr={tr}
                players={state.players}
                you={me.id}
              />
              <VoiceChat socket={socket} tr={tr} players={state.players} />
              <Link className="inline-block underline" to="/">
                {tr ? 'Masadan ayrıl' : 'Leave table'}
              </Link>
            </div>
          </aside>
          {atTable && (
            <PlayerSidebar panel={panel} state={state} you={me.id} tr={tr} />
          )}
        </div>
      )}
    </main>
  )
}
