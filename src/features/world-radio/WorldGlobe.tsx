import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { feature } from 'topojson-client'
import countries from 'world-atlas/countries-110m.json'

import {
  GLOBE_PALETTE,
  GLOBE_SCENE,
  projectCoordinatesToGlobe,
} from './globeScene'
import {
  createInitialGlobeViewState,
  saveGlobeViewState,
} from './globeViewState'
import type { RadioStation } from './radioStations'
import {
  createCatMarkerTexture,
  createDotMarkerTexture,
  getCatMarkerSizeForCameraDistance,
  getStationMarkerKind,
} from './stationMarker'

type PolygonCoordinates = number[][][]
type CountryCollection = {
  type: 'FeatureCollection'
  features: Array<{
    geometry:
      | { type: 'Polygon'; coordinates: PolygonCoordinates }
      | { type: 'MultiPolygon'; coordinates: PolygonCoordinates[] }
  }>
}

function drawPolygon(
  context: CanvasRenderingContext2D,
  polygon: PolygonCoordinates,
  width: number,
  height: number,
) {
  context.beginPath()
  for (const ring of polygon) {
    ring.forEach(([longitude, latitude], index) => {
      const x = ((longitude + 180) / 360) * width
      const y = ((90 - latitude) / 180) * height
      if (index === 0) context.moveTo(x, y)
      else context.lineTo(x, y)
    })
    context.closePath()
  }
  context.fill('evenodd')
  context.stroke()
}

