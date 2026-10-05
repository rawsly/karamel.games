// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { DrawingGame } from './drawingGame.ts'

function game(target = 1000) {
  const room = new DrawingGame('en', target, () => 'cat')
  room.join('a', 'Mittens')
  room.join('b', 'Whiskers')
  room.join('c', 'Karamel')
  room.start('a', 0)
  room.select('a', 'cat', 0)
  return room
}
describe('authoritative drawing game', () => {
  it('undoes a whole streamed gesture or fill, preserves previous work and restores capacity', () => {
    const room = game()
    expect(room.undo('a')).toBe(false)
    const stroke = {
      color: '#000000',
      size: 8,
      points: [
        [0, 0],
        [0.5, 0.5],
      ],
      gesture: 'first',
    }
    room.draw('a', stroke)
    room.draw('a', { ...stroke, gesture: 'second' })
    room.draw('a', { ...stroke, gesture: 'second' })
    expect(room.undo('b')).toBe(false)
    expect(room.undo('a')).toBe(true)
    expect(room.strokes).toHaveLength(1)
    expect(room.strokes[0]).toEqual(stroke)
    for (let i = 0; i < 32; i++)
      room.fill('a', { color: '#4d9b73', point: [0, 0] })
    expect(room.fill('a', { color: '#4d9b73', point: [0, 0] })).toBe(false)
    room.undo('a')
    expect(room.fill('a', { color: '#4d9b73', point: [0, 0] })).toBe(true)
    room.clear('a')
    expect(room.undo('a')).toBe(false)
    room.draw('a', {
      ...stroke,
      points: Array.from({ length: 32 }, () => [0, 0]),
      gesture: undefined,
    })
    for (let i = 1; i < 375; i++)
      room.draw('a', {
        ...stroke,
        points: Array.from({ length: 32 }, () => [0, 0]),
        gesture: undefined,
      })
    expect(room.draw('a', stroke)).toBe(false)
    room.undo('a')
    expect(room.draw('a', stroke)).toBe(true)
    room.guess('b', 'cat', 1)
    room.guess('c', 'cat', 2)
    expect(room.undo('a')).toBe(false)
  })
  it('validates bucket fills, preserves their order with strokes, caps them and clears them', () => {
    const room = game()
    const fill = { color: '#4d9b73', point: [0.5, 0.5] }
    expect(room.fill('b', fill)).toBe(false)
    for (const point of [[NaN, 0], [-1, 0], [1.1, 0], [0], ['0', 0]])
      expect(room.fill('a', { ...fill, point })).toBe(false)
    expect(room.fill('a', { ...fill, color: 'green' })).toBe(false)
    room.draw('a', { color: '#000000', size: 8, points: [[0, 0]] })
    expect(room.fill('a', fill)).toBe(true)
    room.draw('a', { color: '#ffffff', size: 8, points: [[1, 1]] })
    expect(room.strokes[1]).toEqual({ kind: 'fill', ...fill })
    for (let i = 1; i < 32; i++) expect(room.fill('a', fill)).toBe(true)
    expect(room.fill('a', fill)).toBe(false)
    expect(room.clear('a')).toBe(true)
    expect(room.strokes).toEqual([])
    expect(room.fill('a', fill)).toBe(true)
  })
  it('keeps the winner announcement when the winning cat leaves', () => {
    const room = game(100)
    room.guess('b', 'cat', 1)
    room.leave('b', 2)
    expect(room.view('a').winnerName).toBe('Whiskers')
  })
  it('caps rooms and drawings, and resets the board for the next drawer', () => {
    const room = game()
    for (let i = 0; i < 5; i++)
      expect(room.join(`extra-${i}`, `Cat ${i}`)).toBe(true)
    expect(room.join('ninth', 'Too many')).toBe(false)
    for (let i = 0; i < 600; i++)
      expect(
        room.draw('a', { color: '#222222', size: 4, points: [[0, 0]] }),
      ).toBe(true)
    expect(
      room.draw('a', { color: '#222222', size: 4, points: [[0, 0]] }),
    ).toBe(false)
    expect(room.clear('b')).toBe(false)
    room.leave('a', 1)
    expect(room.view('b').phase).toBe('reveal')
    room.tick(5001)
    room.select('b', room.view('b').choices[0], 5001)
    expect(room.strokes).toEqual([])
    expect(room.view('b').drawer).toBe('b')
  })
  it('matches Turkish case and spacing', () => {
    const room = new DrawingGame('tr', 100, () => 'balık')
    room.join('a', 'Çizen')
    for (let i = 0; i < 5; i++) room.join(`b${i}`, `Kedi ${i}`)
    room.start('a', 0)
    room.select('a', 'balık', 0)
    expect(room.guess('b0', ' BALIK ', 1)).toBe(true)
    expect(room.view('a').players[1].score).toBe(100)
  })
  it('allows drawer points to cross the target and win', () => {
    const room = new DrawingGame('en', 200, () => 'cat')
    for (const id of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']) room.join(id, id)
    room.start('a', 0)
    room.select('a', 'cat', 0)
    for (const [i, id] of ['b', 'c', 'd', 'e', 'f', 'g', 'h'].entries())
      room.guess(id, 'cat', i + 1)
    room.tick(5007)
    const secondWord = room.view('b').choices[0]
    room.select('b', secondWord, 5007)
    for (const [i, id] of ['c', 'd', 'e', 'f'].entries())
      room.guess(id, secondWord, 5008 + i)
    expect(room.view('b').winner).toBe('b')
    expect(room.view('b').players[1].score).toBe(200)
  })
  it('hides the word and rejects drawer guesses and unauthorized drawing', () => {
    const room = game()
    expect(room.view('a').word).toBe('cat')
    expect(room.view('b').word).toBeNull()
    expect(room.guess('a', 'cat', 1)).toBe(false)
    expect(
      room.draw('b', { color: '#222222', size: 4, points: [[0.2, 0.2]] }),
    ).toBe(false)
  })
  it('scores arrival order once and rewards the drawer for each solver', () => {
    const room = game()
    room.guess('b', ' CAT ', 1)
    room.guess('b', 'cat', 2)
    room.guess('c', 'cat', 3)
    expect(room.view('b').players.map((p) => p.score)).toEqual([50, 100, 80])
    expect(room.view('b').phase).toBe('reveal')
    expect(room.view('b').word).toBe('cat')
    room.tick(5003)
    expect(room.view('b').drawer).toBe('b')
    expect(room.view('c').word).toBeNull()
  })
  it('finishes immediately at target and rematches only on host command', () => {
    const room = game(100)
    room.guess('b', 'cat', 1)
    expect(room.view('a').winner).toBe('b')
    expect(room.view('a').phase).toBe('finished')
    expect(room.start('b', 2)).toBe(false)
    room.start('a', 2)
    expect(room.view('a').players.every((p) => p.score === 0)).toBe(true)
  })
  it('times out, queues late arrivals, transfers host and pauses without opponents', () => {
    const room = game()
    room.join('d', 'Late cat')
    expect(room.guess('d', 'cat', 1)).toBe(false)
    room.tick(80000)
    expect(room.view('b').phase).toBe('reveal')
    room.leave('a', 80001)
    expect(room.view('b').host).toBe('b')
    room.leave('c', 80002)
    room.leave('d', 80003)
    expect(room.view('b').phase).toBe('lobby')
  })
  it('rejects expired guesses and invalid or excessive strokes', () => {
    const room = game()
    expect(
      room.draw('a', { color: '#222222', size: 4, points: [[2, 0]] }),
    ).toBe(false)
    expect(
      room.draw('a', { color: 'url(evil)', size: 4, points: [[0, 0]] }),
    ).toBe(false)
    expect(
      room.draw('a', {
        color: '#222222',
        size: 4,
        points: [
          [0, 0],
          [1, 1],
        ],
      }),
    ).toBe(true)
    expect(room.guess('b', 'cat', 80000)).toBe(false)
    expect(room.view('b').players[1].score).toBe(0)
  })
})
