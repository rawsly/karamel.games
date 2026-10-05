import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { PublicStudios } from './PublicStudios'

class DiscoverySocket {
  static instances: DiscoverySocket[] = []
  static current: DiscoverySocket
  onopen?: () => void
  onmessage?: (event: { data: string }) => void
  onclose?: () => void
  constructor() {
    DiscoverySocket.current = this
    DiscoverySocket.instances.push(this)
  }
  send() {}
  close() {}
}
afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
  DiscoverySocket.instances = []
})
const rooms = [
  {
    room: 'a',
    host: 'Turkish chef',
    players: 1,
    maxPlayers: 4,
    target: 1000,
    language: 'tr',
    category: 'foods',
    playing: false,
  },
  {
    room: 'b',
    host: 'English chef',
    players: 1,
    maxPlayers: 4,
    target: 1000,
    language: 'en',
    category: 'foods',
    playing: false,
  },
  {
    room: 'c',
    host: 'English artist',
    players: 1,
    maxPlayers: 4,
    target: 1000,
    language: 'en',
    category: 'animals',
    playing: false,
  },
]
function respond(list = rooms) {
  act(() =>
    DiscoverySocket.current.onmessage?.({
      data: JSON.stringify({ type: 'rooms', rooms: list }),
    }),
  )
}
it('combines language and theme filters, preserves them on refresh and resets an empty match', () => {
  vi.useFakeTimers()
  vi.stubGlobal('WebSocket', DiscoverySocket)
  render(<PublicStudios language="en" onPick={() => undefined} />)
  act(() => {
    vi.advanceTimersByTime(0)
  })
  respond()
  fireEvent.change(screen.getByLabelText('Filter by language'), {
    target: { value: 'en' },
  })
  fireEvent.change(screen.getByLabelText('Filter by category'), {
    target: { value: 'foods' },
  })
  expect(
    screen.getByRole('button', { name: 'Join English chef' }),
  ).toBeVisible()
  expect(
    screen.queryByRole('button', { name: 'Join Turkish chef' }),
  ).not.toBeInTheDocument()
  expect(
    screen.queryByRole('button', { name: 'Join English artist' }),
  ).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Refresh studios' }))
  respond()
  expect(screen.getByLabelText('Filter by language')).toHaveValue('en')
  expect(screen.getByLabelText('Filter by category')).toHaveValue('foods')
  fireEvent.change(screen.getByLabelText('Filter by language'), {
    target: { value: 'tr' },
  })
  fireEvent.change(screen.getByLabelText('Filter by category'), {
    target: { value: 'animals' },
  })
  expect(screen.getByText('No studios match these filters.')).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(screen.getAllByRole('button', { name: /^Join / })).toHaveLength(3)
})

it('loads automatically, discovers later rooms, refreshes on focus and stops after unmount', () => {
  vi.useFakeTimers()
  vi.stubGlobal('WebSocket', DiscoverySocket)
  const { unmount } = render(
    <PublicStudios language="en" onPick={() => undefined} />,
  )
  act(() => {
    vi.advanceTimersByTime(0)
  })
  expect(DiscoverySocket.instances).toHaveLength(1)
  respond([])
  expect(screen.getByText(/No public studios right now/)).toBeVisible()
  act(() => {
    vi.advanceTimersByTime(15000)
  })
  expect(DiscoverySocket.instances).toHaveLength(2)
  respond()
  expect(
    screen.getByRole('button', { name: 'Join English chef' }),
  ).toBeVisible()
  fireEvent.change(screen.getByLabelText('Filter by language'), {
    target: { value: 'tr' },
  })
  fireEvent(window, new Event('focus'))
  expect(DiscoverySocket.instances).toHaveLength(3)
  respond()
  expect(screen.getByLabelText('Filter by language')).toHaveValue('tr')
  expect(screen.getByText('1 of 3 studios match')).toBeVisible()
  unmount()
  act(() => {
    vi.advanceTimersByTime(15000)
  })
  fireEvent(window, new Event('focus'))
  expect(DiscoverySocket.instances).toHaveLength(3)
})