function createEarthTexture(renderer: THREE.WebGLRenderer) {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 1024
  const context = canvas.getContext('2d')
  if (!context) return null

  const ocean = context.createLinearGradient(0, 0, 0, canvas.height)
  ocean.addColorStop(0, '#10294b')
  ocean.addColorStop(0.52, GLOBE_PALETTE.ocean)
  ocean.addColorStop(1, GLOBE_PALETTE.oceanDeep)
  context.fillStyle = ocean
  context.fillRect(0, 0, canvas.width, canvas.height)

  context.fillStyle = GLOBE_PALETTE.land
  context.strokeStyle = GLOBE_PALETTE.countryBorder
  context.lineWidth = 1.7
  const collection = feature(
    countries,
    countries.objects.countries,
  ) as unknown as CountryCollection
  if (collection.type === 'FeatureCollection') {
    for (const country of collection.features) {
      const geometry = country.geometry
      if (geometry.type === 'Polygon') {
        drawPolygon(context, geometry.coordinates, canvas.width, canvas.height)
      } else if (geometry.type === 'MultiPolygon') {
        for (const polygon of geometry.coordinates) {
          drawPolygon(context, polygon, canvas.width, canvas.height)
        }
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy()
  return texture
}

function createStars() {
  const positions = new Float32Array(900 * 3)
  for (let index = 0; index < 900; index += 1) {
    const radius = 8 + Math.random() * 10
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    positions[index * 3] = radius * Math.sin(phi) * Math.cos(theta)
    positions[index * 3 + 1] = radius * Math.cos(phi)
    positions[index * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  return new THREE.Points(
    geometry,
    new THREE.PointsMaterial({ color: '#fff4ce', size: 0.026 }),
  )
}

export function WorldGlobe({
  label,
  stations,
  selectedStationId,
  isAutoRotationPaused,
  onSelectStation,
}: Readonly<{
  label: string
  stations: readonly RadioStation[]
  selectedStationId: string | null
  isAutoRotationPaused: boolean
  onSelectStation: (station: RadioStation) => void
}>) {
  const containerRef = useRef<HTMLDivElement>(null)
  const onSelectStationRef = useRef(onSelectStation)
  const selectedStationIdRef = useRef(selectedStationId)
  const isAutoRotationPausedRef = useRef(isAutoRotationPaused)
  const markerMaterialsRef = useRef(new Map<string, THREE.SpriteMaterial>())
  const markerSpritesRef = useRef(new Map<string, THREE.Sprite>())
  const markerTexturesRef = useRef<{
    cat: THREE.CanvasTexture | null
    selectedCat: THREE.CanvasTexture | null
    dot: THREE.CanvasTexture | null
    selectedDot: THREE.CanvasTexture | null
  }>({ cat: null, selectedCat: null, dot: null, selectedDot: null })
  const cameraDistanceRef = useRef<number>(GLOBE_SCENE.initialCameraDistance)
  const viewStateRef = useRef(
    createInitialGlobeViewState(GLOBE_SCENE.initialCameraDistance),
  )

  useEffect(() => {
    isAutoRotationPausedRef.current = isAutoRotationPaused
  }, [isAutoRotationPaused])

  useEffect(() => {
    onSelectStationRef.current = onSelectStation
  }, [onSelectStation])

  useEffect(() => {
    selectedStationIdRef.current = selectedStationId
    for (const [stationId, material] of markerMaterialsRef.current) {
      const selected = stationId === selectedStationId
      const kind = getStationMarkerKind(selected, cameraDistanceRef.current)
      material.map =
        markerTexturesRef.current[
          kind === 'cat'
            ? 'cat'
            : kind === 'selected-cat'
              ? 'selectedCat'
              : kind === 'selected-dot'
                ? 'selectedDot'
                : 'dot'
        ]
      material.needsUpdate = true
      const size = getCatMarkerSizeForCameraDistance(
        selected,
        cameraDistanceRef.current,
      )
      markerSpritesRef.current.get(stationId)?.scale.set(size, size, 1)
    }
  }, [selectedStationId])

  useEffect(() => {
    const container = containerRef.current
    if (!container || typeof WebGLRenderingContext === 'undefined') return
    const markerMaterialsById = markerMaterialsRef.current
    const markerSpritesById = markerSpritesRef.current
    const viewState = viewStateRef.current

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / container.clientHeight,
      0.1,
      100,
    )
    camera.position.fromArray(viewState.cameraPosition)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.domElement.setAttribute('aria-hidden', 'true')
    container.append(renderer.domElement)

    const globe = new THREE.Group()
    globe.rotation.y = -0.45
    scene.add(globe)

    const earthTexture = createEarthTexture(renderer)
    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(GLOBE_SCENE.globeRadius, 96, 64),
      new THREE.MeshPhongMaterial({
        map: earthTexture,
        color: earthTexture ? '#ffffff' : '#1d5f8d',
        shininess: 3,
        specular: '#24435f',
      }),
    )
    globe.add(earth)

    const grid = new THREE.Mesh(
      new THREE.SphereGeometry(GLOBE_SCENE.globeRadius + 0.006, 36, 18),
      new THREE.MeshBasicMaterial({
        color: GLOBE_PALETTE.grid,
        opacity: GLOBE_PALETTE.gridOpacity,
        transparent: true,
        wireframe: true,
      }),
    )
    globe.add(grid)

    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(GLOBE_SCENE.globeRadius + 0.09, 64, 48),
      new THREE.MeshBasicMaterial({
        color: GLOBE_PALETTE.atmosphere,
        opacity: GLOBE_PALETTE.atmosphereOpacity,
        side: THREE.BackSide,
        transparent: true,
      }),
    )
    globe.add(atmosphere)

    const normalMarkerTexture = createCatMarkerTexture(false)
    const selectedMarkerTexture = createCatMarkerTexture(true)
    const dotMarkerTexture = createDotMarkerTexture(false)
    const selectedDotMarkerTexture = createDotMarkerTexture(true)
    markerTexturesRef.current = {
      cat: normalMarkerTexture,
      selectedCat: selectedMarkerTexture,
      dot: dotMarkerTexture,
      selectedDot: selectedDotMarkerTexture,
    }
    const markerMaterials: THREE.SpriteMaterial[] = []
    const markers = stations.map((station) => {
      const selected = station.id === selectedStationIdRef.current
      const kind = getStationMarkerKind(selected, camera.position.length())
      const material = new THREE.SpriteMaterial({
        map:
          kind === 'selected-dot'
            ? selectedDotMarkerTexture
            : kind === 'dot'
              ? dotMarkerTexture
              : selected
                ? selectedMarkerTexture
                : normalMarkerTexture,
        depthTest: true,
        depthWrite: false,
        transparent: true,
      })
      markerMaterials.push(material)
      markerMaterialsById.set(station.id, material)
      const marker = new THREE.Sprite(material)
      const size = getCatMarkerSizeForCameraDistance(
        selected,
        camera.position.length(),
      )
      marker.scale.set(size, size, 1)
      const point = projectCoordinatesToGlobe(
        station.latitude,
        station.longitude,
      )
      marker.position.set(point.x, point.y, point.z)
      marker.userData.station = station
      markerSpritesById.set(station.id, marker)
      globe.add(marker)
      return marker
    })

    const stars = createStars()
    scene.add(stars)
    scene.add(new THREE.AmbientLight('#7992b8', 0.8))
    const sunlight = new THREE.DirectionalLight('#e8c98f', 1.65)
    sunlight.position.set(-3, 4, 5)
    scene.add(sunlight)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.fromArray(viewState.orbitTarget)
    controls.enableDamping = true
    controls.enablePan = false
    controls.minDistance = GLOBE_SCENE.minimumCameraDistance
    controls.maxDistance = GLOBE_SCENE.maximumCameraDistance
    const allowsAutomaticMotion = !window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    controls.autoRotate = allowsAutomaticMotion
    controls.autoRotateSpeed = GLOBE_SCENE.autoRotateSpeed

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    const selectMarker = (event: PointerEvent) => {
      const bounds = renderer.domElement.getBoundingClientRect()
      pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1
      pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObjects(markers, false)[0]
      const station = hit?.object.userData.station as RadioStation | undefined
      if (station) onSelectStationRef.current(station)
    }
    renderer.domElement.addEventListener('click', selectMarker)

    const resizeObserver = new ResizeObserver(() => {
      if (!container.clientWidth || !container.clientHeight) return
      camera.aspect = container.clientWidth / container.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(container.clientWidth, container.clientHeight)
    })
    resizeObserver.observe(container)

    let animationFrame = 0
    const render = () => {
      controls.autoRotate =
        allowsAutomaticMotion && !isAutoRotationPausedRef.current
      controls.update()
      const cameraDistance = camera.position.length()
      if (Math.abs(cameraDistance - cameraDistanceRef.current) > 0.001) {
        cameraDistanceRef.current = cameraDistance
        for (const [stationId, marker] of markerSpritesById) {
          const size = getCatMarkerSizeForCameraDistance(
            stationId === selectedStationIdRef.current,
            cameraDistance,
          )
          marker.scale.set(size, size, 1)
          const kind = getStationMarkerKind(
            stationId === selectedStationIdRef.current,
            cameraDistance,
          )
          const nextTexture =
            kind === 'cat'
              ? normalMarkerTexture
              : kind === 'selected-cat'
                ? selectedMarkerTexture
                : kind === 'selected-dot'
                  ? selectedDotMarkerTexture
                  : dotMarkerTexture
          if (marker.material.map !== nextTexture) {
            marker.material.map = nextTexture
            marker.material.needsUpdate = true
          }
        }
      }
      renderer.render(scene, camera)
      animationFrame = requestAnimationFrame(render)
    }
    render()

    return () => {
      saveGlobeViewState(
        viewState,
        camera.position.toArray(),
        controls.target.toArray(),
      )
      cancelAnimationFrame(animationFrame)
      resizeObserver.disconnect()
      controls.dispose()
      renderer.domElement.removeEventListener('click', selectMarker)
      earthTexture?.dispose()
      earth.geometry.dispose()
      earth.material.dispose()
      grid.geometry.dispose()
      grid.material.dispose()
      atmosphere.geometry.dispose()
      atmosphere.material.dispose()
      markerMaterials.forEach((material) => material.dispose())
      markerMaterialsById.clear()
      markerSpritesById.clear()
      normalMarkerTexture?.dispose()
      selectedMarkerTexture?.dispose()
      dotMarkerTexture?.dispose()
      selectedDotMarkerTexture?.dispose()
      markerTexturesRef.current = {
        cat: null,
        selectedCat: null,
        dot: null,
        selectedDot: null,
      }
      stars.geometry.dispose()
      stars.material.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [stations])

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={label}
      className="world-radio-globe absolute inset-0 cursor-grab overflow-hidden active:cursor-grabbing"
    >
      <div aria-hidden="true" className="world-radio-globe-fallback" />
    </div>
  )
}
