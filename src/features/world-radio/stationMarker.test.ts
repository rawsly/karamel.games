import { describe, expect, it } from 'vitest'

import {
  CAT_MARKER,
  getCatMarkerAppearance,
  getCatMarkerTextureKey,
} from './stationMarker'

describe('world radio cat station marker', () => {
  it('uses a small cat pawn above the globe surface', () => {
    expect(CAT_MARKER.size).toBeGreaterThan(0)
    expect(CAT_MARKER.selectedSize).toBeGreaterThan(CAT_MARKER.size)
  })

  it('gives a selected cat a distinct mint outline', () => {
    expect(getCatMarkerAppearance(false)).toEqual({
      size: CAT_MARKER.size,
      outline: '#2d1b29',
    })
    expect(getCatMarkerAppearance(true)).toEqual({
      size: CAT_MARKER.selectedSize,
      outline: '#78e4d5',
    })
  })

  it('uses a separate cached texture for each marker state', () => {
    expect(getCatMarkerTextureKey(false)).toBe('karamel-station')
    expect(getCatMarkerTextureKey(true)).toBe('karamel-station-selected')
  })
})
