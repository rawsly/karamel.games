import * as THREE from 'three'

import { GLOBE_SCENE } from './globeScene'

export const CAT_MARKER = Object.freeze({
  minimumSize: 0.018,
  maximumDotSize: 0.032,
  minimumCatSize: 0.045,
  maximumSize: 0.065,
  catZoomThreshold: 3.8,
  selectedScale: 1.12,
  size: 0.065,
  selectedSize: 0.0728,
  caramel: '#f5a623',
  ink: '#2d1b29',
  selectedOutline: '#78e4d5',
})

export type StationMarkerKind = 'dot' | 'selected-dot' | 'cat' | 'selected-cat'

export function getStationMarkerKind(
  selected: boolean,
  cameraDistance: number,
): StationMarkerKind {
  const isCat = cameraDistance < CAT_MARKER.catZoomThreshold
  if (isCat) return selected ? 'selected-cat' : 'cat'
  return selected ? 'selected-dot' : 'dot'
}

export function getCatMarkerSizeForCameraDistance(
  selected: boolean,
  cameraDistance: number,
) {
  const clampedDistance = Math.min(
    GLOBE_SCENE.maximumCameraDistance,
    Math.max(GLOBE_SCENE.minimumCameraDistance, cameraDistance),
  )
  const isCat = clampedDistance < CAT_MARKER.catZoomThreshold
  const zoomProgress = isCat
    ? (CAT_MARKER.catZoomThreshold - clampedDistance) /
      (CAT_MARKER.catZoomThreshold - GLOBE_SCENE.minimumCameraDistance)
    : (GLOBE_SCENE.maximumCameraDistance - clampedDistance) /
      (GLOBE_SCENE.maximumCameraDistance - CAT_MARKER.catZoomThreshold)
  const size = isCat
    ? CAT_MARKER.minimumCatSize +
      (CAT_MARKER.maximumSize - CAT_MARKER.minimumCatSize) * zoomProgress
    : CAT_MARKER.minimumSize +
      (CAT_MARKER.maximumDotSize - CAT_MARKER.minimumSize) * zoomProgress

  return selected ? size * CAT_MARKER.selectedScale : size
}

export function createDotMarkerTexture(selected: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const context = canvas.getContext('2d')
  if (!context) return null
  context.beginPath()
  context.arc(32, 32, selected ? 23 : 18, 0, Math.PI * 2)
  context.fillStyle = selected ? CAT_MARKER.selectedOutline : CAT_MARKER.caramel
  context.fill()
  if (selected) {
    context.lineWidth = 6
    context.strokeStyle = '#ffffff'
    context.stroke()
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.name = selected ? 'station-selected-dot' : 'station-dot'
  return texture
}

export function getCatMarkerAppearance(selected: boolean) {
  return {
    size: selected ? CAT_MARKER.selectedSize : CAT_MARKER.size,
    outline: selected ? CAT_MARKER.selectedOutline : CAT_MARKER.ink,
  }
}

export function getCatMarkerTextureKey(selected: boolean) {
  return selected ? 'karamel-station-selected' : 'karamel-station'
}

export function createCatMarkerTexture(selected: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const context = canvas.getContext('2d')
  if (!context) return null

  const { outline } = getCatMarkerAppearance(selected)
  context.lineJoin = 'round'
  context.lineCap = 'round'
  context.lineWidth = selected ? 10 : 8
  context.strokeStyle = outline
  context.fillStyle = CAT_MARKER.caramel

  context.beginPath()
  context.moveTo(28, 51)
  context.lineTo(24, 17)
  context.lineTo(51, 36)
  context.quadraticCurveTo(64, 31, 77, 36)
  context.lineTo(104, 17)
  context.lineTo(100, 51)
  context.quadraticCurveTo(110, 62, 106, 79)
  context.quadraticCurveTo(101, 105, 64, 108)
  context.quadraticCurveTo(27, 105, 22, 79)
  context.quadraticCurveTo(18, 62, 28, 51)
  context.closePath()
  context.fill()
  context.stroke()

  context.fillStyle = CAT_MARKER.ink
  context.beginPath()
  context.arc(49, 69, 5, 0, Math.PI * 2)
  context.arc(79, 69, 5, 0, Math.PI * 2)
  context.fill()

  context.fillStyle = '#f98ca7'
  context.beginPath()
  context.moveTo(59, 82)
  context.lineTo(69, 82)
  context.lineTo(64, 88)
  context.closePath()
  context.fill()

  context.strokeStyle = CAT_MARKER.ink
  context.lineWidth = 4
  context.beginPath()
  context.moveTo(64, 88)
  context.quadraticCurveTo(58, 96, 52, 91)
  context.moveTo(64, 88)
  context.quadraticCurveTo(70, 96, 76, 91)
  context.stroke()

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.name = getCatMarkerTextureKey(selected)
  return texture
}
