import { describe, expect, it } from 'vitest'

import {
  createInitialGlobeViewState,
  saveGlobeViewState,
} from './globeViewState'

describe('globe view state', () => {
  it('starts looking north toward the discovery stations at the configured distance', () => {
    const state = createInitialGlobeViewState(3.4)
    expect(state.cameraPosition[1]).toBeGreaterThan(3.4 * 0.3)
    expect(Math.hypot(...state.cameraPosition)).toBeCloseTo(3.4)
    expect(state.orbitTarget).toEqual([0, 0, 0])
  })

  it('captures zoom, viewing angle, and orbit target for a scene rebuild', () => {
    const state = createInitialGlobeViewState(3.4)

    saveGlobeViewState(state, [1.2, -0.4, 2.1], [0.1, 0.2, -0.1])

    expect(state).toEqual({
      cameraPosition: [1.2, -0.4, 2.1],
      orbitTarget: [0.1, 0.2, -0.1],
    })
  })
})
