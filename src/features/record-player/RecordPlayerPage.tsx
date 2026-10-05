import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Language } from '../../i18n/language'
import { RECORDS, matchesRecord, type RecordTrack } from './records'
import { recordCopy } from './recordCopy'
import { Vinyl } from './Vinyl'
import { useRecordAudio } from './useRecordAudio'
import { useLocalRecords } from './useLocalRecords'
import { RecordShortcuts } from './RecordShortcuts'
import { RecordIcon } from './RecordIcon'
import './recordPlayer.css'

function time(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
}

function Player({
  initialIndex,
  tracks,
  language,
  onClose,
}: Readonly<{
  initialIndex: number
  tracks: readonly RecordTrack[]
  language: Language
  onClose: () => void
}>) {
  const copy = recordCopy[language]
  const {
    audio,
    index: activeIndex,
    status,
    position,
    duration,
    volume,
    repeat,
    setRepeat,
    shuffle,
    setShuffle,
    next,
    previous,
    select,
    toggle,
    seek,
    changeVolume,
    retry,
    mediaEvents,
  } = useRecordAudio(initialIndex, tracks)
  const record = tracks[activeIndex]
  const dialog = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const searchInput = useRef<HTMLInputElement>(null)
  const queueList = useRef<HTMLOListElement>(null)
  const currentQueueButton = useRef<HTMLButtonElement>(null)
  const [query, setQuery] = useState('')
  useEffect(() => {
    const list = queueList.current
    const button = currentQueueButton.current
    if (!list || !button) return
    const row = button.getBoundingClientRect()
    const viewport = list.getBoundingClientRect()
    if (row.top < viewport.top) list.scrollTop += row.top - viewport.top
    else if (row.bottom > viewport.bottom)
      list.scrollTop += row.bottom - viewport.bottom
  }, [activeIndex, query])
  useEffect(() => {
    const element = dialog.current
    element?.showModal?.()
    closeButton.current?.focus()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = overflow
      element?.close?.()
    }
  }, [])
  const playing = status === 'playing'
  const active = playing || status === 'loading'
  return (
    <dialog
      ref={dialog}
      open={
        typeof HTMLDialogElement.prototype.showModal !== 'function'
          ? true
          : undefined
      }
      className="record-workspace"
      tabIndex={-1}
      aria-label={copy.player}
      onPointerDown={(event) => {
        if (
          event.target instanceof HTMLElement &&
          !event.target.closest('button, input, textarea, a, select, label')
        )
          dialog.current?.focus({ preventScroll: true })
      }}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          onClose()
        }
        if (event.altKey || event.ctrlKey || event.metaKey || event.repeat)
          return
        if (
          event.target instanceof HTMLElement &&
          (event.target.isContentEditable ||
            event.target.closest('button, input, textarea, a, select, summary'))
        )
          return
        if (event.key === ' ' || event.code === 'Space') {
          event.preventDefault()
          toggle()
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          if (event.key === 'ArrowLeft') previous()
          else next()
        } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
          event.preventDefault()
          changeVolume(volume + (event.key === 'ArrowUp' ? 0.05 : -0.05))
        } else if (event.key === '/') {
          event.preventDefault()
          searchInput.current?.focus()
        }
      }}
    >
      <audio ref={audio} preload="metadata" loop={repeat} {...mediaEvents} />
      <header className="record-player-header">
        <button ref={closeButton} aria-label={copy.back} onClick={onClose}>
          ← {copy.back}
        </button>
        <span>{copy.room}</span>
      </header>
      <div className="record-player-layout">
        <section className="record-deck-section" aria-label={copy.player}>
          <p className="record-eyebrow" role="status">
            {copy[status]}
          </p>
          <h2>{record.title}</h2>
          <p className="record-artist">
            {record.local ? copy.privateFile : record.artist}{' '}
            <span>{record.genre && `· ${record.genre}`}</span>
          </p>
          <div className={`turntable ${playing ? 'turntable-playing' : ''}`}>
            <div className="turntable-brand">
              karamel <span>Hi-Fi / 01</span>
            </div>
            <button
              className="turntable-platter"
              aria-label={copy.tonearm}
              onClick={toggle}
            >
              <Vinyl record={record} spinning={playing} />
            </button>
            <button
              className="turntable-arm"
              onClick={toggle}
              aria-label={copy.tonearm}
            >
              <span className="tonearm-pivot" />
              <span className="tonearm-shaft" />
              <span className="tonearm-head" />
            </button>
            <span
              className={`turntable-led ${playing ? 'lit' : ''}`}
              aria-hidden="true"
            />
            <span className="turntable-speed">
              33⅓ <span>STEREO</span>
            </span>
          </div>
          <div className="record-controls">
            <div className="record-progress">
              <label className="sr-only" htmlFor="record-seek">
                {copy.seek}
              </label>
              <input
                id="record-seek"
                type="range"
                min="0"
                max={duration || 1}
                step="0.1"
                value={Math.min(position, duration || 1)}
                disabled={!duration}
                onChange={(event) => seek(Number(event.target.value))}
              />
              <div>
                <span>{time(position)}</span>
                <span>{time(duration)}</span>
              </div>
            </div>
            <div className="record-transport">
              <button
                className="record-mode record-shuffle"
                aria-label={copy.shuffle}
                aria-pressed={shuffle}
                onClick={() => setShuffle(!shuffle)}
              >
                <RecordIcon name="shuffle" />
              </button>
              <button aria-label={copy.previous} onClick={previous}>
                <RecordIcon name="previous" />
              </button>
              <button
                className="record-play"
                aria-label={playing ? copy.pause : copy.play}
                onClick={toggle}
              >
                <RecordIcon
                  name={active ? (playing ? 'pause' : 'loading') : 'play'}
                />
              </button>
              <button aria-label={copy.next} onClick={() => next()}>
                <RecordIcon name="next" />
              </button>
              <button
                className="record-mode record-repeat"
                aria-label={copy.repeat}
                aria-pressed={repeat}
                onClick={() => setRepeat(!repeat)}
              >
                <RecordIcon name="repeat" />
              </button>
            </div>
            <label className="record-volume">
              {copy.volume}
              <input
                aria-label={copy.volume}
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={(event) => changeVolume(Number(event.target.value))}
              />
              <span>{Math.round(volume * 100)}%</span>
            </label>
          </div>
          {status === 'error' && (
            <div className="record-error">
              <p role="alert">{copy.error}</p>
              <button onClick={retry}>{copy.retry}</button>
            </div>
          )}
          <p className="record-instructions">{copy.instructions}</p>
        </section>
        <aside className="record-queue">
          <p className="record-eyebrow">{copy.queueHint}</p>
          <h2>
            {copy.queue} <span>{tracks.length}</span>
          </h2>
          <label className="record-search">
            <span className="sr-only">{copy.search}</span>
            <input
              ref={searchInput}
              type="search"
              placeholder={copy.search}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <ol ref={queueList}>
            {tracks.map(
              (item, index) =>
                matchesRecord(item, query) && (
                  <li key={item.id}>
                    <button
                      ref={
                        index === activeIndex ? currentQueueButton : undefined
                      }
                      aria-label={copy.select(item.title)}
                      aria-current={index === activeIndex ? 'true' : undefined}
                      onClick={() => select(index)}
                    >
                      <Vinyl record={item} />
                      <span className="queue-track-text">
                        <strong>{item.title}</strong>
                        <span>
                          {item.local ? copy.privateFile : item.artist}
                        </span>
                      </span>
                      <span className="queue-number">
                        {index === activeIndex ? (
                          <RecordIcon name="music" />
                        ) : (
                          String(index + 1).padStart(2, '0')
                        )}
                      </span>
                    </button>
                  </li>
                ),
            )}
          </ol>
          {!tracks.some((item) => matchesRecord(item, query)) && (
            <p className="record-empty" role="status">
              {copy.empty}
            </p>
          )}
          <RecordShortcuts language={language} />
          <div className="record-credits">
            <h3>{copy.credits}</h3>
            {record.local ? (
              <>
                <p>{copy.privateFile}</p>
                <p>{copy.privateDetails}</p>
              </>
            ) : (
              <>
                <p>
                  {record.title} — {record.artist}
                </p>
                <p>
                  {copy.composed}: {record.composer}
                </p>
                <p>
                  <a href={record.source} target="_blank" rel="noreferrer">
                    {copy.source} ↗
                  </a>{' '}
                  ·{' '}
                  <a href={record.licenseUrl} target="_blank" rel="noreferrer">
                    {record.license}
                  </a>
                </p>
                <p>{copy.unchanged}</p>
              </>
            )}
          </div>
        </aside>
      </div>
    </dialog>
  )
}

