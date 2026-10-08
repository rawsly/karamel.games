import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, expect, it, vi } from 'vitest'
import { OnlineHangmanPage } from './OnlineHangmanPage'
import type { HangmanState } from '../../shared/hangman'
const room = vi.hoisted(() => ({
  state: null as HangmanState | null,
  you: 'p2',
  room: 'abcd1234',
  status: 'idle',
  error: '',
  offset: 0,
  connect: vi.fn(),
  send: vi.fn(),
  leave: vi.fn(),
}))
vi.mock('./useHangmanRoom', () => ({ useHangmanRoom: () => room }))
function fixture(): HangmanState {
  return {
    language: 'en',
    phase: 'guessing',
    host: 'p1',
    players: [
      {
        id: 'p1',
        name: 'Alice',
        points: 100,
        found: 0,
        attempted: false,
        chosen: 1,
      },
      {
        id: 'p2',
        name: 'Bob',
        points: 90,
        found: 0,
        attempted: false,
        chosen: 0,
      },
      {
        id: 'p3',
        name: 'Charlie',
        points: 100,
        found: 0,
        attempted: false,
        chosen: 0,
      },
    ],
    startingPoints: 100,
    chooser: 'p1',
    active: 'p3',
    round: 1,
    number: 1,
    totalRounds: 9,
    turn: 1,
    deadline: Date.now() + 180000,
    turnDeadline: Date.now() + 20000,
    choices: [],
    secret: null,
    revealed: [null, null, null],
    letters: [],
    mistakes: 0,
    offer: { category: 'Animals', points: 60, perLetter: 20 },
    result: null,
    winners: [],
    messages: [],
    cancelled: false,
  }
}
function mount(path = '/hangman?mode=online') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <OnlineHangmanPage language="en" />
    </MemoryRouter>,
  )
}
beforeEach(() => {
  room.state = null
  room.you = 'p2'
  room.status = 'idle'
  room.error = ''
  room.connect.mockClear()
  room.send.mockClear()
  room.leave.mockClear()
})
it('creates a room with a nickname and chosen word language', async () => {
  const user = userEvent.setup()
  mount()
  await user.type(screen.getByLabelText('Your name'), 'Bob')
  await user.selectOptions(screen.getByLabelText('Word language'), 'tr')
  await user.click(screen.getByRole('button', { name: 'Create room' }))
  expect(room.connect).toHaveBeenCalledWith(
    { type: 'create', name: 'Bob', language: 'tr' },
    expect.any(Function),
  )
})
it('joins an invite, rejects invalid invite IDs and shows connection errors', async () => {
  const user = userEvent.setup()
  mount('/hangman?room=abcd1234')
  await user.type(screen.getByLabelText('Your name'), 'Bob')
  await user.click(screen.getByRole('button', { name: 'Join room' }))
  expect(room.connect).toHaveBeenCalledWith(
    { type: 'join', name: 'Bob', room: 'abcd1234' },
    expect.any(Function),
  )
})
it('shows all scores and disables guesses outside your turn', () => {
  room.state = fixture()
  room.status = 'connected'
  mount()
  expect(screen.getByRole('region', { name: 'Scoreboard' })).toHaveTextContent(
    'Bob',
  )
  expect(screen.getByRole('region', { name: 'Scoreboard' })).toHaveTextContent(
    '90',
  )
  expect(screen.getByRole('button', { name: 'A' })).toBeDisabled()
  expect(screen.getByRole('status')).toHaveTextContent('Charlie')
  expect(screen.queryByText('CAT')).not.toBeInTheDocument()
})
it('sends current turn revisions and one private whole-word attempt', async () => {
  room.state = fixture()
  room.state.active = 'p2'
  room.status = 'connected'
  const user = userEvent.setup()
  mount()
  await user.click(screen.getByRole('button', { name: 'A' }))
  expect(room.send).toHaveBeenCalledWith({
    type: 'letter',
    letter: 'A',
    round: 1,
    turn: 1,
  })
  await user.click(screen.getByRole('button', { name: 'Guess the word!' }))
  await user.type(screen.getByLabelText('Your word guess'), 'cat')
  await user.click(screen.getByRole('button', { name: 'Submit word guess' }))
  expect(room.send).toHaveBeenCalledWith({
    type: 'word',
    text: 'cat',
    round: 1,
    turn: 1,
  })
})
it('offers three priced words only to the chooser', async () => {
  room.state = fixture()
  room.state.phase = 'choosing'
  room.you = 'p1'
  room.status = 'connected'
  room.state.choices = [
    { word: 'CAT', category: 'Animals', points: 60, perLetter: 20 },
    { word: 'GIRAFFE', category: 'Animals', points: 140, perLetter: 20 },
    { word: 'FOREST', category: 'Nature', points: 120, perLetter: 20 },
  ]
  const user = userEvent.setup()
  mount()
  await user.click(screen.getByRole('button', { name: /GIRAFFE.*140/ }))
  expect(room.send).toHaveBeenCalledWith({
    type: 'select',
    index: 1,
    round: 1,
    turn: 1,
  })
})
it('renders chat as text and sends bounded messages', async () => {
  room.state = fixture()
  room.status = 'connected'
  room.state.messages = [
    { id: 1, player: 'p1', text: '<script>alert(1)</script>' },
  ]
  const user = userEvent.setup()
  mount()
  expect(screen.getByRole('log')).toHaveTextContent('<script>alert(1)</script>')
  expect(document.querySelector('script')).toBeNull()
  await user.type(screen.getByLabelText('Chat message'), 'Hello')
  await user.click(screen.getByRole('button', { name: 'Send' }))
  expect(room.send).toHaveBeenCalledWith({ type: 'chat', text: 'Hello' })
})
it('never enables controls after a connection failure', () => {
  room.state = fixture()
  room.state.active = 'p2'
  room.status = 'failed'
  room.error = 'disconnected'
  mount()
  expect(screen.getByRole('alert')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'A' })).toBeDisabled()
})

