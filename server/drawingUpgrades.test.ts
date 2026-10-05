// @vitest-environment node
import { expect, it } from 'vitest'
import { DrawingGame } from './drawingGame.ts'
it('accepts English brand-name case as well as Turkish casing in Turkish word rooms', () => {
  const game = new DrawingGame('tr', 100, () => 'IKEA', {
    maxPlayers: 2,
    visibility: 'private',
    category: 'logos',
  })
  game.join('a', 'A')
  game.join('b', 'B')
  game.start('a', 0)
  game.select('a', 'IKEA', 0)
  game.guess('b', 'ikea', 1)
  expect(game.view('b').winner).toBe('b')
})

function room() {
  const game = new DrawingGame('en', 5000, undefined, {
    maxPlayers: 3,
    visibility: 'public',
    category: 'animals',
  })
  game.join('a', 'A')
  game.join('b', 'B')
  game.start('a', 0)
  return game
}
it('offers three private choices, only accepts the drawer choice, and starts its own drawing clock', () => {
  const game = room()
  const options = game.view('a').choices
  expect(game.view('a').phase).toBe('choosing')
  expect(options).toHaveLength(3)
  expect(new Set(options).size).toBe(3)
  expect(game.view('b').choices).toEqual([])
  expect(game.view('b').word).toBeNull()
  expect(game.select('b', options[0], 100)).toBe(false)
  expect(game.select('a', 'not offered', 100)).toBe(false)
  expect(game.draw('a', { color: '#222222', size: 4, points: [[0, 0]] })).toBe(
    false,
  )
  expect(game.select('a', options[1], 100)).toBe(true)
  expect(game.view('a').word).toBe(options[1])
  expect(game.view('a').deadline).toBe(80100)
})
it('never offers a previously drawn word even many rounds later, and resets on rematch', () => {
  const game = room(),
    drawn = new Set<string>()
  let now = 0
  while (game.view('a').phase !== 'finished') {
    const state = game.view('a'),
      options = game.view(state.drawer).choices
    expect(options).toHaveLength(3)
    expect(options.every((word) => !drawn.has(word))).toBe(true)
    const word = options[0]
    drawn.add(word)
    game.select(state.drawer, word, now)
    game.tick(now + 80000)
    game.tick(now + 85000)
    now += 85000
    expect(drawn.size).toBeLessThan(500)
  }
  expect(game.view('a').finishReason).toBe('words')
  expect(game.view('a').winner).toBe('')
  expect(game.start('a', now)).toBe(true)
  expect(game.view('a').choices).toHaveLength(3)
})
it('automatically selects an unused word when the choice clock expires and applies configured capacity', () => {
  const game = room()
  expect(game.join('c', 'C')).toBe(true)
  expect(game.join('d', 'D')).toBe(false)
  const options = game.view('a').choices
  game.tick(15000)
  expect(game.view('a').phase).toBe('drawing')
  expect(options).toContain(game.view('a').word)
  expect(game.view('a').deadline).toBe(95000)
  expect(game.view('a').maxPlayers).toBe(3)
  expect(game.view('a').visibility).toBe('public')
})
it('assigns monotonic message ids even after the transcript reaches its limit', () => {
  const game = room()
  game.select('a', game.view('a').choices[0], 1)
  for (let i = 0; i < 45; i++) game.guess('b', `wrong-${i}`, i + 2)
  const messages = game.view('b').messages
  expect(messages).toHaveLength(40)
  expect(messages.at(-1)?.id).toBe(45)
  expect(messages[0].id).toBe(6)
})
