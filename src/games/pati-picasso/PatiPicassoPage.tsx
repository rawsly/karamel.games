import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import type { Language } from '../../i18n/language'
import { Karamel } from '../../ui/Karamel'
import { drawingCopy } from './copy'
import { useDrawingRoom } from './useDrawingRoom'
import { DrawingBoard } from './DrawingBoard'
import './patiPicasso.css'

const colors = [
  '#2d1b29',
  '#e06458',
  '#f5a623',
  '#f5d94e',
  '#4d9b73',
  '#497bb8',
  '#a06cc3',
  '#ffffff',
]
export function PatiPicassoPage({ language }: { language: Language }) {
  const c = drawingCopy[language]
  const [params, setParams] = useSearchParams()
  const room = params.get('room') ?? ''
  const validRoom = /^[a-f0-9]{32}$/.test(room)
  const [name, setName] = useState('')
  const [target, setTarget] = useState('1000')
  const [guess, setGuess] = useState('')
  const [color, setColor] = useState(colors[0])
  const [size, setSize] = useState(8)
  const [copied, setCopied] = useState(false)
  const [clock, setClock] = useState(Date.now)
  const {
    state,
    you,
    board,
    status,
    error,
    offset,
    connect,
    send,
    leave,
    setError,
  } = useDrawingRoom()
  useEffect(() => {
    const timer = setInterval(() => setClock(Date.now()), 250)
    return () => clearInterval(timer)
  }, [])
  const active = status === 'connected'
  const mine = state?.drawer === you
  const drawing = active && state?.phase === 'drawing' && mine
  const canGuess =
    active &&
    state?.phase === 'drawing' &&
    state.eligible.includes(you) &&
    !state.solved.includes(you)
  const invite = new URL(`/pati-picasso?room=${room}`, window.location.origin)
    .href
  function enter() {
    const id = validRoom ? room : crypto.randomUUID().replaceAll('-', '')
    if (!validRoom) setParams({ room: id }, { replace: true })
    connect({
      type: validRoom ? 'join' : 'create',
      room: id,
      name: name.trim(),
      language,
      target: Number(target),
    })
  }
  function exit() {
    leave()
    setParams({}, { replace: true })
    setCopied(false)
    setGuess('')
  }
  const errorText = error
    ? (c[error as keyof typeof c] ?? c.unavailable)
    : room && !validRoom
      ? c.invalid
      : ''
  const seconds = state
    ? Math.max(0, Math.ceil((state.deadline - clock - offset) / 1000))
    : 0
  return (
    <main className="pp-page">
      <header className="pp-heading">
        <div>
          <p className="pp-eyebrow">{c.tag}</p>
          <h1>
            Pati Picasso<span aria-hidden="true"> ✎</span>
          </h1>
          <p>{c.intro}</p>
        </div>
        <Karamel className="pp-mascot" />
      </header>
      {errorText && (
        <p role="alert" className="pp-error">
          {errorText}
        </p>
      )}
      {!state ? (
        <section className="pp-entry">
          <div className="pp-welcome">
            <span className="pp-sticker" aria-hidden="true">
              ✦
            </span>
            <Karamel className="pp-welcome-cat" />
            <h2>{c.lobby}</h2>
            <p>{c.waiting}</p>
          </div>
          <form
            className="pp-panel pp-entry-form"
            onSubmit={(e) => {
              e.preventDefault()
              enter()
            }}
          >
            <label htmlFor="pp-name">{c.name}</label>
            <input
              id="pp-name"
              autoComplete="off"
              maxLength={20}
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            {!validRoom && (
              <>
                <label htmlFor="pp-target">{c.target}</label>
                <select
                  id="pp-target"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                >
                  {[100, 500, 1000, 1500, 2000, 3000, 5000].map((n) => (
                    <option key={n} value={n}>
                      {n} {c.score}
                    </option>
                  ))}
                </select>
              </>
            )}
            <p className="pp-small">{c.language}</p>
            <button
              className="pp-button"
              disabled={!name.trim() || status === 'connecting'}
            >
              {status === 'connecting'
                ? c.connecting
                : validRoom
                  ? c.join
                  : c.create}
            </button>
            {room && (
              <button
                type="button"
                className="pp-button pp-secondary"
                onClick={exit}
              >
                {c.fresh}
              </button>
            )}
          </form>
        </section>
      ) : (
        <>
          <section className="pp-invite pp-panel">
            <label htmlFor="pp-invite">{c.invite}</label>
            <input
              id="pp-invite"
              readOnly
              value={invite}
              onFocus={(e) => e.target.select()}
            />
            <button
              className="pp-button pp-secondary"
              onClick={() => {
                void navigator.clipboard
                  ?.writeText(invite)
                  .then(() => setCopied(true))
                  .catch(() => setError('clipboard'))
                if (!navigator.clipboard) setError('clipboard')
              }}
            >
              {copied ? c.copied : c.copy}
            </button>
            <button className="pp-link" onClick={exit}>
              {c.leave}
            </button>
          </section>
          {!active && (
            <button
              className="pp-button"
              disabled={status === 'connecting'}
              onClick={() => connect({ type: 'join', room, name: name.trim() })}
            >
              {status === 'connecting' ? c.connecting : c.retry}
            </button>
          )}
          <div className="pp-studio">
            <aside className="pp-panel pp-roster">
              <h2>
                {c.roster} <span>{state.players.length}/8</span>
              </h2>
              <ol>
                {[...state.players]
                  .sort((a, b) => b.score - a.score)
                  .map((p, i) => (
                    <li key={p.id} className={p.id === you ? 'pp-me' : ''}>
                      <span className="pp-rank">{i + 1}</span>
                      <div>
                        <strong>
                          {p.name}
                          {p.id === you ? ` · ${c.you}` : ''}
                        </strong>
                        <small>
                          {p.id === state.host ? `${c.host} · ` : ''}
                          {p.id === state.drawer && state.phase === 'drawing'
                            ? c.drawer
                            : state.solved.includes(p.id)
                              ? c.solved
                              : state.phase === 'drawing' &&
                                  !state.eligible.includes(p.id)
                                ? c.queued
                                : ''}
                        </small>
                      </div>
                      <b>
                        {p.score}
                        <span className="sr-only"> {c.score}</span>
                      </b>
                    </li>
                  ))}
              </ol>
              <p className="pp-target">
                {c.target}: <strong>{state.target}</strong>
              </p>
            </aside>
            <section className="pp-desk">
              <div className="pp-round pp-panel">
                {state.phase === 'lobby' ? (
                  <>
                    <h2>{c.lobby}</h2>
                    <p>{state.players.length < 2 ? c.waiting : c.hostWait}</p>
                    {state.host === you && (
                      <button
                        className="pp-button"
                        disabled={!active || state.players.length < 2}
                        onClick={() => send({ type: 'start' })}
                      >
                        {c.start}
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <div className="pp-round-top">
                      <span>
                        {c.round} {state.round}
                      </span>
                      {state.deadline > 0 && (
                        <span aria-label={`${seconds} ${c.seconds}`}>
                          ◷ {seconds}s
                        </span>
                      )}
                    </div>
                    {state.phase === 'finished' ? (
                      <h2 aria-live="polite">
                        {state.winnerName} {c.wins}
                      </h2>
                    ) : (
                      <p>
                        {state.phase === 'reveal'
                          ? c.reveal
                          : mine
                            ? c.draw
                            : c.guessWord}
                      </p>
                    )}
                    <strong data-testid="drawing-word" className="pp-word">
                      {state.word ?? state.hint}
                    </strong>
                    {state.phase === 'reveal' && <p role="status">{c.next}</p>}
                    {state.phase === 'finished' && state.host === you && (
                      <button
                        className="pp-button"
                        disabled={!active || state.players.length < 2}
                        onClick={() => {
                          setGuess('')
                          send({ type: 'start' })
                        }}
                      >
                        {c.rematch}
                      </button>
                    )}
                  </>
                )}
              </div>
              <div className="pp-board-wrap">
                <DrawingBoard
                  strokes={board}
                  enabled={Boolean(drawing)}
                  color={color}
                  size={size}
                  label={c.board}
                  onStroke={(stroke) =>
                    send({ type: 'stroke', stroke, round: state.round })
                  }
                />
                {board.length === 0 && (
                  <div className="pp-blank" aria-hidden="true">
                    <Karamel className="pp-blank-cat" />
                    <span>{c.blank}</span>
                  </div>
                )}
              </div>
              <div className="pp-tools pp-panel">
                <fieldset disabled={!drawing}>
                  <legend className="sr-only">{c.color}</legend>
                  {colors.map((ink, i) => (
                    <button
                      key={ink}
                      type="button"
                      aria-label={
                        ink === '#ffffff' ? c.eraser : `${c.color} ${i + 1}`
                      }
                      aria-pressed={color === ink}
                      onClick={() => setColor(ink)}
                      className={`pp-swatch pp-swatch-${i}`}
                    >
                      <span aria-hidden="true">
                        {color === ink ? '✓' : ink === '#ffffff' ? '◇' : ''}
                      </span>
                    </button>
                  ))}
                </fieldset>
                <label className="sr-only" htmlFor="pp-brush">
                  {c.brush}
                </label>
                <select
                  id="pp-brush"
                  disabled={!drawing}
                  value={size}
                  onChange={(e) => setSize(Number(e.target.value))}
                >
                  {[4, 8, 16, 24].map((n) => (
                    <option key={n} value={n}>
                      {n}px
                    </option>
                  ))}
                </select>
                <button
                  className="pp-link"
                  disabled={!drawing}
                  onClick={() => {
                    setError('')
                    send({ type: 'clear', round: state.round })
                  }}
                >
                  {c.clear}
                </button>
              </div>
              <p className="pp-small">
                {mine
                  ? c.drawHelp
                  : state.phase === 'drawing' && !state.eligible.includes(you)
                    ? c.spectators
                    : state.solved.includes(you)
                      ? c.already
                      : c.guessHelp}
              </p>
            </section>
            <aside className="pp-panel pp-chat">
              <h2>{c.chat}</h2>
              <div
                className="pp-messages"
                role="log"
                aria-live="polite"
                aria-relevant="additions"
              >
                {state.messages.length === 0 ? (
                  <p className="pp-small">{c.noChat}</p>
                ) : (
                  state.messages.map((m, i) => (
                    <p
                      key={`${state.round}-${i}`}
                      className={m.correct ? 'pp-correct' : ''}
                    >
                      <strong>{m.name}</strong>{' '}
                      {m.correct ? c.correct : <span>{m.text}</span>}
                    </p>
                  ))
                )}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (canGuess && guess.trim()) {
                    send({
                      type: 'guess',
                      text: guess.trim(),
                      round: state.round,
                    })
                    setGuess('')
                    setError('')
                  }
                }}
              >
                <label htmlFor="pp-guess">{c.guess}</label>
                <input
                  id="pp-guess"
                  autoComplete="off"
                  maxLength={80}
                  disabled={!canGuess}
                  value={guess}
                  onChange={(e) => setGuess(e.target.value)}
                />
                <button
                  className="pp-button"
                  disabled={!canGuess || !guess.trim()}
                >
                  {c.send}
                </button>
              </form>
            </aside>
          </div>
        </>
      )}
      <details className="pp-guide pp-panel" open={!state}>
        <summary>{c.rulesTitle}</summary>
        <p>{c.rules}</p>
        <p className="pp-small">{c.privacy}</p>
        <Link to="/">karamel.games ↗</Link>
      </details>
    </main>
  )
}