it.each([
  { ctrlKey: true },
  { altKey: true },
  { metaKey: true },
  { repeat: true },
])('ignores modified or repeated online keyboard events %j', (options) => {
  room.state = fixture()
  room.state.active = room.you
  room.status = 'connected'
  mount()
  fireEvent.keyDown(window, { key: 'a', ...options })
  expect(room.send).not.toHaveBeenCalled()
  fireEvent.keyDown(window, { key: 'a' })
  expect(room.send).toHaveBeenCalledExactlyOnceWith({
    type: 'letter',
    letter: 'A',
    round: 1,
    turn: 1,
  })
})
it('uses the room alphabet with an English interface, ignores used letters and leaves chat typing alone', () => {
  room.state = fixture()
  room.state.language = 'tr'
  room.state.active = room.you
  room.state.letters = ['A']
  room.status = 'connected'
  mount()
  expect(screen.getByRole('button', { name: 'A' })).toBeDisabled()
  expect(screen.queryByRole('button', { name: 'Q' })).not.toBeInTheDocument()
  fireEvent.keyDown(window, { key: 'a' })
  fireEvent.keyDown(window, { key: 'q' })
  fireEvent.keyDown(screen.getByLabelText('Chat message'), { key: 'i' })
  expect(room.send).not.toHaveBeenCalled()
  fireEvent.keyDown(window, { key: 'i' })
  fireEvent.keyDown(window, { key: 'ı' })
  expect(room.send.mock.calls).toEqual([
    [{ type: 'letter', letter: 'İ', round: 1, turn: 1 }],
    [{ type: 'letter', letter: 'I', round: 1, turn: 1 }],
  ])
})
it('keeps a used whole-word attempt disabled while allowing letter guesses', () => {
  room.state = fixture()
  room.state.active = room.you
  room.state.players[1].attempted = true
  room.status = 'connected'
  mount()
  expect(screen.getByRole('button', { name: 'Guess the word!' })).toBeDisabled()
  expect(screen.getByRole('button', { name: 'A' })).toBeEnabled()
})
it('focuses the private word input, suppresses letter shortcuts and cancels without sending', async () => {
  room.state = fixture()
  room.state.active = room.you
  room.status = 'connected'
  const user = userEvent.setup()
  mount()
  await user.click(screen.getByRole('button', { name: 'Guess the word!' }))
  expect(screen.getByLabelText('Your word guess')).toHaveFocus()
  expect(
    screen.getByRole('button', { name: 'Submit word guess' }),
  ).toBeDisabled()
  fireEvent.keyDown(window, { key: 'a' })
  await user.type(screen.getByLabelText('Your word guess'), 'cat')
  expect(room.send).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: 'Cancel' }))
  expect(screen.queryByLabelText('Your word guess')).not.toBeInTheDocument()
  expect(room.send).not.toHaveBeenCalled()
})
it.each(['choosing', 'guessing'] as const)(
  'gives the chooser no guessing controls during %s',
  (phase) => {
    room.state = fixture()
    room.state.phase = phase
    room.you = 'p1'
    room.state.secret = phase === 'guessing' ? 'CAT' : null
    room.status = 'connected'
    mount()
    expect(screen.queryByRole('button', { name: 'A' })).not.toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'a' })
    expect(room.send).not.toHaveBeenCalled()
    if (phase === 'guessing')
      expect(screen.getByText('CAT')).toBeInTheDocument()
  },
)
it.each(['reveal', 'finished'] as const)(
  'only the host can advance from %s and guesses remain locked',
  async (phase) => {
    room.state = fixture()
    room.state.phase = phase
    room.state.result = {
      word: 'CAT',
      reason: 'solved',
      missing: 0,
      awards: [{ id: 'p2', positions: 3, points: 60 }],
    }
    room.state.winners = ['p1', 'p2']
    room.status = 'connected'
    room.you = 'p1'
    const user = userEvent.setup()
    mount()
    expect(screen.queryByRole('button', { name: 'A' })).not.toBeInTheDocument()
    await user.click(
      screen.getByRole('button', {
        name: phase === 'finished' ? 'Play another match' : 'Next round',
      }),
    )
    expect(room.send).toHaveBeenCalledExactlyOnceWith(
      phase === 'finished'
        ? { type: 'start' }
        : { type: 'next', round: 1, turn: 1 },
    )
    if (phase === 'finished')
      expect(screen.getByRole('status')).toHaveTextContent('Alice, Bob')
  },
)
it.each(['reveal', 'finished'] as const)(
  'hides host-only controls from guests in %s',
  (phase) => {
    room.state = fixture()
    room.state.phase = phase
    room.status = 'connected'
    mount()
    expect(
      screen.queryByRole('button', { name: /Next round|Play another match/ }),
    ).not.toBeInTheDocument()
  },
)
it('rejects an invalid invite in the UI and never sends a join', async () => {
  const user = userEvent.setup()
  mount('/hangman?room=invalid')
  await user.type(screen.getByLabelText('Your name'), 'Bob')
  expect(screen.getByRole('alert')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Join room' })).toBeDisabled()
  expect(room.connect).not.toHaveBeenCalled()
})
