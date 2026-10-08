import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import type { Language } from '../../i18n/language'
import {
  hangmanAlphabet,
  isHangmanRoom,
  HANGMAN_MAX_MISTAKES,
  HANGMAN_ROTATIONS,
  HANGMAN_CHOOSE_MS,
  HANGMAN_TURN_MS,
  HANGMAN_REVEAL_MS,
} from '../../shared/hangman'
import { useHangmanRoom } from './useHangmanRoom'
import { onlineHangmanCopy } from './onlineCopy'
import { HangmanDrawing } from './HangmanDrawing'
import './hangman.css'
import './onlineHangman.css'
type Room = ReturnType<typeof useHangmanRoom>
function TurnControls({
  room,
  language,
}: Readonly<{ room: Room; language: Language }>) {
  const c = onlineHangmanCopy[language],
    s = room.state!
  const wordInput = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false),
    [guess, setGuess] = useState('')
  useEffect(() => {
    if (open) wordInput.current?.focus()
  }, [open])
  const canPlay =
    room.status === 'connected' &&
    s.phase === 'guessing' &&
    s.active === room.you
  const me = s.players.find((p) => p.id === room.you)
  function letter(value: string) {
    room.send({ type: 'letter', letter: value, round: s.round, turn: s.turn })
  }
  useEffect(() => {
    if (!canPlay || open) return
    function keydown(event: KeyboardEvent) {
      const target = event.target
      if (
        event.ctrlKey ||
        event.altKey ||
        event.metaKey ||
        event.repeat ||
        (target instanceof HTMLElement &&
          (target.isContentEditable ||
            ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)))
      )
        return
      const char = event.key.toLocaleUpperCase(s.language)
      if (
        !hangmanAlphabet(s.language).includes(char) ||
        s.letters.includes(char)
      )
        return
      event.preventDefault()
      room.send({ type: 'letter', letter: char, round: s.round, turn: s.turn })
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [canPlay, open, room, s.language, s.letters, s.round, s.turn])
  return (
    <>
      <div className="hangman-keyboard" role="group" aria-label={c.letterGroup}>
        {hangmanAlphabet(s.language).map((char) => {
          const used = s.letters.includes(char),
            correct = s.revealed.includes(char)
          return (
            <button
              key={char}
              type="button"
              aria-label={char}
              disabled={!canPlay || used || open}
              className={used ? (correct ? 'is-correct' : 'is-wrong') : ''}
              onClick={() => letter(char)}
            >
              {char}
              {used && <span aria-hidden="true">{correct ? '✓' : '×'}</span>}
            </button>
          )
        })}
      </div>
      <p className="hm-muted">{c.settles}</p>
      <button
        type="button"
        className="hangman-replay"
        disabled={!canPlay || me?.attempted || open}
        onClick={() => setOpen(true)}
      >
        {c.guessWord}
      </button>
      {me?.attempted && <p>{c.attemptUsed}</p>}
      {open && (
        <form
          className="hm-word-form"
          aria-label={c.openGuess}
          onSubmit={(event) => {
            event.preventDefault()
            if (canPlay && guess.trim()) {
              room.send({
                type: 'word',
                text: guess.trim(),
                round: s.round,
                turn: s.turn,
              })
              setOpen(false)
              setGuess('')
            }
          }}
        >
          <label htmlFor="hm-word-guess">{c.guessLabel}</label>
          <input
            id="hm-word-guess"
            ref={wordInput}
            value={guess}
            maxLength={40}
            autoComplete="off"
            onChange={(event) => setGuess(event.target.value)}
          />
          <p>
            {c.risk} ({Math.ceil((s.offer?.points ?? 0) / 2)} {c.points})
          </p>
          <div className="hm-actions">
            <button type="submit" disabled={!canPlay || !guess.trim()}>
              {c.submit}
            </button>
            <button type="button" onClick={() => setOpen(false)}>
              {c.cancel}
            </button>
          </div>
        </form>
      )}
    </>
  )
}
function RoomChat({
  room,
  language,
}: Readonly<{ room: Room; language: Language }>) {
  const c = onlineHangmanCopy[language],
    s = room.state!
  const [text, setText] = useState('')
  const log = useRef<HTMLDivElement>(null)
  const latest = s.messages.at(-1)?.id
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [latest])
  return (
    <section className="hm-chat" aria-label={c.chat}>
      <h2>{c.chat}</h2>
      <p className="hm-muted">{c.chatHint}</p>
      <div
        role="log"
        aria-label={c.chat}
        aria-live="polite"
        aria-relevant="additions"
        ref={log}
      >
        {s.messages.map((message) => (
          <p key={message.id}>
            <strong>
              {s.players.find((p) => p.id === message.player)?.name ??
                c.departed}
              :{' '}
            </strong>
            {message.text}
          </p>
        ))}
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (text.trim() && room.status === 'connected') {
            room.send({ type: 'chat', text: text.trim() })
            setText('')
          }
        }}
      >
        <label htmlFor="hm-chat-message">{c.message}</label>
        <input
          id="hm-chat-message"
          maxLength={200}
          value={text}
          onChange={(event) => setText(event.target.value)}
          autoComplete="off"
          disabled={room.status !== 'connected'}
        />
        <button
          type="submit"
          disabled={room.status !== 'connected' || !text.trim()}
        >
          {c.send}
        </button>
      </form>
    </section>
  )
}
export function OnlineHangmanPage({
  language,
}: Readonly<{ language: Language }>) {
  const c = onlineHangmanCopy[language]
  const [params, setParams] = useSearchParams()
  const [name, setName] = useState(''),
    [wordLanguage, setWordLanguage] = useState<Language>(language)
  const [code, setCode] = useState(params.get('room') ?? '')
  const [copied, setCopied] = useState<'idle' | 'yes' | 'failed'>('idle')
  const [clock, setClock] = useState(Date.now)
  const room = useHangmanRoom(),
    s = room.state
  useEffect(() => {
    const timer = setInterval(() => setClock(Date.now()), 250)
    return () => clearInterval(timer)
  }, [])
  const connected = room.status === 'connected'
  const invite = new URL(`/hangman?room=${room.room}`, window.location.origin)
    .href
  const error =
    room.error === 'missing'
      ? c.missingRoom
      : room.error && room.error in c
        ? c[room.error as keyof typeof c]
        : room.error
          ? c.unavailable
          : code && !isHangmanRoom(code)
            ? c.invalid
            : ''
  const maximumSeconds =
    s?.phase === 'choosing'
      ? HANGMAN_CHOOSE_MS / 1000
      : s?.phase === 'guessing'
        ? HANGMAN_TURN_MS / 1000
        : HANGMAN_REVEAL_MS / 1000
  const deadline =
    s?.phase === 'guessing'
      ? Math.min(s.deadline, s.turnDeadline)
      : (s?.deadline ?? 0)
  const seconds = s
    ? Math.min(
        maximumSeconds,
        Math.max(0, Math.ceil((deadline - clock - room.offset) / 1000)),
      )
    : 0
  const active = s?.players.find((p) => p.id === s.active)
  const chooser = s?.players.find((p) => p.id === s.chooser)
  const who = (id: string) =>
    s?.players.find((p) => p.id === id)?.name ?? c.departed
  function enter(type: 'create' | 'join') {
    room.connect(
      type === 'create'
        ? { type, name: name.trim(), language: wordLanguage }
        : { type, name: name.trim(), room: code },
      (id) => {
        setCode(id)
        setParams({ room: id }, { replace: true })
      },
    )
  }
  function exit() {
    room.leave()
    setParams({ mode: 'online' }, { replace: true })
    setCode('')
    setCopied('idle')
  }
  return (
    <main className="hangman-page hm-online">
      <div className="hm-top">
        <Link to="/" className="hangman-back">
          ← {language === 'tr' ? 'Oyun salonuna dön' : 'Back to the arcade'}
        </Link>
        <Link to="/hangman" className="hangman-back">
          {c.solo}
        </Link>
      </div>
      <header className="hangman-heading">
        <p>
          {language === 'tr'
            ? 'SIRAYLA HARF AVCILIĞI'
            : 'LETTER HUNT, ONE TURN AT A TIME'}
        </p>
        <h1>{c.title}</h1>
        <p>{c.intro}</p>
      </header>
      {error && (
        <p role="alert" className="hm-error">
          {error}
        </p>
      )}
      {!s ? (
        <section className="hm-entry" aria-label={c.lobby}>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              enter(code ? 'join' : 'create')
            }}
          >
            <label htmlFor="hm-name">{c.name}</label>
            <input
              id="hm-name"
              value={name}
              maxLength={20}
              autoComplete="off"
              onChange={(event) => setName(event.target.value)}
              disabled={room.status === 'connecting'}
            />
            <label htmlFor="hm-word-language">{c.wordLanguage}</label>
            <select
              id="hm-word-language"
              value={wordLanguage}
              onChange={(event) =>
                setWordLanguage(event.target.value as Language)
              }
              disabled={!!code || room.status === 'connecting'}
            >
              <option value="en">English</option>
              <option value="tr">Türkçe</option>
            </select>
            <label htmlFor="hm-room-code">{c.roomCode}</label>
            <input
              id="hm-room-code"
              value={code}
              maxLength={8}
              autoComplete="off"
              onChange={(event) =>
                setCode(event.target.value.trim().toLowerCase())
              }
              disabled={room.status === 'connecting'}
            />
            <div className="hm-actions">
              {!code && (
                <button
                  type="submit"
                  disabled={!name.trim() || room.status === 'connecting'}
                >
                  {room.status === 'connecting' ? c.connecting : c.create}
                </button>
              )}
              {code && (
                <button
                  type="submit"
                  disabled={
                    !name.trim() ||
                    !isHangmanRoom(code) ||
                    room.status === 'connecting'
                  }
                >
                  {room.status === 'connecting' ? c.connecting : c.join}
                </button>
              )}
            </div>
          </form>
          <p>{c.waiting}</p>
          <p className="hm-muted">{c.scoreRule}</p>
        </section>
      ) : (
        <>
          <section className="hm-room-bar" aria-label={c.invite}>
            <label htmlFor="hm-invite">{c.invite}</label>
            <input
              id="hm-invite"
              readOnly
              value={invite}
              onFocus={(event) => event.target.select()}
            />
            <div className="hm-actions">
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard
                    ?.writeText(invite)
                    .then(() => setCopied('yes'))
                    .catch(() => setCopied('failed'))
                  if (!navigator.clipboard) setCopied('failed')
                }}
              >
                {copied === 'yes' ? c.copied : c.copy}
              </button>
              <button type="button" onClick={exit}>
                {c.leave}
              </button>
            </div>
            {copied === 'failed' && <p>{c.copyFailed}</p>}
          </section>
          <div className="hm-room-layout">
            <section className="hm-stage" aria-label={c.title}>
              <p className="hm-self-score">
                {who(room.you)} ·{' '}
                <strong>
                  {s.players.find((player) => player.id === room.you)?.points}{' '}
                  {c.points}
                </strong>
              </p>
              {s.phase === 'lobby' ? (
                <div className="hm-lobby">
                  <h2>{c.lobby}</h2>
                  <p role="status">{c.waiting}</p>
                  {s.cancelled && <p className="hm-error">{c.cancelled}</p>}
                  {s.host === room.you && (
                    <button
                      type="button"
                      className="hangman-replay"
                      disabled={!connected || s.players.length < 2}
                      onClick={() => room.send({ type: 'start' })}
                    >
                      {c.start}
                    </button>
                  )}
                  {s.players.length < 2 && <p>{c.playersNeeded}</p>}
                </div>
              ) : (
                <>
                  <p className="hm-round">
                    {c.round} {s.number} / {s.totalRounds} · {c.rotation}{' '}
                    {Math.ceil(s.number / s.players.length)} /{' '}
                    {HANGMAN_ROTATIONS}
                  </p>
                  {s.phase === 'choosing' ? (
                    <>
                      <p role="status">
                        {s.chooser === room.you
                          ? c.choose
                          : `${chooser?.name ?? ''} ${c.choosing}`}
                      </p>
                      <p role="timer" aria-live="off" className="hm-muted">
                        {seconds} {c.seconds}
                      </p>
                      {s.chooser === room.you ? (
                        <div
                          className="hm-offers"
                          role="group"
                          aria-label={c.choose}
                        >
                          {s.choices.map((choice, index) => (
                            <button
                              key={choice.word}
                              type="button"
                              disabled={!connected}
                              onClick={() =>
                                room.send({
                                  type: 'select',
                                  index,
                                  round: s.round,
                                  turn: s.turn,
                                })
                              }
                            >
                              <strong>{choice.word}</strong>
                              <span>{choice.category}</span>
                              <span>
                                {choice.points} {c.points} · {choice.perLetter}{' '}
                                {c.perLetter}
                              </span>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <p>{c.waitingWord}</p>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="hm-round-info">
                        <p>
                          {c.category}: {s.offer?.category}
                        </p>
                        <p>
                          {c.value}: <strong>{s.offer?.points}</strong> ·{' '}
                          {s.offer?.perLetter} {c.perLetter}
                        </p>
                      </div>
                      {s.secret && s.phase === 'guessing' && (
                        <p className="hm-secret">
                          {c.secret}: <strong>{s.secret}</strong>
                        </p>
                      )}
                      <div className="hm-doodle">
                        <HangmanDrawing count={s.mistakes} />
                        <p>
                          {s.mistakes} / {HANGMAN_MAX_MISTAKES} {c.mistakeCount}
                        </p>
                      </div>
                      <div
                        className="hangman-word"
                        role="group"
                        aria-label={`${c.word}: ${s.revealed.map((l) => l ?? c.blank).join(' ')}`}
                      >
                        {s.revealed.map((letter, index) => (
                          <span key={index} aria-hidden="true">
                            {letter ?? '\u00a0'}
                          </span>
                        ))}
                      </div>
                      {s.phase === 'guessing' ? (
                        <>
                          <p role="status" className="hangman-status">
                            {s.active === room.you
                              ? c.yourTurn
                              : `${c.turn}: ${active?.name ?? ''}`}
                          </p>
                          <p role="timer" aria-live="off" className="hm-muted">
                            {seconds} {c.seconds}
                          </p>
                          <p className="hm-muted">
                            {c.letterSummary}: {s.letters.join(', ') || '—'}
                          </p>
                          {s.chooser !== room.you && (
                            <TurnControls
                              key={`${s.round}:${s.turn}`}
                              room={room}
                              language={language}
                            />
                          )}
                        </>
                      ) : (
                        <>
                          <h2>
                            {s.phase === 'finished'
                              ? c.matchOver
                              : s.result?.reason === 'solved'
                                ? c.solved
                                : s.result?.reason === 'mistakes'
                                  ? c.mistakes
                                  : c.time}
                          </h2>
                          <p role="status">
                            {s.phase === 'finished'
                              ? `${s.winners.length > 1 ? c.tie : c.winners}: ${s.winners.map(who).join(', ')}`
                              : s.result?.word}
                          </p>
                          {s.result && (
                            <section
                              className="hm-awards"
                              aria-label={c.awards}
                            >
                              <h3>{c.awards}</h3>
                              {s.result.awards.map((award) => (
                                <p key={award.id}>
                                  {who(award.id)}:{' '}
                                  <strong>+{award.points}</strong> (
                                  {award.positions}{' '}
                                  {award.id === s.chooser ? c.missing : c.found}
                                  )
                                </p>
                              ))}
                            </section>
                          )}
                          {s.host === room.you && (
                            <button
                              type="button"
                              className="hangman-replay"
                              disabled={!connected || s.players.length < 2}
                              onClick={() =>
                                room.send(
                                  s.phase === 'finished'
                                    ? { type: 'start' }
                                    : {
                                        type: 'next',
                                        round: s.round,
                                        turn: s.turn,
                                      },
                                )
                              }
                            >
                              {s.phase === 'finished' ? c.restart : c.next}
                            </button>
                          )}
                          {s.phase === 'reveal' && (
                            <p className="hm-muted">
                              {seconds} {c.seconds}
                            </p>
                          )}
                        </>
                      )}
                    </>
                  )}
                </>
              )}
            </section>
            <aside className="hm-sidebar">
              <section className="hm-scoreboard" aria-label={c.scoreboard}>
                <h2>{c.scoreboard}</h2>
                <p className="hm-muted">{c.scoreRule}</p>
                <ol>
                  {s.players.map((player) => (
                    <li
                      key={player.id}
                      className={
                        player.id === s.active ? 'hm-active-player' : ''
                      }
                    >
                      <div>
                        <strong>
                          {player.name}
                          {player.id === room.you ? ` (${c.you})` : ''}
                        </strong>
                        <span className="hm-score">
                          {player.points} <small>{c.points}</small>
                        </span>
                      </div>
                      <p>
                        {player.chosen} {c.chosen} · {player.found} {c.found}
                      </p>
                      {player.id === s.chooser && (
                        <span className="hm-role">{c.chooser}</span>
                      )}
                      {player.id === s.active && (
                        <span className="hm-role">{c.turn}</span>
                      )}
                    </li>
                  ))}
                </ol>
              </section>
              <RoomChat room={room} language={language} />
            </aside>
          </div>
        </>
      )}
      <details className="hm-rules">
        <summary>{c.rulesTitle}</summary>
        <p>{c.rules}</p>
        <p>{c.timing}</p>
        <p>{c.wordRules}</p>
        <p>{c.privacy}</p>
      </details>
    </main>
  )
}
