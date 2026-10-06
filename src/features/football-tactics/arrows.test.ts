import { describe, expect, it } from 'vitest'
import { createArrow, translateArrow } from './arrows'

describe('tactical arrow geometry', () => {
  it('moves both endpoints together within the pitch', () => {
    expect(
      translateArrow(
        { start: { x: 20, y: 30 }, end: { x: 80, y: 90 } },
        30,
        30,
      ),
    ).toEqual({ start: { x: 40, y: 40 }, end: { x: 100, y: 100 } })
  })
  it('bounds coordinates and preserves direction', () => {
    expect(createArrow({ x: -5, y: 25 }, { x: 120, y: 70 })).toEqual({
      start: { x: 0, y: 25 },
      end: { x: 100, y: 70 },
    })
  })
  it('rejects tiny gestures and nonfinite coordinates', () => {
    expect(createArrow({ x: 10, y: 10 }, { x: 10.1, y: 10.1 })).toBeNull()
    expect(createArrow({ x: NaN, y: 10 }, { x: 20, y: 20 })).toBeNull()
  })
})
