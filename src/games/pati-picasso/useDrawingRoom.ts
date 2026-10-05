import { useEffect, useRef, useState } from 'react'
import type {
  DrawingState,
  Stroke,
  Fill,
  BoardOperation,
} from '../../../server/drawingGame'
import type { RoomSettings } from '../../../server/drawingSettings'
import { isDrawingRoomId } from '../../../server/drawingSettings'

export function useDrawingRoom() {
  const socket = useRef<WebSocket | null>(null)
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [state, setState] = useState<DrawingState | null>(null)
  const [you, setYou] = useState('')
  const [joinedRoom, setJoinedRoom] = useState('')
  const [board, setBoard] = useState<BoardOperation[]>([])
  const [status, setStatus] = useState<
    'idle' | 'connecting' | 'connected' | 'failed'
  >('idle')
  const [error, setError] = useState('')
  const [offset, setOffset] = useState(0)
  useEffect(
    () => () => {
      clearTimeout(timeout.current)
      socket.current?.close()
    },
    [],
  )
  function send(value: object) {
    if (socket.current?.readyState === WebSocket.OPEN)
      socket.current.send(JSON.stringify(value))
  }
  function leave() {
    clearTimeout(timeout.current)
    const old = socket.current
    socket.current = null
    old?.close()
    setState(null)
    setJoinedRoom('')
    setBoard([])
    setStatus('idle')
    setError('')
  }
  function connect(
    frame: {
      type: 'create' | 'join'
      room?: string
      name: string
      language?: 'en' | 'tr'
      target?: number
    } & Partial<RoomSettings>,
    onJoined?: (room: string) => void,
  ) {
    leave()
    setStatus('connecting')
    const url = new URL('/ws/drawing', window.location.href)
    url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
    let announced = false
    try {
      const ws = new WebSocket(url)
      socket.current = ws
      const fail = () => {
        if (socket.current !== ws) return
        clearTimeout(timeout.current)
        setStatus('failed')
        setError('disconnected')
        ws.close()
      }
      timeout.current = setTimeout(fail, 10000)
      ws.onopen = () => ws.send(JSON.stringify(frame))
      ws.onerror = fail
      ws.onclose = () => {
        if (socket.current === ws) {
          clearTimeout(timeout.current)
          setStatus('failed')
          setError((previous) => previous || 'disconnected')
        }
      }
      ws.onmessage = (event) => {
        if (
          socket.current !== ws ||
          typeof event.data !== 'string' ||
          event.data.length > 1024 * 1024
        )
          return
        try {
          const value = JSON.parse(event.data) as {
            type: string
            room?: string
            you: string
            state: DrawingState
            now: number
            board?: BoardOperation[]
            fill: Fill
            stroke: Stroke
            code: string
          }
          if (value.type === 'state') {
            if (!announced && isDrawingRoomId(value.room)) {
              announced = true
              setJoinedRoom(value.room)
              onJoined?.(value.room)
            }
            clearTimeout(timeout.current)
            setStatus('connected')
            setYou(value.you)
            setState(value.state)
            setOffset(value.now - Date.now())
            if (value.board) setBoard(value.board)
          } else if (value.type === 'stroke')
            setBoard((previous) => [...previous, value.stroke])
          else if (value.type === 'fill')
            setBoard((previous) => [...previous, value.fill])
          else if (value.type === 'board' && value.board) {
            setBoard(value.board)
            setError('')
          } else if (value.type === 'clear') setBoard([])
          else if (value.type === 'error') {
            setError(value.code)
            if (['missing', 'full', 'unavailable'].includes(value.code)) {
              clearTimeout(timeout.current)
              setStatus('failed')
              ws.close()
            }
          }
        } catch {
          fail()
        }
      }
    } catch {
      setStatus('failed')
      setError('unavailable')
    }
  }
  return {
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
  }
}
