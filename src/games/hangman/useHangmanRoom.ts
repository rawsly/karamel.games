import { useEffect, useRef, useState } from 'react'
import {
  isHangmanRoom,
  type HangmanFrame,
  type HangmanState,
} from '../../shared/hangman'
export function useHangmanRoom() {
  const socket = useRef<WebSocket | null>(null)
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [state, setState] = useState<HangmanState | null>(null)
  const [you, setYou] = useState('')
  const [room, setRoom] = useState('')
  const [status, setStatus] = useState<
    'idle' | 'connecting' | 'connected' | 'failed'
  >('idle')
  const [error, setError] = useState('')
  const [offset, setOffset] = useState(0)
  useEffect(
    () => () => {
      clearTimeout(timeout.current)
      socket.current?.close()
      socket.current = null
    },
    [],
  )
  function send(frame: object) {
    if (socket.current?.readyState === WebSocket.OPEN)
      socket.current.send(JSON.stringify(frame))
  }
  function leave() {
    clearTimeout(timeout.current)
    const previous = socket.current
    socket.current = null
    previous?.close()
    setState(null)
    setYou('')
    setRoom('')
    setStatus('idle')
    setError('')
  }
  function connect(
    frame: {
      type: 'create' | 'join'
      name: string
      room?: string
      language?: 'en' | 'tr'
    },
    onJoined: (room: string) => void,
  ) {
    leave()
    setStatus('connecting')
    const url = new URL('/ws/hangman', window.location.href)
    url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
    let announced = false
    try {
      const ws = new WebSocket(url)
      socket.current = ws
      function fail(code = 'disconnected') {
        if (socket.current !== ws) return
        clearTimeout(timeout.current)
        setStatus('failed')
        setError(code)
        ws.close()
      }
      timeout.current = setTimeout(() => fail(), 10000)
      ws.onopen = () => {
        if (socket.current === ws) ws.send(JSON.stringify(frame))
      }
      ws.onerror = () => fail()
      ws.onclose = () => {
        if (socket.current === ws) {
          clearTimeout(timeout.current)
          setStatus('failed')
          setError((previous) => previous || 'disconnected')
        }
      }
      ws.onmessage = (event) => {
        if (socket.current !== ws) return
        if (typeof event.data !== 'string' || event.data.length > 65536) {
          fail()
          return
        }
        try {
          const value = JSON.parse(event.data) as HangmanFrame
          if (
            value.type === 'state' &&
            isHangmanRoom(value.room) &&
            typeof value.you === 'string' &&
            value.state &&
            Array.isArray(value.state.players) &&
            Number.isFinite(value.now)
          ) {
            clearTimeout(timeout.current)
            setState(value.state)
            setYou(value.you)
            setRoom(value.room)
            setStatus('connected')
            setError('')
            setOffset(value.now - Date.now())
            if (!announced) {
              announced = true
              onJoined(value.room)
            }
          } else if (value.type === 'error') {
            setError(value.code)
            if (value.code !== 'action' && value.code !== 'slow')
              fail(value.code)
          } else fail()
        } catch {
          fail()
        }
      }
    } catch {
      setStatus('failed')
      setError('unavailable')
    }
  }
  return { state, you, room, status, error, offset, connect, send, leave }
}
