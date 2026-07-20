export const GLOBE_SCENE = Object.freeze({
  globeRadius: 1.5,
  stationMarkerRadius: 1.54,
  autoRotateSpeed: 0.12,
  initialCameraDistance: 4.5,
  minimumCameraDistance: 3,
  maximumCameraDistance: 6.5,
})

export const GLOBE_PALETTE = Object.freeze({
  ocean: '#071a35',
  oceanDeep: '#030817',
  land: '#8f6328',
  countryBorder: '#e5bf76',
  grid: '#4ba49f',
  gridOpacity: 0.045,
  atmosphere: '#4b9eba',
  atmosphereOpacity: 0.045,
})

export type WorldRadioPlaybackState =
  'idle' | 'loading' | 'playing' | 'paused' | 'error'

export function shouldPauseAutoRotation(state: WorldRadioPlaybackState) {
  return state === 'loading' || state === 'playing'
}

export function getCameraDistance(distance: number) {
  return Math.min(
    GLOBE_SCENE.maximumCameraDistance,
    Math.max(GLOBE_SCENE.minimumCameraDistance, distance),
  )
}

export function projectCoordinatesToGlobe(latitude: number, longitude: number) {
  const latitudeRadians = (latitude * Math.PI) / 180
  const longitudeRadians = (longitude * Math.PI) / 180
  const radius = GLOBE_SCENE.stationMarkerRadius

  return {
    x: radius * Math.cos(latitudeRadians) * Math.cos(longitudeRadians),
    y: radius * Math.sin(latitudeRadians),
    z: -radius * Math.cos(latitudeRadians) * Math.sin(longitudeRadians),
  }
}
