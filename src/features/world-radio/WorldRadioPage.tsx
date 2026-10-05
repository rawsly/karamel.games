import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import type { Language } from '../../i18n/language'
import { translations } from '../../i18n/translations'
import {
  shouldPauseAutoRotation,
  type WorldRadioPlaybackState,
} from './globeScene'
import {
  FACT_DISPLAY_DURATION,
  createFactDeck,
  getFactDelay,
} from './radioFacts'
import { ListeningKaramel } from './ListeningKaramel'
import { WorldGlobe } from './WorldGlobe'
import { KaramelPin } from './KaramelPin'
import { StationSearch } from './StationSearch'
import { RadioShortcuts } from './RadioShortcuts'
import { SpaceBackdrop } from './SpaceBackdrop'
import { getCountryName, selectGlobeStations } from './globeLayout'
import {
  RADIO_STATIONS,
  loadCountryRadioStations,
  loadWorldwideRadioStations,
  type RadioStation,
} from './radioStations'

type PlayerIconName = 'pause' | 'play' | 'stop'

const DEFAULT_RADIO_VOLUME = 35

function PlayerIcon({ name }: Readonly<{ name: PlayerIconName }>) {
  if (name === 'pause') {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
        <path
          d="M7 5v14M17 5v14"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="3"
        />
      </svg>
    )
  }

  if (name === 'stop') {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
        <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />
      </svg>
    )
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
      <path d="m8 5 11 7-11 7Z" fill="currentColor" />
    </svg>
  )
}

