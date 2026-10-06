import { describe, expect, it } from 'vitest'
import { createArrow } from './arrows'

describe('tactical arrow geometry', () => {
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
