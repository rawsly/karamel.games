import { describe, expect, it } from 'vitest'

import {
  CAT_MARKER,
  getCatMarkerAppearance,
  getCatMarkerSizeForCameraDistance,
  getCatMarkerTextureKey,
  getStationMarkerKind,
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

  it('uses tiny dots at the initial and distant views', () => {
    expect(getStationMarkerKind(false, 6.5)).toBe('dot')
    expect(getStationMarkerKind(false, 4.5)).toBe('dot')
    expect(getStationMarkerKind(true, 4.5)).toBe('selected-dot')
    expect(getCatMarkerSizeForCameraDistance(false, 6.5)).toBe(
      CAT_MARKER.minimumSize,
    )
    expect(getCatMarkerSizeForCameraDistance(false, 4.5)).toBeLessThan(0.04)
  })

  it('reveals a small cat only after zooming close', () => {
    const far = getCatMarkerSizeForCameraDistance(false, 6.5)
    const defaultView = getCatMarkerSizeForCameraDistance(false, 4.5)
    const close = getCatMarkerSizeForCameraDistance(false, 3)

    expect(getStationMarkerKind(false, 3.9)).toBe('dot')
    expect(getStationMarkerKind(false, 3.7)).toBe('cat')
    expect(getStationMarkerKind(true, 3.7)).toBe('selected-cat')
    expect(far).toBeLessThan(defaultView)
    expect(defaultView).toBeLessThan(close)
    expect(close).toBe(CAT_MARKER.maximumSize)
    expect(close).toBeLessThanOrEqual(0.07)
    expect(getCatMarkerSizeForCameraDistance(true, 3)).toBeLessThanOrEqual(0.08)
  })

  it('clamps zoom sizing and keeps the selected cat slightly larger', () => {
    expect(getCatMarkerSizeForCameraDistance(false, 100)).toBe(
      CAT_MARKER.minimumSize,
    )
    expect(getCatMarkerSizeForCameraDistance(false, -100)).toBe(
      CAT_MARKER.maximumSize,
    )
    expect(getCatMarkerSizeForCameraDistance(true, 4.5)).toBeGreaterThan(
      getCatMarkerSizeForCameraDistance(false, 4.5),
    )
  })
})
