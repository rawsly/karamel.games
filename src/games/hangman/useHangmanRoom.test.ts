import { afterEach, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useHangmanRoom } from './useHangmanRoom'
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
