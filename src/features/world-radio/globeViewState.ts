export type GlobeVector = [number, number, number]

export type GlobeViewState = {
  cameraPosition: GlobeVector
  orbitTarget: GlobeVector
}

export function createInitialGlobeViewState(
  initialCameraDistance: number,
): GlobeViewState {
  return {
    cameraPosition: [0, 0.15, initialCameraDistance],
    orbitTarget: [0, 0, 0],
  }
}

export function saveGlobeViewState(
  state: GlobeViewState,
  cameraPosition: GlobeVector,
  orbitTarget: GlobeVector,
) {
  state.cameraPosition = [...cameraPosition]
  state.orbitTarget = [...orbitTarget]
}
