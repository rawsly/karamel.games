// @vitest-environment node
import { expect, it } from 'vitest'
import { HangmanGame } from './hangmanGame.ts'
import type { HangmanOffer, HangmanAction } from '../src/shared/hangman.ts'
const choices: HangmanOffer[] = [
  { word: 'GIRAFFE', category: 'Animals', points: 140, perLetter: 20 },
  { word: 'CAT', category: 'Animals', points: 60, perLetter: 20 },
  { word: 'FOREST', category: 'Nature', points: 120, perLetter: 20 },
]
function setup(count = 2, language: 'en' | 'tr' = 'en') {
  const game = new HangmanGame(language, () => choices)
  for (let i = 1; i <= count; i++)
    expect(game.join(`p${i}`, `Player ${i}`)).toBe(true)
  expect(game.start('p1', 0)).toBe(true)
  return game
}
function act(
  game: HangmanGame,
  id: string,
  action: Partial<HangmanAction>,
  now = 1,
) {
  const state = game.view(id)
  return game.act(
    id,
    { round: state.round, turn: state.turn, ...action } as HangmanAction,
    now,
  )
}
function select(game: HangmanGame, index = 0) {
  expect(act(game, 'p1', { type: 'select', index })).toBe(true)
}
it('hides choices and the secret from guessers, rejects guest starts and foreign choices', () => {
  const g = setup()
  expect(g.view('p1').choices).toEqual(choices)
  expect(g.view('p2').choices).toEqual([])
  expect(g.start('p2', 0)).toBe(false)
  expect(act(g, 'p2', { type: 'select', index: 0 })).toBe(false)
  expect(act(g, 'p1', { type: 'select', index: 3 })).toBe(false)
  select(g)
  expect(g.view('p1').secret).toBe('GIRAFFE')
  expect(g.view('p2').secret).toBeNull()
  expect(JSON.stringify(g.view('p2'))).not.toContain('GIRAFFE')
  expect(g.view('p2').revealed).toEqual(Array(7).fill(null))
})
it('two-player rounds leave all guessing turns to the other player', () => {
  const g = setup()
  select(g)
  expect(g.view('p2').active).toBe('p2')
  expect(act(g, 'p1', { type: 'letter', letter: 'G' })).toBe(false)
  expect(act(g, 'p2', { type: 'letter', letter: 'G' })).toBe(true)
  expect(g.view('p2').active).toBe('p2')
  expect(g.view('p2').players[1].found).toBe(1)
})
it('rotates every valid guess, reveals both Fs, rejects duplicate, stale and out-of-turn actions', () => {
  const g = setup(5)
  select(g)
  const before = g.view('p2')
  expect(act(g, 'p3', { type: 'letter', letter: 'F' })).toBe(false)
  expect(act(g, 'p2', { type: 'letter', letter: 'F' })).toBe(true)
  expect(g.view('p2').players[1].found).toBe(2)
  expect(g.view('p2').active).toBe('p3')
  expect(act(g, 'p3', { type: 'letter', letter: 'F' })).toBe(false)
  expect(
    g.act(
      'p3',
      { type: 'letter', letter: 'G', round: before.round, turn: before.turn },
      1,
    ),
  ).toBe(false)
  expect(act(g, 'p3', { type: 'letter', letter: 'G' })).toBe(true)
  expect(g.view('p3').active).toBe('p4')
})
it('settles the exact five-player GIRAFFE example and only once', () => {
  const g = setup(5)
  select(g)
  expect(act(g, 'p2', { type: 'letter', letter: 'F' })).toBe(true)
  expect(act(g, 'p3', { type: 'letter', letter: 'G' })).toBe(true)
  // Player 4 waits without a scoring penalty; Player 5 finds I.
  expect(g.tick(20001)).toBe(true)
  expect(act(g, 'p5', { type: 'letter', letter: 'I' }, 20002)).toBe(true)
  const baseline = g.view('p1').startingPoints
  expect(g.tick(180002)).toBe(true)
  expect(g.view('p1').players.map((p) => p.points)).toEqual([
    baseline + 60,
    baseline + 40,
    baseline + 20,
    baseline,
    baseline + 20,
  ])
  expect(g.view('p2').result?.word).toBe('GIRAFFE')
  const settled = g.view('p2').players.map((p) => p.points)
  g.tick(180003)
  expect(g.view('p2').players.map((p) => p.points)).toEqual(settled)
})
it('deducts 10 for wrong letters, prevents repeated penalties, and settles at six mistakes', () => {
  const g = setup()
  select(g)
  expect(act(g, 'p2', { type: 'letter', letter: 'B' })).toBe(true)
  expect(g.view('p2').players[1].points).toBe(90)
  expect(act(g, 'p2', { type: 'letter', letter: 'B' })).toBe(false)
  for (const letter of 'CHJKL')
    expect(act(g, 'p2', { type: 'letter', letter })).toBe(true)
  expect(g.view('p2').phase).toBe('reveal')
  expect(g.view('p1').players.map((p) => p.points)).toEqual([240, 40])
  expect(act(g, 'p2', { type: 'letter', letter: 'G' })).toBe(false)
})
it('credits a whole-word winner all missing positions', () => {
  const g = setup(3)
  select(g)
  act(g, 'p2', { type: 'letter', letter: 'F' })
  expect(act(g, 'p3', { type: 'word', text: 'giraffe' })).toBe(true)
  const s = g.view('p2'),
    base = s.startingPoints
  expect(s.players.map((p) => p.points)).toEqual([base, base + 40, base + 100])
  expect(s.result?.reason).toBe('solved')
})
it('allows one whole-word attempt per player per round, privately rejects invalid input, deducts half the value', () => {
  const g = setup(3)
  select(g)
  expect(act(g, 'p2', { type: 'word', text: 'wrong!' })).toBe(false)
  expect(act(g, 'p2', { type: 'word', text: 'TIGER' })).toBe(true)
  expect(g.view('p2').players[1].points).toBe(30)
  expect(g.view('p2').players[1].attempted).toBe(true)
  expect(g.view('p3').mistakes).toBe(1)
  expect(JSON.stringify(g.view('p3'))).not.toContain('TIGER')
  act(g, 'p3', { type: 'letter', letter: 'G' })
  expect(act(g, 'p2', { type: 'word', text: 'GIRAFFE' })).toBe(false)
  expect(act(g, 'p2', { type: 'letter', letter: 'F' })).toBe(true)
})
it('rejects deadline-expired actions and auto-selects a word if the chooser waits', () => {
  const g = setup()
  expect(act(g, 'p1', { type: 'select', index: 0 }, 30000)).toBe(false)
  expect(g.tick(30000)).toBe(true)
  expect(g.view('p2').phase).toBe('guessing')
  const s = g.view('p2')
  expect(
    g.act(
      'p2',
      { type: 'letter', letter: 'G', round: s.round, turn: s.turn },
      s.turnDeadline,
    ),
  ).toBe(false)
  expect(g.tick(s.turnDeadline)).toBe(true)
  expect(g.view('p2').turn).toBeGreaterThan(s.turn)
})
it('keeps Turkish I and İ distinct, including whole words', () => {
  const g = new HangmanGame('tr', () => [
    { word: 'IŞIK', category: 'Doğa', perLetter: 20, points: 80 },
    ...choices.slice(1),
  ])
  g.join('p1', 'Bir')
  g.join('p2', 'İki')
  g.start('p1', 0)
  select(g)
  act(g, 'p2', { type: 'letter', letter: 'i' })
  expect(g.view('p2').revealed).toEqual([null, null, null, null])
  act(g, 'p2', { type: 'letter', letter: 'ı' })
  expect(g.view('p2').revealed).toEqual(['I', null, 'I', null])
  expect(act(g, 'p2', { type: 'word', text: 'ışık' })).toBe(true)
  expect(g.view('p2').phase).toBe('reveal')
})
it('gives each player three chooser turns before declaring a result', () => {
  const g = setup(3)
  for (let n = 0; n < 9; n++) {
    const s = g.view('p1')
    expect(s.chooser).toBe(`p${(n % 3) + 1}`)
    expect(act(g, s.chooser, { type: 'select', index: 1 }, n * 100)).toBe(true)
    const chosen = g.view(s.chooser).secret!
    const turn = g.view('p1').active
    expect(act(g, turn, { type: 'word', text: chosen }, n * 100 + 1)).toBe(true)
    expect(act(g, 'p1', { type: 'next' }, n * 100 + 2)).toBe(true)
  }
  expect(g.view('p1').phase).toBe('finished')
  expect(g.view('p1').players.map((p) => p.chosen)).toEqual([3, 3, 3])
  expect(g.view('p1').winners.length).toBeGreaterThan(0)
})
it('locks the roster, aborts without settlement on disconnect, transfers host, permits a fresh fair match', () => {
  const g = setup(3)
  select(g)
  expect(g.join('p4', 'Late')).toBe(false)
  g.leave('p1')
  expect(g.view('p2').phase).toBe('lobby')
  expect(g.view('p2').host).toBe('p2')
  expect(g.view('p2').players.map((p) => p.points)).toEqual([100, 100])
  expect(g.join('p4', 'Late')).toBe(true)
  expect(g.start('p2', 1)).toBe(true)
  expect(g.view('p2').startingPoints).toBe(100)
  expect(g.view('p2').chooser).toBe('p2')
})
it('requires at least two players, bounds membership and validates names', () => {
  const g = new HangmanGame('en', () => choices)
  expect(g.join('x', '\nBad')).toBe(false)
  expect(g.join('x', 'A'.repeat(21))).toBe(false)
  expect(g.join('p1', 'One')).toBe(true)
  expect(g.start('p1', 0)).toBe(false)
  for (let i = 2; i <= 8; i++) expect(g.join(`p${i}`, `Player ${i}`)).toBe(true)
  expect(g.join('p9', 'Extra')).toBe(false)
})

