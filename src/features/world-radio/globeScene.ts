export const GLOBE_SCENE = Object.freeze({
  globeRadius: 1.5,
  stationMarkerRadius: 1.54,
  initialCameraDistance: 4.5,
  minimumCameraDistance: 3,
  maximumCameraDistance: 6.5,
})

export function getCameraDistance(distance: number) {
  return Math.min(
    GLOBE_SCENE.maximumCameraDistance,
    Math.max(GLOBE_SCENE.minimumCameraDistance, distance),
  )
}