export function RecordPlayerPage({
  language,
}: Readonly<{ language: Language }>) {
  const [selected, setSelected] = useState<number | null>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const copy = recordCopy[language]
  const local = useLocalRecords()
  const tracks = useMemo(() => [...RECORDS, ...local.records], [local.records])
  const [query, setQuery] = useState('')
  const [importStatus, setImportStatus] = useState('')
  useEffect(() => {
    if (selected === null) trigger.current?.focus()
  }, [selected])
  return (
    <main className="record-room">
      <div className="record-room-inner">
        <div className="record-room-top">
          <Link to="/">← {copy.home}</Link>
          <span>{copy.room}</span>
        </div>
        <header className="record-room-heading">
          <p className="record-eyebrow">{copy.kicker}</p>
          <h1>
            {copy.title}
            <span aria-hidden="true">✦</span>
          </h1>
          <p>{copy.intro}</p>
        </header>
        <section aria-labelledby="collection-title">
          <div className="record-collection-heading">
            <h2 id="collection-title">{copy.collection}</h2>
            <span>{copy.count(tracks.length)}</span>
          </div>
          <div className="record-library-tools">
            <label className="record-search">
              <span className="sr-only">{copy.search}</span>
              <input
                type="search"
                placeholder={copy.search}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <label className="record-import">
              ＋ {copy.addFiles}
              <input
                aria-label={copy.addFiles}
                className="sr-only"
                type="file"
                multiple
                accept="audio/*,.mp3,.wav,.ogg,.oga,.m4a,.aac,.flac,.opus,.webm"
                onChange={(event) => {
                  if (event.target.files) {
                    const result = local.add(event.target.files)
                    setImportStatus(
                      copy.imported(result.added, result.rejected),
                    )
                    if (result.added) setQuery('')
                  }
                  event.target.value = ''
                }}
              />
            </label>
          </div>
          <p className="record-import-hint">{copy.importHint}</p>
          {importStatus && (
            <p className="record-import-status" role="status">
              {importStatus}
            </p>
          )}
          <div className="record-gallery">
            {tracks.map(
              (record, index) =>
                matchesRecord(record, query) && (
                  <article
                    className={`record-card record-card-${index}`}
                    key={record.id}
                  >
                    <button
                      aria-label={copy.open(record.title)}
                      onClick={(event) => {
                        trigger.current = event.currentTarget
                        setSelected(index)
                      }}
                    >
                      <span
                        className="record-sleeve"
                        style={
                          index >= 4 ? { background: record.color } : undefined
                        }
                      >
                        <span className="record-sleeve-note">
                          {record.year} / {record.genre}
                        </span>
                        <Vinyl record={record} />
                        <span className="record-sleeve-footer">
                          {copy.tag}
                          <span>↗</span>
                        </span>
                      </span>
                      <span className="record-card-title">{record.title}</span>
                      <span className="record-card-artist">
                        {record.local ? copy.privateFile : record.artist}
                      </span>
                    </button>
                    {record.local && (
                      <button
                        className="record-remove"
                        aria-label={copy.remove(record.title)}
                        onClick={() => local.remove(record.id)}
                      >
                        × {copy.remove(record.title)}
                      </button>
                    )}
                  </article>
                ),
            )}
          </div>
          {!tracks.some((record) => matchesRecord(record, query)) && (
            <p className="record-empty" role="status">
              {copy.empty}
            </p>
          )}
          <p className="record-gallery-foot">
            {copy.hint}
            <span>{copy.free}</span>
          </p>
        </section>
      </div>
      {selected !== null && (
        <Player
          initialIndex={selected}
          tracks={tracks}
          language={language}
          onClose={() => {
            setSelected(null)
          }}
        />
      )}
    </main>
  )
}