it('floors penalties at zero and can earn again from zero', () => {
  const g = setup()
  select(g)
  act(g, 'p2', { type: 'word', text: 'TIGER' })
  for (const letter of 'BCD') act(g, 'p2', { type: 'letter', letter })
  expect(g.view('p2').players[1].points).toBe(0)
  act(g, 'p2', { type: 'letter', letter: 'H' })
  expect(g.view('p2').players[1].points).toBe(0)
  act(g, 'p2', { type: 'letter', letter: 'F' })
  g.tick(180002)
  expect(g.view('p2').players[1].points).toBe(40)
})
it('awards the match to the highest score and rejects stale actions after replay', () => {
  const g = setup(2)
  for (let n = 0; n < 6; n++) {
    const s = g.view('p1'),
      index = n % 2 === 0 ? 0 : 1
    act(g, s.chooser, { type: 'select', index }, n * 100)
    act(
      g,
      g.view('p1').active,
      { type: 'word', text: choices[index].word },
      n * 100 + 1,
    )
    act(g, 'p1', { type: 'next' }, n * 100 + 2)
  }
  const result = g.view('p1')
  expect(result.players.map((p) => p.points)).toEqual([280, 520])
  expect(result.winners).toEqual(['p2'])
  expect(g.start('p1', 1000)).toBe(true)
  expect(
    g.act(
      'p1',
      { type: 'select', index: 0, round: result.round, turn: 0 },
      1001,
    ),
  ).toBe(false)
  expect(g.view('p1').players.map((p) => p.points)).toEqual([100, 100])
})
