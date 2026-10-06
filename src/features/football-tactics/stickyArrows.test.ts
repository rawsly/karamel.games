import { expect, it } from 'vitest'
import { resolveArrow, reshapeArrow, translateArrow } from './arrows'
it('resolves attached endpoints from current player positions and preserves free endpoints', () => {
  const arrow = {
    start: { x: 10, y: 10 },
    end: { x: 80, y: 20 },
    startPlayer: 'home-2',
  }
  expect(resolveArrow(arrow, [{ id: 'home-2', x: 35, y: 60 }])).toEqual({
    ...arrow,
    start: { x: 35, y: 60 },
  })
  expect(resolveArrow(arrow, [])).toEqual(arrow)
})
it('preserves the other anchor when reshaping, and detaches both when translated', () => {
  const arrow = {
    start: { x: 10, y: 10 },
    end: { x: 80, y: 20 },
    startPlayer: 'home-2',
    endPlayer: 'away-2',
  }
  expect(reshapeArrow(arrow, 'end', { x: 70, y: 40 })).toMatchObject({
    startPlayer: 'home-2',
    endPlayer: undefined,
  })
  expect(translateArrow(arrow, 1, 1)).toEqual({
    start: { x: 11, y: 11 },
    end: { x: 81, y: 21 },
  })
})
