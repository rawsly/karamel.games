import { describe, expect, it } from 'vitest'

import {
  GLOBE_SCENE,
  GLOBE_PALETTE,
  getCameraDistance,
  projectCoordinatesToGlobe,
  shouldPauseAutoRotation,
} from './globeScene'

describe('world radio globe scene', () => {
  it('keeps the globe camera within useful zoom limits', () => {
    expect(getCameraDistance(-100)).toBe(GLOBE_SCENE.minimumCameraDistance)
    expect(getCameraDistance(100)).toBe(GLOBE_SCENE.maximumCameraDistance)
    expect(getCameraDistance(4.2)).toBe(4.2)
  })

  it('reserves a marker layer above the globe surface', () => {
    expect(GLOBE_SCENE.stationMarkerRadius).toBeGreaterThan(
      GLOBE_SCENE.globeRadius,
    )
  })

  it('projects latitude and longitude onto the station marker layer', () => {
    const point = projectCoordinatesToGlobe(0, 0)

    expect(point.x).toBeCloseTo(GLOBE_SCENE.stationMarkerRadius)
    expect(point.y).toBeCloseTo(0)
    expect(point.z).toBeCloseTo(0)
    expect(Math.hypot(point.x, point.y, point.z)).toBeCloseTo(
      GLOBE_SCENE.stationMarkerRadius,
    )
  })

  it('uses a calm automatic rotation speed', () => {
    expect(GLOBE_SCENE.autoRotateSpeed).toBe(0.12)
  })

  it('uses a dark, high-contrast map palette with restrained glow', () => {
    expect(GLOBE_PALETTE.land).toBe('#91ad93')
    expect(GLOBE_PALETTE.ocean).toBe('#071a35')
    expect(GLOBE_PALETTE.atmosphereOpacity).toBeLessThanOrEqual(0.06)
    expect(GLOBE_PALETTE.gridOpacity).toBeLessThanOrEqual(0.06)
  })

  it('pauses automatic rotation only while tuning or playing', () => {
    expect(shouldPauseAutoRotation('loading')).toBe(true)
    expect(shouldPauseAutoRotation('playing')).toBe(true)
    expect(shouldPauseAutoRotation('idle')).toBe(false)
    expect(shouldPauseAutoRotation('paused')).toBe(false)
    expect(shouldPauseAutoRotation('error')).toBe(false)
  })
})
