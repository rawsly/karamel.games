// @vitest-environment node
import { expect, it } from 'vitest'
import { DrawingGame } from './drawingGame.ts'

function room(language: 'en' | 'tr' = 'en', word = 'cat') {
  const game = new DrawingGame(language, 1000, () => word)
  for (const id of ['a', 'b', 'c', 'd']) game.join(id, id)
  game.start('a', 0)
  game.select('a', word, 0)
  return game
}

it('allows only the current drawer to reveal exactly one letter after 20 seconds', () => {
  const game = room()
  expect(game.view('b').helpAvailableAt).toBe(20000)
  expect(game.help('a', 19999)).toBe(false)
  expect(game.help('b', 20000)).toBe(false)
  expect(game.help('outsider', 20000)).toBe(false)
  expect(game.help('a', 20000)).toBe(true)
  const state = game.view('b')
  expect(state.hint.replaceAll(' ', '').match(/[cat]/g)).toHaveLength(1)
  expect(state.word).toBeNull()
  expect(state.helpUsed).toBe(true)
  expect(game.view('a').hint).toBe(state.hint)
  game.join('late', 'Late')
  expect(game.view('late').hint).toBe(state.hint)
  expect(game.help('a', 20001)).toBe(false)
  expect(game.view('b').hint).toBe(state.hint)
})

it('reduces earlier and future round awards, including the drawer, exactly once', () => {
  const game = room()
  game.guess('b', 'cat', 1)
  expect(game.view('b').players.map((p) => p.score)).toEqual([25, 100, 0, 0])
  game.help('a', 20000)
  expect(game.view('b').players.map((p) => p.score)).toEqual([20, 80, 0, 0])
  game.help('a', 20001)
  game.guess('c', 'cat', 20002)
  expect(game.view('b').players.map((p) => p.score)).toEqual([40, 80, 64, 0])
  game.guess('d', 'cat', 20003)
  expect(game.view('b').players.map((p) => p.score)).toEqual([60, 80, 64, 48])
  expect(game.help('a', 20004)).toBe(false)
  game.tick(25003)
  const word = game.view('b').choices[0]
  expect(game.help('b', 25003)).toBe(false)
  game.select('b', word, 25003)
  expect(game.view('c').helpUsed).toBe(false)
  expect(game.view('c').helpAvailableAt).toBe(45003)
  game.guess('a', word, 25004)
  game.help('b', 45003)
  expect(game.view('c').players.map((p) => p.score)).toEqual([140, 100, 64, 48])
})

it('reveals a Unicode letter position, never a space or punctuation', () => {
  for (const [language, word] of [
    ['tr', 'Örümcek Adam'],
    ['en', "McDonald's"],
  ] as const) {
    const game = new DrawingGame(language, 1000, () => word, {
      category: language === 'tr' ? 'heroes' : 'logos',
      visibility: 'private',
      maxPlayers: 4,
    })
    game.join('a', 'a')
    game.join('b', 'b')
    game.start('a', 0)
    game.select('a', word, 0)
    expect(game.help('a', 20000)).toBe(true)
    const revealed = [...game.view('b').hint].filter((c) => /\p{L}/u.test(c))
    expect(revealed).toHaveLength(1)
    expect([...word]).toContain(revealed[0])
  }
})

it('rejects expired rounds and completed wins without changing awards', () => {
  const expired = room()
  expect(expired.help('a', 80000)).toBe(false)
  expect(expired.view('b').helpUsed).toBe(false)
  const finished = new DrawingGame('en', 100, () => 'cat')
  finished.join('a', 'a')
  finished.join('b', 'b')
  expect(finished.help('a', 0)).toBe(false)
  finished.start('a', 0)
  finished.select('a', 'cat', 0)
  finished.guess('b', 'cat', 1)
  expect(finished.help('a', 20000)).toBe(false)
  expect(finished.view('b').players.map((p) => p.score)).toEqual([25, 100])
})

it('reduces the minimum guess reward to 16 and still awards drawer wins at the target', () => {
  for (const target of [1000, 100]) {
    const game = new DrawingGame('en', target, () => 'cat')
    for (const id of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']) game.join(id, id)
    game.start('a', 0)
    game.select('a', 'cat', 0)
    game.help('a', 20000)
    for (const [index, id] of ['b', 'c', 'd', 'e', 'f', 'g', 'h'].entries())
      game.guess(id, 'cat', 20001 + index)
    if (target === 100) {
      expect(game.view('a').winner).toBe('a')
      expect(game.view('a').players[0].score).toBe(100)
    } else {
      expect(game.view('a').players.map((p) => p.score)).toEqual([
        140, 80, 64, 48, 32, 16, 16, 16,
      ])
    }
  }
})
