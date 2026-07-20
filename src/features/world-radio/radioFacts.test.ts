import { describe, expect, it } from 'vitest'

import {
  FACT_DISPLAY_DURATION,
  FACT_MAX_DELAY,
  FACT_MIN_DELAY,
  createFactDeck,
  getFactDelay,
} from './radioFacts'

describe('world radio fact scheduling', () => {
  it('waits between thirty and forty-five seconds', () => {
    expect(getFactDelay(() => 0)).toBe(FACT_MIN_DELAY)
    expect(getFactDelay(() => 1)).toBe(FACT_MAX_DELAY)
    expect(FACT_MIN_DELAY).toBe(30_000)
    expect(FACT_MAX_DELAY).toBe(45_000)
    expect(FACT_DISPLAY_DURATION).toBe(8_000)
  })

  it('creates a non-repeating deck containing every fact', () => {
    const deck = createFactDeck(8, () => 0.5)

    expect(deck).toHaveLength(8)
    expect(new Set(deck).size).toBe(8)
    expect([...deck].sort((left, right) => left - right)).toEqual([
      0, 1, 2, 3, 4, 5, 6, 7,
    ])
  })
})
