import { expect, test } from 'vitest'
import { WhoGame } from './whoGame.ts'
function setup(turn = 'traditional', history = true, mode = 'classic') {
  const g = new WhoGame()
  g.join('a', 'Ada')
  g.join('b', 'Bob')
  const act = (id: string, type: string, data = {}, now = 100) =>
    g.act(id, { type, ...data }, now)
  expect(act('b', 'settings', { turn: 'timed' })).toBe(false)
  expect(g.view('a').turn).toBe('traditional')
  expect(act('a', 'settings', { turn, history, mode })).toBe(true)
  expect(act('a', 'start')).toBe(true)
  return { g, act }
}
test.each(['traditional', 'round', 'timed'])('yes and no in %s', (turn) => {
  const { g, act } = setup(turn)
  expect(g.view('a').players[0].card).toBeNull()
  expect(g.view('b').players[0].card).toBeTruthy()
  expect(act('b', 'ask', { text: 'mine?' })).toBe(false)
  for (const answer of ['yes', 'no']) {
    expect(act('a', 'ask', { text: 'Alive?' })).toBe(true)
    expect(act('a', 'vote', { answer, seq: g.view('a').seq })).toBe(false)
    expect(act('b', 'vote', { answer, seq: g.view('a').seq })).toBe(true)
    expect(g.view('a').log.length).toBeGreaterThan(0)
    expect(g.view('b').log).toEqual([])
    if (turn === 'round') break
  }
  expect(g.view('a').active).toBe(turn === 'timed' ? 'a' : 'b')
})
test('deadline cancels pending vote even before next tick', () => {
  const { g, act } = setup('timed', false)
  act('a', 'ask', { text: 'Animal?' })
  act('b', 'vote', { seq: g.view('b').seq, answer: 'yes' })
  expect(g.view('a').log).toEqual([])
  expect(JSON.stringify(g.view('a'))).not.toContain('Animal?')
  act('a', 'ask', { text: 'Cat?' })
  act('b', 'vote', { seq: g.view('b').seq, answer: 'yes' }, 60101)
  expect(g.view('a').active).toBe('b')
  expect(g.view('a').pending).toBeNull()
})
test('friends write privately then reveal and rematch', () => {
  const { g, act } = setup('traditional', true, 'friends')
  act('a', 'write', { text: 'Tiger' })
  expect(JSON.stringify(g.view('b'))).not.toContain('Tiger')
  act('b', 'write', { text: 'Zebra' })
  expect(JSON.stringify(g.view('a'))).not.toContain('Zebra')
  for (const [id, other, text] of [
    ['a', 'b', 'Zebra'],
    ['b', 'a', 'Tiger'],
  ]) {
    expect(act(id, 'guess', { text })).toBe(true)
    act(other, 'vote', { answer: 'yes', seq: g.view(id).seq })
  }
  expect(g.view('a').phase).toBe('finished')
  expect(act('a', 'start')).toBe(true)
  expect(JSON.stringify(g.view('a'))).not.toContain('Tiger')
  g.leave('a')
  expect(g.view('b').phase).toBe('lobby')
})
