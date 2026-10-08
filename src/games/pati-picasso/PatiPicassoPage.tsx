import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import type { Language } from '../../i18n/language'
import { Karamel } from '../../ui/Karamel'
import { drawingCopy } from './copy'
import { useDrawingRoom } from './useDrawingRoom'
import { DrawingBoard, type DrawingBoardHandle } from './DrawingBoard'
import { DrawingLobbyEntry, type StudioSettings } from './DrawingLobbyEntry'
import {
  DEFAULT_ROOM_SETTINGS,
  isDrawingRoomId,
} from '../../../server/drawingSettings'
import { DrawingRoundPanel } from './DrawingRoundPanel'
import { RoomConfiguration } from './RoomConfiguration'
import { BRUSH_SIZES, DRAWING_COLORS, drawingShortcut } from './drawingTools'
import { DrawingSounds, drawingSoundEvents } from './drawingSounds'
import type { DrawingState } from '../../../server/drawingGame'
import { getBrowserStorage } from '../../platform/browserStorage'
import './patiPicasso.css'

const colors = DRAWING_COLORS
const muteKey = 'karamel.games.pati-picasso.sound-muted.v1'
export function PatiPicassoPage({ language }: { language: Language }) {
  const c = drawingCopy[language]
  const [params, setParams] = useSearchParams()
  const room = params.get('room') ?? ''
  const validRoom = isDrawingRoomId(room)
  const [name, setName] = useState('')
  const [settings, setSettings] = useState<StudioSettings>(() => ({
    ...DEFAULT_ROOM_SETTINGS,
    language,
    target: 1000,
  }))
  const [guess, setGuess] = useState('')
  const [color, setColor] = useState(colors[0])
  const [size, setSize] = useState(8)
  const [tool, setTool] = useState<'brush' | 'bucket'>('brush')
  const [copied, setCopied] = useState(false)
  const [clock, setClock] = useState(Date.now)
  const messages = useRef<HTMLDivElement>(null)
  const drawingBoard = useRef<DrawingBoardHandle>(null)
  const previousState = useRef<DrawingState | null>(null)
  const lastInk = useRef(colors[0])
  const [sounds] = useState(() => new DrawingSounds())
  const [muted, setMuted] = useState(() => {
    try {
      return getBrowserStorage().getItem(muteKey) === 'true'
    } catch {
      return false
    }
  })
  const {
    state,
    joinedRoom,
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
  const latestMessage = state?.messages.at(-1)?.id
  useEffect(() => {
    if (messages.current)
      messages.current.scrollTop = messages.current.scrollHeight
  }, [latestMessage])
  useEffect(() => {
    if (state && !muted)
      drawingSoundEvents(previousState.current, state).forEach((event) =>
        sounds.play(event),
      )
    previousState.current = state
  }, [state, sounds, muted])
  useEffect(() => () => sounds.dispose(), [sounds])
  const undo = useCallback(() => {
    if (!drawing) return
    drawingBoard.current?.finishStroke()
    send({ type: 'undo', round: state?.round })
  }, [drawing, send, state?.round])
  useEffect(() => {
    if (!drawing) return
    function keydown(event: KeyboardEvent) {
      const action = drawingShortcut(event)
      if (!action) return
      event.preventDefault()
      if (action.kind === 'color') {
        const ink = colors[action.index]
        if (ink !== '#ffffff') lastInk.current = ink
        setColor(ink)
      } else if (action.kind === 'size')
        setSize(
          (previous) =>
            BRUSH_SIZES[
              (BRUSH_SIZES.indexOf(previous) +
                action.direction +
                BRUSH_SIZES.length) %
                BRUSH_SIZES.length
            ],
        )
      else if (action.kind === 'tool') setTool(action.tool)
      else if (action.kind === 'undo') undo()
      else {
        setTool('brush')
        setColor((previous) =>
          previous === '#ffffff' ? lastInk.current : '#ffffff',
        )
      }
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [drawing, undo])
  const canGuess =
    active &&
    state?.phase === 'drawing' &&
    state.eligible.includes(you) &&
    !state.solved.includes(you)
  const invite = new URL(
    `/pati-picasso?room=${joinedRoom || room}`,
    window.location.origin,
  ).href
  function enter() {
    if (!muted) sounds.unlock()
    connect(
      {
        type: validRoom ? 'join' : 'create',
        ...(validRoom ? { room } : {}),
        name: name.trim(),
        ...settings,
      },
      (id) => setParams({ room: id }, { replace: true }),
    )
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
    <main
      className={
        state?.phase === 'drawing' && !mine ? 'pp-page pp-observing' : 'pp-page'
      }
    >
      <header className="pp-heading">
        <div>
          <p className="pp-eyebrow">{c.tag}</p>
          <h1>
            Pati Picasso<span aria-hidden="true"> ✎</span>
          </h1>
          <p>{c.intro}</p>
        </div>
        <div className="pp-heading-actions">
          <Karamel className="pp-mascot" />
          <button
            type="button"
            className="pp-sound-button"
            aria-label={c.sounds}
            aria-pressed={!muted}
            onClick={() => {
              const value = !muted
              setMuted(value)
              try {
                getBrowserStorage().setItem(muteKey, String(value))
              } catch {
                /* In-memory preference is still usable. */
              }
              if (value) sounds.silence()
              else sounds.unlock()
            }}
          >
            {muted ? '♫̸' : '♫'} {muted ? c.soundOff : c.soundOn}
          </button>
        </div>
      </header>
      {errorText && (
        <p role="alert" className="pp-error">
          {errorText}
        </p>
      )}
      {!state ? (
        <DrawingLobbyEntry
          language={language}
          name={name}
          onName={setName}
          settings={settings}
          onSettings={setSettings}
          joining={validRoom}
          loading={status === 'connecting'}
          hasRoom={Boolean(room)}
          onSubmit={enter}
          onFresh={exit}
          onPick={(id) => setParams({ room: id }, { replace: true })}
        />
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
          <RoomConfiguration state={state} language={language} />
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
                {c.roster}{' '}
                <span>
                  {state.players.length}/{state.maxPlayers}
                </span>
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
              <DrawingRoundPanel
                state={state}
                you={you}
                active={active}
                seconds={seconds}
                language={language}
                onHelp={() => send({ type: 'help', round: state.round })}
                onChoose={(word) => {
                  if (!muted) sounds.unlock()
                  send({ type: 'select', word, round: state.round })
                }}
                onStart={() => {
                  if (!muted) sounds.unlock()
                  setGuess('')
                  send({ type: 'start' })
                }}
              />
              <div className="pp-board-wrap">
                <DrawingBoard
                  ref={drawingBoard}
                  strokes={board}
                  enabled={Boolean(drawing)}
                  color={color}
                  size={size}
                  tool={tool}
                  onFill={(fill) =>
                    send({ type: 'fill', fill, round: state.round })
                  }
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
                <button
                  type="button"
                  className="pp-undo"
                  aria-label={c.undo}
                  title={c.undo}
                  disabled={!drawing || board.length === 0}
                  onClick={undo}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M9 5 4 10l5 5M4 10h10a6 6 0 0 1 0 12"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
                <fieldset disabled={!drawing} className="pp-tool-modes">
                  <legend className="sr-only">{c.tool}</legend>
                  <button
                    type="button"
                    aria-label={c.brushTool}
                    aria-pressed={tool === 'brush'}
                    onClick={() => setTool('brush')}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        d="m9 15 9-11 3 3-11 9M9 15c-5-1-2 5-6 5 5 1 8-1 7-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                  <button
                    type="button"
                    aria-label={c.bucketTool}
                    aria-pressed={tool === 'bucket'}
                    onClick={() => setTool('bucket')}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        d="m5 3 10 10M10 3l8 8-9 9-8-8 9-9Zm-7 11h12M20 15c-3 4-3 6 0 6s3-2 0-6Z"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </fieldset>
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
                      onClick={() => {
                        if (ink !== '#ffffff') lastInk.current = ink
                        setColor(ink)
                      }}
                      className={`pp-swatch pp-swatch-${i}`}
                    >
                      <span aria-hidden="true">
                        {color === ink ? '✓' : ink === '#ffffff' ? '◇' : ''}
                      </span>
                    </button>
                  ))}
                </fieldset>
                <fieldset disabled={!drawing} className="pp-brushes">
                  <legend className="sr-only">{c.brush}</legend>
                  {BRUSH_SIZES.map((n) => (
                    <button
                      type="button"
                      key={n}
                      className="pp-brush-button"
                      aria-label={`${c.brush} ${n}px`}
                      aria-pressed={size === n}
                      onClick={() => setSize(n)}
                    >
                      <svg
                        viewBox="0 0 32 32"
                        aria-hidden="true"
                        focusable="false"
                      >
                        <circle cx="16" cy="16" r={n / 2} fill="currentColor" />
                      </svg>
                      <span>{n}</span>
                    </button>
                  ))}
                </fieldset>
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
              {mine && <p className="pp-shortcuts">{c.shortcutHelp}</p>}
              {drawing && tool === 'bucket' && (
                <p className="pp-small">{c.bucketHelp}</p>
              )}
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
                ref={messages}
                className="pp-messages"
                role="log"
                aria-live="polite"
                aria-relevant="additions"
              >
                {state.messages.length === 0 ? (
                  <p className="pp-small">{c.noChat}</p>
                ) : (
                  state.messages.map((m) => (
                    <p key={m.id} className={m.correct ? 'pp-correct' : ''}>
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
