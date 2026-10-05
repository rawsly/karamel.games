import { useEffect, useRef, useState } from 'react'
import { RECORDS, type RecordTrack } from './records'

export function useRecordAudio(
  initialIndex: number,
  tracks: readonly RecordTrack[] = RECORDS,
) {
  const audio = useRef<HTMLAudioElement>(null)
  const request = useRef(0)
  const intent = useRef(false)
  const [index, setIndex] = useState(initialIndex)
  const [status, setStatus] = useState<
    'ready' | 'loading' | 'playing' | 'paused' | 'error'
  >('ready')
  const [position, setPosition] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.7)
  const [repeat, setRepeat] = useState(false)
  const [shuffle, setShuffle] = useState(false)
  const history = useRef([initialIndex])
  useEffect(() => {
    const element = audio.current
    if (element) {
      element.volume = 0.7
      element.src = tracks[initialIndex].src
    }
    return () => {
      // Invalidate pending promises using the live counter, not a captured DOM ref.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      request.current++
      intent.current = false
      element?.pause()
      element?.removeAttribute('src')
      element?.load()
    }
  }, [initialIndex, tracks])
  async function play() {
    const element = audio.current
    if (!element) return
    const token = ++request.current
    intent.current = true
    setStatus('loading')
    try {
      await element.play()
    } catch {
      if (token === request.current) {
        intent.current = false
        setStatus('error')
      }
    }
  }
  function pause() {
    request.current++
    intent.current = false
    audio.current?.pause()
    setStatus('paused')
  }
  function select(next: number, resume = intent.current, remember = true) {
    const element = audio.current
    request.current++
    intent.current = false
    element?.pause()
    const nextIndex = (next + tracks.length) % tracks.length
    if (remember && history.current.at(-1) !== nextIndex) {
      history.current.push(nextIndex)
      if (history.current.length > 100) history.current.shift()
    }
    setIndex(nextIndex)
    setPosition(0)
    setDuration(0)
    setStatus('ready')
    if (element) {
      element.src = tracks[nextIndex].src
      element.load()
      if (resume) void play()
    }
  }
  function toggle() {
    if (intent.current) pause()
    else void play()
  }
  function next(resume = intent.current) {
    if (shuffle && tracks.length > 1) {
      const pick = Math.floor(Math.random() * (tracks.length - 1))
      select(pick >= index ? pick + 1 : pick, resume)
    } else select(index + 1, resume)
  }
  function previous() {
    if (history.current.length > 1) {
      history.current.pop()
      select(history.current.at(-1)!, intent.current, false)
    } else select(index - 1)
  }
  function seek(value: number) {
    if (audio.current && duration > 0 && Number.isFinite(value)) {
      audio.current.currentTime = Math.min(duration, Math.max(0, value))
      setPosition(audio.current.currentTime)
    }
  }
  function changeVolume(value: number) {
    if (!Number.isFinite(value)) return
    const next = Math.min(1, Math.max(0, value))
    setVolume(next)
    if (audio.current) audio.current.volume = next
  }
  return {
    audio,
    index,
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
    retry: () => {
      audio.current?.load()
      void play()
    },
    mediaEvents: {
      onPlaying: () => setStatus('playing'),
      onPause: () => {
        if (!intent.current) setStatus('paused')
      },
      onWaiting: () => {
        if (intent.current) setStatus('loading')
      },
      onError: () => {
        request.current++
        intent.current = false
        setStatus('error')
      },
      onLoadedMetadata: () => {
        const value = audio.current?.duration ?? 0
        setDuration(Number.isFinite(value) ? value : 0)
      },
      onTimeUpdate: () => setPosition(audio.current?.currentTime ?? 0),
      onEnded: () => {
        if (!repeat) next(true)
      },
    },
  }
}
