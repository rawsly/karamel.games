import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { PublicStudios } from './PublicStudios'

class DiscoverySocket {
  static current: DiscoverySocket
  onopen?: () => void
  onmessage?: (event: { data: string }) => void
  onclose?: () => void
  constructor() {
    DiscoverySocket.current = this
  }
  send() {}
  close() {}
}
afterEach(() => vi.unstubAllGlobals())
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
function respond() {
  act(() =>
    DiscoverySocket.current.onmessage?.({
      data: JSON.stringify({ type: 'rooms', rooms }),
    }),
  )
}
it('combines language and theme filters, preserves them on refresh and resets an empty match', () => {
  vi.stubGlobal('WebSocket', DiscoverySocket)
  render(<PublicStudios language="en" onPick={() => undefined} />)
  fireEvent.click(screen.getByRole('button', { name: 'Find public studios' }))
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
