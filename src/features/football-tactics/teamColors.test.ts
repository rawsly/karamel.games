import { expect, it } from 'vitest'
import { FORMATIONS } from './tactics'
import { markerForeground } from './teamColors'
it('offers thirteen presets including narrow and three-back shapes', () => {
  expect(FORMATIONS).toHaveLength(13)
  expect(FORMATIONS).toEqual(
    expect.arrayContaining([
      '4-1-4-1',
      '4-5-1',
      '4-4-1-1',
      '4-1-2-1-2',
      '4-3-2-1',
      '3-4-3',
      '3-4-2-1',
      '5-4-1',
    ]),
  )
})
it('keeps shirt numbers readable on dark and light colors', () => {
  expect(markerForeground('#000000')).toBe('#ffffff')
  expect(markerForeground('#ffffff')).toBe('#000000')
  expect(markerForeground('#ff0000')).toBe('#000000')
  expect(markerForeground('#0000ff')).toBe('#ffffff')
})
