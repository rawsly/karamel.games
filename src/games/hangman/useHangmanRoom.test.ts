import { afterEach, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useHangmanRoom } from './useHangmanRoom'
import { HangmanGame } from '../../../server/hangmanGame'
class FakeSocket {
  static instances: FakeSocket[] = []
  static OPEN = 1
  readyState = 1
  onopen: (() => void) | null = null
  onmessage: ((event: { data: string }) => void) | null = null
  onclose: (() => void) | null = null
  onerror: (() => void) | null = null
  send = vi.fn()
  close = vi.fn(() => {
    this.readyState = 3
    this.onclose?.()
  })
  constructor() {
    FakeSocket.instances.push(this)
  }
}
afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
  FakeSocket.instances = []
})
it('times out failed joins, closes on unmount and ignores an older socket', () => {
  vi.useFakeTimers()
  vi.stubGlobal('WebSocket', FakeSocket)
  const { result, unmount } = renderHook(() => useHangmanRoom())
  const joined = vi.fn()
  act(() =>
    result.current.connect(
      { type: 'create', name: 'A', language: 'en' },
      joined,
    ),
  )
  const first = FakeSocket.instances[0]
  act(() => first.onopen?.())
  expect(first.send).toHaveBeenCalledWith(
    JSON.stringify({ type: 'create', name: 'A', language: 'en' }),
  )
  act(() =>
    result.current.connect(
      { type: 'create', name: 'B', language: 'tr' },
      joined,
    ),
  )
  const second = FakeSocket.instances[1]
  act(() =>
    first.onmessage?.({
      data: JSON.stringify({ type: 'error', code: 'missing' }),
    }),
  )
  expect(result.current.error).toBe('')
  expect(result.current.status).toBe('connecting')
  act(() => {
    vi.advanceTimersByTime(10000)
  })
  expect(result.current.status).toBe('failed')
  expect(result.current.error).toBe('disconnected')
  expect(second.close).toHaveBeenCalled()
  unmount()
  expect(first.close).toHaveBeenCalled()
})
it('surfaces a missing room immediately and leaves without a false connection failure', () => {
  vi.stubGlobal('WebSocket', FakeSocket)
  const { result } = renderHook(() => useHangmanRoom())
  act(() =>
    result.current.connect(
      { type: 'join', name: 'A', room: 'abcd1234' },
      vi.fn(),
    ),
  )
  act(() =>
    FakeSocket.instances[0].onmessage?.({
      data: JSON.stringify({ type: 'error', code: 'missing' }),
    }),
  )
  expect(result.current.status).toBe('failed')
  expect(result.current.error).toBe('missing')
  act(() => result.current.leave())
  expect(result.current.status).toBe('idle')
  expect(result.current.error).toBe('')
  expect(result.current.state).toBeNull()
})

function connectedHook() {
  vi.stubGlobal('WebSocket', FakeSocket)
  const hook = renderHook(() => useHangmanRoom())
  const joined = vi.fn()
  act(() =>
    hook.result.current.connect(
      { type: 'create', name: 'A', language: 'en' },
      joined,
    ),
  )
  const socket = FakeSocket.instances[0]
  const state = new HangmanGame('en').view('')
  const frame = {
    type: 'state',
    room: 'abcd1234',
    you: 'p1',
    state,
    now: Date.now() + 500,
  }
  return { ...hook, socket, joined, frame }
}
it('announces a join once, tracks server clock offset, cancels its timeout and serializes actions', () => {
  vi.useFakeTimers()
  const { result, socket, joined, frame } = connectedHook()
  act(() => socket.onmessage?.({ data: JSON.stringify(frame) }))
  expect(result.current).toMatchObject({
    status: 'connected',
    room: 'abcd1234',
    you: 'p1',
    error: '',
    offset: 500,
  })
  act(() => socket.onmessage?.({ data: JSON.stringify(frame) }))
  expect(joined).toHaveBeenCalledExactlyOnceWith('abcd1234')
  act(() => {
    vi.advanceTimersByTime(10000)
  })
  expect(result.current.status).toBe('connected')
  act(() => result.current.send({ type: 'start' }))
  expect(socket.send).toHaveBeenLastCalledWith('{"type":"start"}')
  socket.readyState = 0
  socket.send.mockClear()
  act(() => result.current.send({ type: 'start' }))
  expect(socket.send).not.toHaveBeenCalled()
})
it.each(['action', 'slow'])(
  'keeps a connected room after recoverable %s errors and clears them on state updates',
  (code) => {
    const { result, socket, frame } = connectedHook()
    act(() => socket.onmessage?.({ data: JSON.stringify(frame) }))
    act(() =>
      socket.onmessage?.({ data: JSON.stringify({ type: 'error', code }) }),
    )
    expect(result.current.status).toBe('connected')
    expect(result.current.error).toBe(code)
    expect(socket.close).not.toHaveBeenCalled()
    act(() => socket.onmessage?.({ data: JSON.stringify(frame) }))
    expect(result.current.error).toBe('')
  },
)
it.each([
  '{',
  'null',
  '[]',
  '{}',
  'A'.repeat(65537),
  JSON.stringify({
    type: 'state',
    room: 'INVALID',
    you: 'p1',
    state: { players: [] },
    now: 1,
  }),
])('closes malformed server response %#', (data) => {
  const { result, socket } = connectedHook()
  act(() => socket.onmessage?.({ data }))
  expect(result.current.status).toBe('failed')
  expect(result.current.error).toBe('disconnected')
  expect(socket.close).toHaveBeenCalled()
})
it('handles constructor errors without leaving a join timer or identity', () => {
  vi.stubGlobal(
    'WebSocket',
    class {
      constructor() {
        throw Error('Unavailable')
      }
    },
  )
  const { result } = renderHook(() => useHangmanRoom())
  act(() =>
    result.current.connect(
      { type: 'create', name: 'A', language: 'en' },
      vi.fn(),
    ),
  )
  expect(result.current).toMatchObject({
    status: 'failed',
    error: 'unavailable',
    room: '',
    you: '',
    state: null,
  })
})
it('ignores old open, close and error handlers after reconnect and clears state on leave', () => {
  const { result, socket, frame } = connectedHook()
  act(() => socket.onmessage?.({ data: JSON.stringify(frame) }))
  act(() =>
    result.current.connect(
      { type: 'join', name: 'B', room: 'efgh5678' },
      vi.fn(),
    ),
  )
  act(() => {
    socket.onopen?.()
    socket.onclose?.()
    socket.onerror?.()
  })
  expect(socket.send).not.toHaveBeenCalled()
  expect(result.current.status).toBe('connecting')
  expect(result.current.state).toBeNull()
  act(() => result.current.leave())
  expect(result.current).toMatchObject({
    status: 'idle',
    error: '',
    room: '',
    you: '',
    state: null,
  })
  expect(FakeSocket.instances[1].close).toHaveBeenCalled()
})
