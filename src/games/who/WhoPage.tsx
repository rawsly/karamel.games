import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Language } from '../../i18n/language'
import type { WhoState, Result } from '../../shared/who'
import { VoiceChat } from '../tombala/VoiceChat'
import './who.css'
type Props = { language: Language }
type Frame = { state: WhoState; room: string; you: string; offset: number }
function Cat({ n = 0 }: { n?: number }) {
  return (
    <svg
      viewBox="0 0 200 154"
      aria-hidden="true"
      focusable="false"
      className="who-cat"
    >
      <ellipse cx="100" cy="141" rx="76" ry="10" fill="#402839" opacity=".14" />
      <g
        stroke="#392336"
        strokeWidth="4"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path
          fill={['#ffa658', '#aed6ce', '#d6b7ff', '#ff9d9a'][n % 4]}
          d="M32 87L30 26Q30 12 43 21L78 45Q100 38 122 45L158 21Q171 12 170 27L168 87Q184 144 100 144Q16 144 32 87Z"
        />
        <path
          d="M53 105H13M52 114L18 124M147 105H187M148 114L182 124M87 114Q94 122 100 111Q106 122 113 114"
          fill="none"
        />
        <path d="M96 105H104L100 110Z" />
        <circle cx="71" cy="96" r="4" />
        <circle cx="129" cy="96" r="4" />
        <g transform="rotate(-7 100 40)">
          <rect x="68" y="5" width="64" height="66" rx="10" fill="#fff6dd" />
          <path
            d="M89 29C89 12 117 15 111 32Q109 36 100 40V44M100 55V56"
            fill="none"
            strokeWidth="7"
          />
        </g>
      </g>
    </svg>
  )
}
export function WhoTile({ language }: Props) {
  const tr = language === 'tr'
  return (
    <Link
      to="/who-am-i"
      className="rounded-[2rem] border-2 border-ink bg-[#dac7ff] shadow-[6px_7px_0_#2d1b29] focus-visible:outline-4"
    >
      <div>
        <p className="font-black">
          {tr ? 'TAHMİN · 2–8 KİŞİ' : 'GUESS · 2–8 PLAYERS'}
        </p>
        <h3 className="mt-2 text-3xl font-black">
          {tr ? 'Ben Kimim?' : 'Who Am I?'}
        </h3>
        <p className="mt-3">
          {tr
            ? 'Kartını senden başka herkes görüyor. Sorular sor, kim olduğunu bul!'
            : 'Everyone can see your card except you. Ask your friends and figure it out!'}
        </p>
        <span className="mt-5 inline-block rounded-full bg-caramel px-5 py-3 font-black">
          {tr ? 'Masaya katıl →' : 'Join the table →'}
        </span>
      </div>
      <div className="home-feature-art">
        <Cat />
      </div>
    </Link>
  )
}
function Clock({ end }: { end: number }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(timer)
  }, [])
  return (
    <strong role="timer">
      {' '}
      ⏱ {Math.max(0, Math.ceil((end - now) / 1000))} s
    </strong>
  )
}
export function WhoPage({ language }: Props) {
  const tr = language === 'tr'
  const t = (en: string, turkish: string) => (tr ? turkish : en)
  const socket = useRef<WebSocket | null>(null)
  const [frame, setFrame] = useState<Frame>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [code, setCode] = useState(
    () => new URLSearchParams(location.search).get('room') ?? '',
  )
  const [copied, setCopied] = useState(false)
  useEffect(
    () => () => {
      const ws = socket.current
      socket.current = null
      ws?.close()
    },
    [],
  )
  function connect(name: string) {
    setError('')
    setBusy(true)
    const ws = new WebSocket(
      (location.protocol === 'https:' ? 'wss://' : 'ws://') +
        location.host +
        '/ws/who',
    )
    socket.current = ws
    ws.onopen = () =>
      ws.send(
        JSON.stringify({
          type: code ? 'join' : 'create',
          name,
          room: code,
          language,
        }),
      )
    ws.onmessage = (e) => {
      if (socket.current !== ws) return
      if (typeof e.data !== 'string') return
      const data = JSON.parse(e.data) as
        | (Frame & { type: 'state'; now: number })
        | { type: 'error'; code: string }
      if (data.type === 'state') {
        setBusy(false)
        setError('')
        setFrame({ ...data, offset: Date.now() - data.now })
      } else if (data.type === 'error') {
        setError(data.code)
        if (data.code !== 'action') {
          socket.current = null
          ws.close()
          setBusy(false)
        }
      }
    }
    ws.onclose = () => {
      if (socket.current === ws) {
        setFrame(undefined)
        setBusy(false)
        setError('closed')
      }
    }
  }
  function send(type: string, data = {}) {
    if (socket.current?.readyState === WebSocket.OPEN)
      socket.current.send(JSON.stringify({ type, ...data }))
  }
  const s = frame?.state
  const pending = s?.pending
  const you = frame?.you
  const me = s?.players.find((p) => p.id === you)
  const host = !!s && s.players[0].id === you
  const mine = s?.active === you
  const active = s?.players.find((p) => p.id === s.active)
  const result = (r: Result) =>
    r.answer === 'unsure'
      ? t('Unsure', 'Emin değilim')
      : r.guess
        ? r.answer === 'yes'
          ? t('Correct', 'Doğru')
          : t('Incorrect', 'Yanlış')
        : r.answer === 'yes'
          ? t('Yes', 'Evet')
          : t('No', 'Hayır')
  const title = t('Who Am I?', 'Ben Kimim?')
  const rules =
    s?.turn === 'timed'
      ? t(
          'Ask and guess until time runs out.',
          'Süre dolana kadar sor ve tahmin et.',
        )
      : s?.turn === 'round'
        ? t(
            'One question or guess per turn.',
            'Her turda bir soru veya tahmin hakkın var.',
          )
        : t(
            'Yes keeps your turn. No passes it on.',
            'Evet yanıtıyla devam et. Hayır yanıtıyla sıra değişir.',
          )
  return (
    <main className="who">
      <h1>{title}</h1>
      {error && (
        <p role="alert">
          {error === 'closed'
            ? t(
                'Connection closed. Join again in the lobby.',
                'Bağlantı kapandı. Lobiden tekrar katıl.',
              )
            : error === 'action'
              ? t(
                  'Action unavailable. Check whose turn it is.',
                  'İşlem yapılamadı. Sırayı kontrol et.',
                )
              : t(
                  'Check the code and name. The room may be full or playing.',
                  'Kodu ve adı kontrol et. Oda dolu veya oyun başlamış olabilir.',
                )}
        </p>
      )}
      {!frame || !s || !me ? (
        <section className="who-welcome">
          <div>
            <Cat />
            <h2>
              {t('Everyone knows except you.', 'Senden başka herkes biliyor.')}
            </h2>
            <p>
              {t(
                'Ask yes or no questions to uncover your secret identity. Invite 2–8 players including yourself.',
                'Evet ya da hayır soruları sorarak kartını bul. 2–8 kişiyle oyna.',
              )}
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const name = new FormData(e.currentTarget).get('name')
              if (typeof name === 'string') connect(name.trim())
            }}
          >
            <label>
              {t('Your name', 'Adın')}
              <input name="name" maxLength={20} required pattern=".*\S.*" />
            </label>
            <label>
              {t('Room code (optional)', 'Oda kodu (isteğe bağlı)')}
              <input
                maxLength={8}
                value={code}
                onChange={(e) => setCode(e.target.value.trim().toLowerCase())}
              />
            </label>
            <button className="primary" disabled={busy}>
              {code
                ? t('Join room', 'Odaya katıl')
                : t('Create room', 'Oda oluştur')}
            </button>
          </form>
        </section>
      ) : (
        <>
          <div className="who-row">
            <b>
              {t('Room', 'Oda')} <code>{frame.room}</code>
            </b>
            <button
              onClick={() => {
                void (async () => {
                  try {
                    await navigator.clipboard.writeText(
                      location.origin + '/who-am-i?room=' + frame.room,
                    )
                    setCopied(true)
                  } catch {
                    window.prompt(
                      t('Copy link', 'Bağlantıyı kopyala'),
                      location.origin + '/who-am-i?room=' + frame.room,
                    )
                  }
                })()
              }}
            >
              {' '}
              {copied
                ? t('Copied', 'Kopyalandı')
                : t('Copy invite', 'Davet bağlantısını kopyala')}
            </button>
            <button
              onClick={() => {
                const ws = socket.current
                socket.current = null
                ws?.close()
                setFrame(undefined)
                setCode('')
                setCopied(false)
              }}
            >
              {t('Leave', 'Ayrıl')}
            </button>
          </div>
          <section className="who-table">
            {s.players.map((p, i) => (
              <div
                key={p.id}
                className={
                  s.phase === 'playing' && p.id === s.active ? 'current' : ''
                }
              >
                <b>
                  {p.name} {p.id === you && t('(you)', '(sen)')}{' '}
                  {p.solved ? '✓' : ''}
                </b>
                <Cat n={i} />
                <strong>
                  {s.phase === 'writing'
                    ? p.ready
                      ? t('Ready', 'Hazır')
                      : '…'
                    : (p.card?.[language] ?? '???')}
                </strong>
              </div>
            ))}
          </section>
          {s.phase === 'lobby' || s.phase === 'finished' ? (
            <section>
              <h2>
                {s.phase === 'finished'
                  ? t('Cards revealed', 'Kartlar açıldı') +
                    ' · ' +
                    s.players.filter((p) => p.solved).length +
                    '/' +
                    s.players.length
                  : t('Room settings', 'Oda ayarları')}
              </h2>
              <fieldset disabled={!host} className="who-options">
                <label>
                  {t('Mode', 'Mod')}
                  <select
                    value={s.mode}
                    onChange={(e) => send('settings', { mode: e.target.value })}
                  >
                    <option value="classic">{t('Classic', 'Klasik')}</option>
                    <option value="friends">
                      {t('Friends’ Choice', 'Arkadaş Seçimi')}
                    </option>
                  </select>
                </label>
                {s.mode === 'classic' && (
                  <label>
                    {t('Deck', 'Deste')}
                    <select
                      value={s.pack}
                      onChange={(e) =>
                        send('settings', { pack: e.target.value })
                      }
                    >
                      <option value="mixed">{t('Mixed', 'Karışık')}</option>
                      <option value="winter">{t('Winter', 'Kış')}</option>
                      <option value="animals">
                        {t('Animals', 'Hayvanlar')}
                      </option>
                      <option value="objects">{t('Objects', 'Eşyalar')}</option>
                    </select>
                  </label>
                )}
                <label>
                  {t('Turn rules', 'Sıra kuralları')}
                  <select
                    value={s.turn}
                    onChange={(e) => send('settings', { turn: e.target.value })}
                  >
                    <option value="traditional">
                      {t('Traditional', 'Geleneksel')}
                    </option>
                    <option value="round">{t('Round Robin', 'Sırayla')}</option>
                    <option value="timed">{t('Timed', 'Süreli')}</option>
                  </select>
                </label>
                {s.turn === 'timed' && (
                  <label>
                    {t('Seconds', 'Saniye')}
                    <select
                      value={s.seconds}
                      onChange={(e) =>
                        send('settings', { seconds: Number(e.target.value) })
                      }
                    >
                      <option>30</option>
                      <option>60</option>
                    </select>
                  </label>
                )}
                <label>
                  <input
                    type="checkbox"
                    checked={s.history}
                    onChange={(e) =>
                      send('settings', { history: e.target.checked })
                    }
                  />{' '}
                  {t('Question and answer history', 'Soru ve cevap geçmişi')}
                </label>
              </fieldset>
              <p>
                {rules}{' '}
                {t('Up to six turns each.', 'Kişi başına en fazla altı tur.')}
              </p>
              {host ? (
                <button
                  className="primary"
                  disabled={s.players.length < 2}
                  onClick={() => send('start')}
                >
                  {s.players.length < 2
                    ? t('Waiting for friends', 'Arkadaşlar bekleniyor')
                    : s.phase === 'finished'
                      ? t('Play again', 'Tekrar oyna')
                      : t('Start game', 'Oyunu başlat')}
                </button>
              ) : (
                <p>
                  {t('Waiting for the host', 'Oda sahibi bekleniyor')} ·{' '}
                  {s.players[0].name}
                </p>
              )}
            </section>
          ) : (
            <section>
              {s.phase === 'writing' ? (
                me.ready ? (
                  <p>
                    {t(
                      'Waiting for the other cards…',
                      'Diğer kartlar bekleniyor…',
                    )}
                  </p>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      send('write', {
                        text: new FormData(e.currentTarget).get('text'),
                      })
                    }}
                  >
                    <label>
                      {t('Write a secret card for', 'Gizli kart yaz')} ·{' '}
                      {
                        s.players[
                          (s.players.indexOf(me) + 1) % s.players.length
                        ].name
                      }
                      <input name="text" required maxLength={40} />
                    </label>
                    <button className="primary">
                      {t('Seal card', 'Kartı kapat')}
                    </button>
                  </form>
                )
              ) : (
                <>
                  <h2 aria-live="polite">
                    {mine ? t('Your turn', 'Sıra sende') : active?.name} ·{' '}
                    {(active?.turns ?? 0) + 1}/6{' '}
                    {s.deadline > 0 && (
                      <Clock end={s.deadline + frame.offset} />
                    )}
                  </h2>
                  <p>{rules}</p>
                  <div role="status">
                    {s.last && (
                      <p>
                        {s.players.find((p) => p.id === s.last?.id)?.name} ·{' '}
                        {s.history && s.last.text} <b>{result(s.last)}</b>
                      </p>
                    )}
                    {pending && (
                      <h3>
                        {pending.guess
                          ? t('Guess', 'Tahmin')
                          : t('Question', 'Soru')}{' '}
                        · {pending.text}
                      </h3>
                    )}
                  </div>
                  {pending ? (
                    !mine && !s.voted ? (
                      <div className="who-row">
                        {(['yes', 'no', 'unsure'] as const).map((answer) => (
                          <button
                            key={answer}
                            onClick={() => send('vote', { answer, seq: s.seq })}
                          >
                            {result({ ...pending, answer })}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p>{t('Waiting for votes…', 'Oylar bekleniyor…')}</p>
                    )
                  ) : mine ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault()
                        send(
                          e.nativeEvent.submitter?.getAttribute('value') ??
                            'ask',
                          { text: new FormData(e.currentTarget).get('text') },
                        )
                      }}
                    >
                      <label>
                        {t('Question or guess', 'Soru veya tahmin')}
                        <input name="text" required maxLength={140} />
                      </label>
                      <div className="who-row">
                        <button className="primary" value="ask">
                          {t('Ask', 'Sor')}
                        </button>
                        <button value="guess">{t('Guess', 'Tahmin et')}</button>
                      </div>
                    </form>
                  ) : (
                    <p>
                      {t(
                        'Get ready to vote on this card.',
                        'Bu kart için oy vermeye hazırlan.',
                      )}{' '}
                      <b>{active?.card?.[language]}</b>
                    </p>
                  )}
                  {mine && (
                    <button onClick={() => send('pass')}>
                      {t('Pass turn', 'Pas geç')}
                    </button>
                  )}
                </>
              )}
            </section>
          )}
          {s.history && me && s.log.length > 0 && (
            <section>
              <h2>
                {t('My questions and answers', 'Sorularım ve cevaplarım')}
              </h2>
              <ol>
                {s.log.map((r, i) => (
                  <li key={i}>
                    {r.text} · <b>{result(r)}</b>
                  </li>
                ))}
              </ol>
            </section>
          )}
          <div className="who-row">
            <VoiceChat socket={socket} tr={tr} players={s.players} />
            {host && ['writing', 'playing'].includes(s.phase) && (
              <button
                onClick={() => {
                  if (confirm(t('End this game?', 'Oyun bitsin mi?')))
                    send('reset')
                }}
              >
                {t('Back to lobby', 'Lobiye dön')}
              </button>
            )}
          </div>
        </>
      )}
    </main>
  )
}
