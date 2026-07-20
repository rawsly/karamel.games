import { describe, expect, it } from 'vitest'

import {
  createInitialGlobeViewState,
  saveGlobeViewState,
} from './globeViewState'

describe('globe view state', () => {
  it('starts at the configured camera position and centered orbit target', () => {
    expect(createInitialGlobeViewState(3.4)).toEqual({
      cameraPosition: [0, 0.15, 3.4],
      orbitTarget: [0, 0, 0],
    })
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
