export type GlobeVector = [number, number, number]

export type GlobeViewState = {
  cameraPosition: GlobeVector
  orbitTarget: GlobeVector
}

export function createInitialGlobeViewState(
  initialCameraDistance: number,
): GlobeViewState {
  return {
    cameraPosition: [
      0,
      initialCameraDistance * 0.6,
      initialCameraDistance * 0.8,
    ],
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
