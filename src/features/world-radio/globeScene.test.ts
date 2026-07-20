import { describe, expect, it } from 'vitest'

import {
  GLOBE_SCENE,
  getCameraDistance,
  projectCoordinatesToGlobe,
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
})
