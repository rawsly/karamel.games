import { describe, expect, it } from 'vitest'

import { GLOBE_SCENE, getCameraDistance } from './globeScene'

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
})