export function WorldRadioPage({ language }: Readonly<{ language: Language }>) {
  const copy = translations[language].worldRadio
  const [searchOpen, setSearchOpen] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)
  const playbackAttemptRef = useRef(0)
  const playbackIntentRef = useRef(false)
  const tuningTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [unsupportedStream, setUnsupportedStream] = useState(false)
  const [catalogAttempt, setCatalogAttempt] = useState(0)
  const [countryAttempt, setCountryAttempt] = useState(0)
  const [clusterStations, setClusterStations] = useState<
    readonly RadioStation[] | null
  >(null)
  const [browsingOverview, setBrowsingOverview] = useState(true)
  const countryCacheRef = useRef(new Map<string, readonly RadioStation[]>())
  const [selectedStation, setSelectedStation] = useState<RadioStation | null>(
    null,
  )
  const [playbackState, setPlaybackState] =
    useState<WorldRadioPlaybackState>('idle')
  const [volume, setVolume] = useState(DEFAULT_RADIO_VOLUME)
  const [activeFactIndex, setActiveFactIndex] = useState<number | null>(null)
  const [stations, setStations] =
    useState<readonly RadioStation[]>(RADIO_STATIONS)
  const [catalogState, setCatalogState] = useState<
    'loading' | 'live' | 'fallback'
  >('loading')
  const [countryStations, setCountryStations] =
    useState<readonly RadioStation[]>(RADIO_STATIONS)
  const [countryCatalogState, setCountryCatalogState] = useState<
    'idle' | 'loading' | 'ready' | 'empty' | 'error'
  >('idle')
  const stationsRef = useRef(stations)
  const factDeckRef = useRef<number[]>([])
  const lastFactIndexRef = useRef<number | null>(null)
  const isListening = playbackState === 'playing'
  const selectedCountryCode = selectedStation?.countryCode
  const countryIsOpen = Boolean(
    selectedStation && !browsingOverview && !clusterStations,
  )
  const visibleStations =
    clusterStations ?? (countryIsOpen ? countryStations : stations)
  const searchableStations = useMemo(
    () =>
      Array.from(
        new Map(
          [...stations, ...countryStations].map((station) => [
            station.id,
            station,
          ]),
        ).values(),
      ),
    [stations, countryStations],
  )
  const selectedCountryName = selectedStation
    ? getCountryName(selectedStation.countryCode, language)
    : ''
  const stationsHeading = clusterStations
    ? copy.clusterHeading
    : countryIsOpen
      ? copy.stationsInCountry(selectedCountryName)
      : copy.stationsHeading
  const globeStations = useMemo(
    () =>
      selectGlobeStations(
        stations,
        browsingOverview
          ? selectedStation
            ? [selectedStation]
            : []
          : countryStations,
        selectedStation?.id,
      ),
    [stations, countryStations, selectedStation, browsingOverview],
  )

  useEffect(() => {
    stationsRef.current = stations
  }, [stations])

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume / 100
  }, [volume])

  useEffect(() => {
    const controller = new AbortController()
    void loadWorldwideRadioStations(controller.signal)
      .then((worldwideStations) => {
        if (controller.signal.aborted) return
        setStations(worldwideStations)
        setCatalogState('live')
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        if (error instanceof DOMException && error.name === 'AbortError') return
        setCatalogState('fallback')
      })
    return () => controller.abort()
  }, [catalogAttempt])

  useEffect(() => {
    if (!selectedCountryCode) return

    const controller = new AbortController()
    let active = true
    const knownStations = [...stationsRef.current, ...RADIO_STATIONS].filter(
      (station, index, all) =>
        station.countryCode === selectedCountryCode &&
        all.findIndex((candidate) => candidate.id === station.id) === index,
    )
    void Promise.resolve().then(() => {
      if (!active) return
      setCountryStations(knownStations)
      setCountryCatalogState('loading')
    })
    const cached = countryCacheRef.current.get(selectedCountryCode)
    void (
      cached
        ? Promise.resolve(cached)
        : loadCountryRadioStations(selectedCountryCode, controller.signal)
    )
      .then((loadedStations) => {
        if (!active) return
        countryCacheRef.current.set(selectedCountryCode, loadedStations)
        const mergedStations = [...loadedStations, ...knownStations].filter(
          (station, index, all) =>
            all.findIndex((candidate) => candidate.id === station.id) === index,
        )
        setCountryStations(mergedStations)
        setCountryCatalogState(loadedStations.length ? 'ready' : 'empty')
      })
      .catch((error: unknown) => {
        if (!active) return
        if (error instanceof DOMException && error.name === 'AbortError') return
        setCountryCatalogState('error')
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [selectedCountryCode, countryAttempt])

  const clearTuningTimer = useCallback(() => {
    if (tuningTimerRef.current !== null) clearTimeout(tuningTimerRef.current)
    tuningTimerRef.current = null
  }, [])

  const failPlayback = useCallback(() => {
    if (!playbackIntentRef.current) return
    playbackIntentRef.current = false
    clearTuningTimer()
    audioRef.current?.pause()
    setActiveFactIndex(null)
    setPlaybackState('error')
  }, [clearTuningTimer])

  const waitForPlayback = useCallback(() => {
    if (!playbackIntentRef.current) return
    setActiveFactIndex(null)
    setPlaybackState('loading')
    if (tuningTimerRef.current !== null) return
    tuningTimerRef.current = setTimeout(failPlayback, 15_000)
  }, [failPlayback])

  const beginPlayback = useCallback(
    (station: RadioStation) => {
      const audio = audioRef.current
      if (!audio) return
      const attempt = ++playbackAttemptRef.current
      playbackIntentRef.current = false
      clearTuningTimer()
      setActiveFactIndex(null)
      const unsupported = Boolean(
        station.hls && !audio.canPlayType('application/vnd.apple.mpegurl'),
      )
      setUnsupportedStream(unsupported)
      if (unsupported) {
        audio.pause()
        audio.removeAttribute('src')
        audio.load()
        setPlaybackState('error')
        return
      }
      playbackIntentRef.current = true
      setPlaybackState('loading')
      if (audio.src !== station.streamUrl) audio.src = station.streamUrl
      tuningTimerRef.current = setTimeout(() => {
        if (attempt !== playbackAttemptRef.current) return
        playbackIntentRef.current = false
        audio.pause()
        setActiveFactIndex(null)
        setPlaybackState('error')
      }, 15_000)
      void audio.play().catch(() => {
        if (attempt !== playbackAttemptRef.current) return
        playbackIntentRef.current = false
        clearTuningTimer()
        setActiveFactIndex(null)
        setPlaybackState('error')
      })
    },
    [clearTuningTimer],
  )

  const playStation = useCallback(
    (station: RadioStation) => {
      setClusterStations(null)
      setBrowsingOverview(false)
      setSelectedStation(station)
      beginPlayback(station)
    },
    [beginPlayback],
  )

  const pauseStation = useCallback(() => {
    playbackAttemptRef.current++
    playbackIntentRef.current = false
    clearTuningTimer()
    audioRef.current?.pause()
    setActiveFactIndex(null)
    setPlaybackState('paused')
  }, [clearTuningTimer])

  const resumeStation = useCallback(() => {
    if (!selectedStation) return
    const latestStation =
      [...countryStations, ...stations].find(
        (station) => station.id === selectedStation.id,
      ) ?? selectedStation
    setSelectedStation(latestStation)
    beginPlayback(latestStation)
  }, [selectedStation, beginPlayback, countryStations, stations])

  const stopStation = () => {
    playbackAttemptRef.current++
    playbackIntentRef.current = false
    clearTuningTimer()
    const audio = audioRef.current
    if (audio) {
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
    }
    setSelectedStation(null)
    setActiveFactIndex(null)
    setPlaybackState('idle')
  }

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (searchOpen) return
      if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return
      const target = event.target
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.closest('input, textarea, select, button, a'))
      ) {
        return
      }

      if (event.key === '/') {
        event.preventDefault()
        setSearchOpen(true)
        return
      }
      if (event.key === ' ') {
        event.preventDefault()
        if (playbackState === 'playing' || playbackState === 'loading') {
          pauseStation()
        } else if (selectedStation) {
          resumeStation()
        } else {
          playStation(stations[0])
        }
        return
      }

      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault()
        if (visibleStations.length === 0) return
        const currentIndex = selectedStation
          ? visibleStations.findIndex(
              (station) => station.id === selectedStation.id,
            )
          : -1
        const direction = event.key === 'ArrowLeft' ? -1 : 1
        const nextIndex =
          (currentIndex + direction + visibleStations.length) %
          visibleStations.length
        playStation(visibleStations[nextIndex])
        return
      }

      if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        event.preventDefault()
        const change = event.key === 'ArrowUp' ? 5 : -5
        setVolume((current) => Math.min(100, Math.max(0, current + change)))
      }
    }

    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [
    searchOpen,
    countryStations,
    pauseStation,
    playbackState,
    playStation,
    resumeStation,
    selectedStation,
    stations,
    visibleStations,
  ])

  useEffect(() => {
    if (!isListening) return

    const timeout = window.setTimeout(
      () => {
        if (activeFactIndex !== null) {
          setActiveFactIndex(null)
          return
        }

        if (factDeckRef.current.length === 0) {
          factDeckRef.current = createFactDeck(copy.facts.length)
          if (
            factDeckRef.current.length > 1 &&
            factDeckRef.current[0] === lastFactIndexRef.current
          ) {
            ;[factDeckRef.current[0], factDeckRef.current[1]] = [
              factDeckRef.current[1],
              factDeckRef.current[0],
            ]
          }
        }

        const nextFactIndex = factDeckRef.current.shift()
        if (nextFactIndex === undefined) return
        lastFactIndexRef.current = nextFactIndex
        setActiveFactIndex(nextFactIndex)
      },
      activeFactIndex === null ? getFactDelay() : FACT_DISPLAY_DURATION,
    )

    return () => window.clearTimeout(timeout)
  }, [activeFactIndex, copy.facts.length, isListening])

  useEffect(() => {
    const audio = audioRef.current
    const playbackAttempt = playbackAttemptRef
    return () => {
      playbackAttempt.current++
      playbackIntentRef.current = false
      clearTuningTimer()
      audio?.pause()
      audio?.removeAttribute('src')
      audio?.load()
    }
  }, [clearTuningTimer])

  return (
    <main className="relative isolate min-h-svh overflow-hidden bg-[#050817] text-white">
      <SpaceBackdrop />
      <WorldGlobe
        label={copy.globeLabel}
        language={language}
        stations={globeStations}
        selectedStationId={selectedStation?.id ?? null}
        isAutoRotationPaused={shouldPauseAutoRotation(playbackState)}
        onSelectStation={playStation}
        onSelectCluster={setClusterStations}
      />
      <audio
        ref={audioRef}
        preload="none"
        onPlaying={() => {
          if (!playbackIntentRef.current) return
          clearTuningTimer()
          setPlaybackState('playing')
        }}
        onWaiting={waitForPlayback}
        onStalled={waitForPlayback}
        onEnded={failPlayback}
        onError={failPlayback}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,transparent_0%,transparent_25%,rgba(5,8,23,0.18)_55%,rgba(5,8,23,0.5)_100%)]"
      />

      <div className="pointer-events-none relative z-10 flex min-h-svh flex-col p-5 sm:p-8 lg:p-10">
        <div className="pointer-events-auto flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 bg-[#0b1230]/75 px-4 font-black text-white shadow-lg backdrop-blur-md transition hover:border-caramel/70 hover:bg-[#111b43] focus-visible:ring-4 focus-visible:ring-caramel/50 focus-visible:outline-none"
          >
            <span aria-hidden="true">←</span> {copy.backToArcade}
          </Link>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="min-h-11 rounded-full border border-caramel/40 bg-[#0b1230]/75 px-4 py-2 text-sm font-black text-caramel-light focus-visible:ring-4 focus-visible:ring-caramel"
          >
            {copy.searchStations}
          </button>
        </div>

        <section className="world-radio-intro absolute top-24 right-5 left-5 lg:top-28 lg:right-96 lg:left-10">
          <p className="sr-only">{copy.kicker}</p>
          <h1 className="font-display text-2xl leading-tight font-black tracking-[-0.03em] text-balance sm:text-3xl lg:text-4xl">
            {copy.title}
          </h1>
          <p className="mt-2 hidden max-w-xl text-sm leading-relaxed font-semibold text-white/65 lg:block">
            {copy.introduction}
          </p>
          <p className="sr-only">{copy.catGuide}</p>
        </section>
        <div className="world-radio-map-guide absolute bottom-6 left-10 hidden flex-wrap gap-3 lg:flex">
          <p className="rounded-full border border-white/20 bg-[#0b1230]/75 px-4 py-2 text-sm font-bold text-white/85 backdrop-blur-md">
            <span aria-hidden="true">↻</span> {copy.instructions}
          </p>
          <p className="rounded-full border border-caramel/30 bg-caramel/10 px-4 py-2 text-sm font-bold text-caramel-light backdrop-blur-md">
            <span aria-hidden="true">●</span> {copy.status}
          </p>
        </div>

        <aside className="pointer-events-auto absolute top-40 right-4 z-20 w-[min(20rem,calc(100%-2rem))] lg:top-28 lg:right-10">
          <div className="rounded-3xl border border-white/20 bg-[#0b1230]/88 p-3 shadow-[0_18px_60px_rgba(0,0,0,0.4)] backdrop-blur-xl sm:p-4">
            <h2 className="font-display text-sm font-black tracking-[0.13em] text-caramel-light uppercase">
              {stationsHeading}
            </h2>
            <p role="status" className="mt-1 text-xs font-bold text-white/55">
              {clusterStations
                ? copy.countryCatalogCoverage(clusterStations.length)
                : countryIsOpen
                  ? countryCatalogState === 'loading'
                    ? copy.countryCatalogLoading(selectedCountryName)
                    : countryCatalogState === 'error'
                      ? copy.countryCatalogError
                      : countryCatalogState === 'empty'
                        ? copy.countryCatalogEmpty
                        : copy.countryCatalogCoverage(countryStations.length)
                  : catalogState === 'loading'
                    ? copy.catalogLoading
                    : catalogState === 'fallback'
                      ? copy.catalogFallback
                      : copy.catalogCoverage(
                          stations.length,
                          new Set(
                            stations.map((station) => station.countryCode),
                          ).size,
                        )}
            </p>
            {((!countryIsOpen &&
              !clusterStations &&
              catalogState === 'fallback') ||
              (countryIsOpen && countryCatalogState === 'error')) && (
              <button
                type="button"
                className="mt-2 rounded-full border border-caramel/40 px-3 py-2 text-xs font-bold text-caramel-light focus-visible:outline-2 focus-visible:outline-caramel"
                onClick={() => {
                  if (countryIsOpen && selectedStation) {
                    countryCacheRef.current.delete(selectedStation.countryCode)
                    setCountryCatalogState('loading')
                    setCountryAttempt((attempt) => attempt + 1)
                  } else {
                    setCatalogState('loading')
                    setCatalogAttempt((attempt) => attempt + 1)
                  }
                }}
              >
                {copy.retryDirectory}
              </button>
            )}
            {(countryIsOpen || clusterStations) && (
              <button
                type="button"
                onClick={() => {
                  setBrowsingOverview(true)
                  setClusterStations(null)
                }}
                className="mt-2 rounded-full border border-white/20 px-3 py-2 text-xs font-bold text-white/75 focus-visible:outline-2 focus-visible:outline-caramel"
              >
                {copy.allStations}
              </button>
            )}
            <ul
              aria-label={stationsHeading}
              className="world-radio-station-list mt-3 flex max-h-32 gap-2 overflow-x-auto pb-2 sm:max-h-52 sm:flex-col sm:overflow-x-hidden sm:overflow-y-auto sm:pr-2 sm:pb-0 lg:max-h-36"
            >
              {visibleStations.map((station) => {
                const selected = station.id === selectedStation?.id
                return (
                  <li key={station.id} className="shrink-0 sm:shrink">
                    <button
                      type="button"
                      aria-label={copy.playStation(station.name)}
                      aria-pressed={selected}
                      onClick={() => playStation(station)}
                      className={`w-44 rounded-2xl border px-3 py-2 text-left transition focus-visible:ring-4 focus-visible:ring-caramel/50 focus-visible:outline-none sm:w-full ${selected ? 'border-[#78e4d5] bg-[#78e4d5]/15' : 'border-white/15 bg-white/5 hover:border-caramel/60 hover:bg-white/10'}`}
                    >
                      <span className="block text-sm font-black text-white">
                        <span
                          aria-hidden="true"
                          className="mr-2 text-caramel-light"
                        >
                          <KaramelPin className="inline-block size-5 align-middle" />
                        </span>
                        {station.name}
                      </span>
                      <span className="mt-0.5 block text-xs font-bold text-white/55">
                        {copy.playingFrom(
                          station.city || station.region || '',
                          getCountryName(station.countryCode, language),
                        )}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
          <RadioShortcuts language={language} />
        </aside>

        <section
          aria-label={copy.nowPlaying}
          className="pointer-events-auto absolute right-4 bottom-4 left-4 z-30 mx-auto max-w-xl rounded-3xl border-2 border-caramel/50 bg-[#0b1230]/95 p-3 shadow-[5px_5px_0_rgba(245,166,35,0.3)] backdrop-blur-xl sm:p-4 lg:right-10 lg:bottom-7 lg:left-auto lg:mx-0 lg:w-80"
        >
          <div className="grid grid-cols-[2.75rem_minmax(0,1fr)_auto] items-start gap-3">
            <span
              aria-hidden="true"
              className="grid size-11 shrink-0 place-items-center rounded-full bg-caramel text-xl text-ink"
            >
              {playbackState === 'playing' ? '♫' : '🐾'}
            </span>
            <div data-testid="world-radio-player-details" className="min-w-0">
              <p className="text-[0.65rem] font-black tracking-[0.16em] text-[#78e4d5] uppercase">
                {copy.nowPlaying}
              </p>
              <p className="truncate font-display text-base font-black text-white">
                {selectedStation?.name ?? copy.nothingPlaying}
              </p>
              {playbackState === 'loading' && (
                <p className="text-xs font-bold text-white/60">
                  {copy.loadingStation}
                </p>
              )}
              {playbackState === 'error' && (
                <p role="alert" className="text-pink-soft text-xs font-bold">
                  {unsupportedStream
                    ? copy.unsupportedStream
                    : copy.streamError}
                </p>
              )}
            </div>
            <div
              data-testid="world-radio-host"
              data-listening={isListening}
              className="world-radio-host flex shrink-0 flex-col items-center"
            >
              <span className="sr-only">{copy.hostStatus}</span>
              <div className="w-14">
                <ListeningKaramel />
              </div>
              <div aria-hidden="true" className="flex h-3 items-end gap-0.5">
                {[2, 5, 8, 5, 3].map((height, index) => (
                  <span
                    key={index}
                    className="world-radio-equalizer-bar w-0.5 rounded-full bg-[#78e4d5]"
                    style={{
                      height: `${height}px`,
                      animationDelay: `${index * -90}ms`,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
          <div
            data-testid="world-radio-player-controls"
            className="mt-3 flex items-center gap-2"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-4 shrink-0 text-caramel-light"
            >
              <path
                d="M4 10v4h4l5 4V6L8 10H4Zm12-1.5c1.5 1.8 1.5 5.2 0 7"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
              />
            </svg>
            <label className="flex min-w-0 flex-1 items-center">
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                aria-label={copy.volume}
                onChange={(event) => setVolume(Number(event.target.value))}
                className="h-2 min-w-0 flex-1 cursor-pointer accent-caramel"
              />
            </label>
            <output className="w-8 text-right text-white/55">{volume}%</output>
            <div
              data-testid="world-radio-player-actions"
              className="flex shrink-0 gap-2"
            >
              {playbackState === 'playing' || playbackState === 'loading' ? (
                <button
                  type="button"
                  onClick={pauseStation}
                  aria-label={copy.pause}
                  title={copy.pause}
                  className="grid size-11 place-items-center rounded-full border border-white/20 text-white transition hover:bg-white/10 focus-visible:ring-4 focus-visible:ring-caramel/50 focus-visible:outline-none"
                >
                  <PlayerIcon name="pause" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={resumeStation}
                  disabled={!selectedStation}
                  aria-label={
                    playbackState === 'error' ? copy.retryStation : copy.resume
                  }
                  title={
                    playbackState === 'error' ? copy.retryStation : copy.resume
                  }
                  className="grid size-11 place-items-center rounded-full border border-white/20 text-white transition hover:not-disabled:bg-white/10 focus-visible:ring-4 focus-visible:ring-caramel/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <PlayerIcon name="play" />
                </button>
              )}
              <button
                type="button"
                onClick={stopStation}
                disabled={!selectedStation}
                aria-label={copy.stop}
                title={copy.stop}
                className="grid size-11 place-items-center rounded-full bg-caramel text-ink transition hover:not-disabled:bg-caramel-light focus-visible:ring-4 focus-visible:ring-white/60 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-35"
              >
                <PlayerIcon name="stop" />
              </button>
            </div>
          </div>
          <RadioShortcuts language={language} compact />
        </section>

        {activeFactIndex !== null && (
          <aside
            role="status"
            aria-live="polite"
            aria-label={copy.factLabel}
            className="world-radio-fact pointer-events-auto absolute right-4 bottom-28 left-4 z-40 rounded-3xl border-2 border-[#78e4d5]/70 bg-[#101a40]/95 p-4 pr-12 shadow-[5px_5px_0_rgba(120,228,213,0.25)] backdrop-blur-xl sm:left-auto sm:w-80 lg:right-64 lg:bottom-52"
          >
            <p className="text-xs font-black tracking-[0.16em] text-caramel-light uppercase">
              <span aria-hidden="true">🐾</span> {copy.factLabel}
            </p>
            <p className="mt-1 text-sm leading-relaxed font-bold text-white/85">
              {copy.facts[activeFactIndex]}
            </p>
            <button
              type="button"
              aria-label={copy.dismissFact}
              title={copy.dismissFact}
              onClick={() => setActiveFactIndex(null)}
              className="absolute top-2 right-2 grid size-11 place-items-center rounded-full text-white/65 transition hover:bg-white/10 hover:text-white focus-visible:ring-4 focus-visible:ring-caramel/50 focus-visible:outline-none"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
                <path
                  d="m7 7 10 10M17 7 7 17"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="2.5"
                />
              </svg>
            </button>
          </aside>
        )}
      </div>
      {searchOpen && (
        <StationSearch
          stations={searchableStations}
          language={language}
          onClose={() => setSearchOpen(false)}
          onSelect={playStation}
        />
      )}
    </main>
  )
}
