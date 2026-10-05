import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { feature } from 'topojson-client'
import countries from 'world-atlas/countries-110m.json'
import type { FeatureCollection, Geometry } from 'geojson'

import type { Language } from '../../i18n/language'
import { translations } from '../../i18n/translations'
import {
  GLOBE_PALETTE,
  GLOBE_SCENE,
  projectCoordinatesToGlobe,
} from './globeScene'
import {
  createInitialGlobeViewState,
  saveGlobeViewState,
} from './globeViewState'
import {
  COUNTRY_LABEL_ANCHORS,
  getCountryName,
  groupStationPins,
  isPointFacingCamera,
  placeGlobeLabels,
  unwrapTextureRing,
} from './globeLayout'
import { KaramelPin } from './KaramelPin'
import type { RadioStation } from './radioStations'
import { getStationMarkerKind } from './stationMarker'

function createEarthTexture(renderer: THREE.WebGLRenderer) {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 1024
  const context = canvas.getContext('2d')
  if (!context) return null
  context.fillStyle = GLOBE_PALETTE.ocean
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.fillStyle = GLOBE_PALETTE.land
  context.strokeStyle = GLOBE_PALETTE.countryBorder
  context.lineWidth = 0.8
  const collection = feature(
    countries,
    countries.objects.countries,
  ) as FeatureCollection<Geometry>
  for (const country of collection.features) {
    const polygons =
      country.geometry.type === 'Polygon'
        ? [country.geometry.coordinates]
        : country.geometry.type === 'MultiPolygon'
          ? country.geometry.coordinates
          : []
    for (const polygon of polygons) {
      for (const offset of [-canvas.width, 0, canvas.width]) {
        context.beginPath()
        for (const ring of polygon) {
          unwrapTextureRing(ring, canvas.width, canvas.height).forEach(
            ([x, y], index) => {
              if (index === 0) context.moveTo(x + offset, y)
              else context.lineTo(x + offset, y)
            },
          )
          context.closePath()
        }
        context.fill('evenodd')
        context.stroke()
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy()
  return texture
}

export function WorldGlobe({
  label,
  language,
  stations,
  selectedStationId,
  isAutoRotationPaused,
  onSelectStation,
  onSelectCluster,
}: Readonly<{
  label: string
  language: Language
  stations: readonly RadioStation[]
  selectedStationId: string | null
  isAutoRotationPaused: boolean
  onSelectStation: (station: RadioStation) => void
  onSelectCluster: (stations: readonly RadioStation[]) => void
}>) {
  const copy = translations[language].worldRadio
  const containerRef = useRef<HTMLDivElement>(null)
  const unavailableRef = useRef<HTMLParagraphElement>(null)
  const pinElementsRef = useRef(new Map<string, HTMLButtonElement>())
  const labelElementsRef = useRef(new Map<string, HTMLSpanElement>())
  const selectedStationIdRef = useRef(selectedStationId)
  const isAutoRotationPausedRef = useRef(isAutoRotationPaused)
  const viewStateRef = useRef(
    createInitialGlobeViewState(GLOBE_SCENE.initialCameraDistance),
  )
  const pins = useMemo(() => groupStationPins(stations), [stations])
  const selectedStation = stations.find(
    (station) => station.id === selectedStationId,
  )
  const labels = useMemo(
    () => [
      ...COUNTRY_LABEL_ANCHORS.map(([code, latitude, longitude]) => ({
        id: code,
        latitude,
        longitude,
        text: getCountryName(code, language),
        selected: false,
      })),
      ...(selectedStation
        ? [
            {
              id: 'selected-location',
              latitude: selectedStation.latitude,
              longitude: selectedStation.longitude,
              text: `${selectedStation.name} · ${selectedStation.city || selectedStation.region || getCountryName(selectedStation.countryCode, language)}`,
              selected: true,
            },
          ]
        : []),
    ],
    [language, selectedStation],
  )
  const labelsRef = useRef(labels)
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null)
  const pointerMovedRef = useRef(false)

  useEffect(() => {
    selectedStationIdRef.current = selectedStationId
    isAutoRotationPausedRef.current = isAutoRotationPaused
    labelsRef.current = labels
  }, [selectedStationId, isAutoRotationPaused, labels])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const unavailable = unavailableRef.current
    const pinElements = pinElementsRef.current
    const labelElements = labelElementsRef.current
    const viewState = viewStateRef.current
    if (typeof WebGLRenderingContext === 'undefined') {
      if (unavailable) unavailable.hidden = false
      return
    }
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      if (unavailable) unavailable.hidden = false
      return
    }
    if (unavailable) unavailable.hidden = true
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      100,
    )
    camera.position.fromArray(viewState.cameraPosition)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.domElement.setAttribute('aria-hidden', 'true')
    container.append(renderer.domElement)
    const globe = new THREE.Group()
    globe.rotation.y = -1.85
    scene.add(globe)
    const texture = createEarthTexture(renderer)
    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(GLOBE_SCENE.globeRadius, 96, 64),
      new THREE.MeshPhongMaterial({
        map: texture,
        color: texture ? '#ffffff' : GLOBE_PALETTE.ocean,
        shininess: 5,
        specular: '#294d64',
      }),
    )
    globe.add(earth)
    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(GLOBE_SCENE.globeRadius + 0.04, 64, 48),
      new THREE.MeshBasicMaterial({
        color: GLOBE_PALETTE.atmosphere,
        opacity: GLOBE_PALETTE.atmosphereOpacity,
        side: THREE.BackSide,
        transparent: true,
      }),
    )
    globe.add(atmosphere)
    scene.add(new THREE.AmbientLight('#ffffff', 1.65))
    const sunlight = new THREE.DirectionalLight('#fff2db', 1.8)
    sunlight.position.set(-3, 4, 5)
    scene.add(sunlight)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.fromArray(viewState.orbitTarget)
    controls.enableDamping = true
    controls.enablePan = false
    controls.minDistance = GLOBE_SCENE.minimumCameraDistance
    controls.maxDistance = GLOBE_SCENE.maximumCameraDistance
    controls.autoRotateSpeed = GLOBE_SCENE.autoRotateSpeed
    const motionPreference = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    )
    const resizeObserver = new ResizeObserver(() => {
      if (!container.clientWidth || !container.clientHeight) return
      camera.aspect = container.clientWidth / container.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(container.clientWidth, container.clientHeight)
    })
    resizeObserver.observe(container)
    const point = new THREE.Vector3()
    const projected = new THREE.Vector3()
    const project = (latitude: number, longitude: number) => {
      const coordinate = projectCoordinatesToGlobe(latitude, longitude)
      point
        .set(coordinate.x, coordinate.y, coordinate.z)
        .applyMatrix4(globe.matrixWorld)
      if (!isPointFacingCamera(point, camera.position)) return null
      projected.copy(point).project(camera)
      if (projected.z < -1 || projected.z > 1) return null
      const x = ((projected.x + 1) * container.clientWidth) / 2
      const y = ((1 - projected.y) * container.clientHeight) / 2
      if (
        x < 16 ||
        y < 16 ||
        x > container.clientWidth - 16 ||
        y > container.clientHeight - 16
      )
        return null
      return { x, y }
    }
    let animationFrame = 0
    const render = () => {
      controls.autoRotate =
        !motionPreference.matches && !isAutoRotationPausedRef.current
      controls.update()
      camera.updateMatrixWorld()
      globe.updateMatrixWorld()
      for (const pin of pins) {
        const element = pinElements.get(pin.id)
        if (!element) continue
        const selected = pin.stations.find(
          (station) => station.id === selectedStationIdRef.current,
        )
        const position = project(
          selected?.latitude ?? pin.latitude,
          selected?.longitude ?? pin.longitude,
        )
        element.hidden = !position
        if (position) {
          element.style.transform = `translate(${position.x}px, ${position.y}px) translate(-50%, -50%)`
          element.dataset.kind = getStationMarkerKind(
            Boolean(selected),
            camera.position.length(),
          )
        }
      }
      const candidates = []
      for (const entry of labelsRef.current) {
        const element = labelElements.get(entry.id)
        if (!element) continue
        const position = project(entry.latitude, entry.longitude)
        element.hidden = true
        if (position) {
          const y = position.y + (entry.selected ? 28 : 0)
          candidates.push({
            id: entry.id,
            x: position.x,
            y,
            width:
              element.offsetWidth || Math.min(entry.text.length * 7 + 16, 240),
            selected: entry.selected,
          })
        }
      }
      for (const entry of placeGlobeLabels(candidates)) {
        const element = labelElements.get(entry.id)
        if (!element) continue
        element.hidden = false
        element.style.transform = `translate(${entry.x}px, ${entry.y}px) translate(-50%, -50%)`
      }
      renderer.render(scene, camera)
      animationFrame = requestAnimationFrame(render)
    }
    render()
    const onContextLost = (event: Event) => {
      event.preventDefault()
      cancelAnimationFrame(animationFrame)
      if (unavailable) unavailable.hidden = false
      for (const element of pinElements.values()) element.hidden = true
      for (const element of labelElements.values()) element.hidden = true
    }
    renderer.domElement.addEventListener('webglcontextlost', onContextLost)
    return () => {
      saveGlobeViewState(
        viewState,
        camera.position.toArray(),
        controls.target.toArray(),
      )
      cancelAnimationFrame(animationFrame)
      resizeObserver.disconnect()
      controls.dispose()
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost)
      texture?.dispose()
      earth.geometry.dispose()
      earth.material.dispose()
      atmosphere.geometry.dispose()
      atmosphere.material.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [pins])

  return (
    <div
      className="world-radio-globe world-radio-map-viewport overflow-hidden"
      onPointerDownCapture={(event) => {
        pointerStartRef.current = { x: event.clientX, y: event.clientY }
        pointerMovedRef.current = false
      }}
      onPointerMoveCapture={(event) => {
        const start = pointerStartRef.current
        if (
          start &&
          Math.hypot(event.clientX - start.x, event.clientY - start.y) > 6
        )
          pointerMovedRef.current = true
      }}
    >
      <div
        ref={containerRef}
        role="img"
        aria-label={label}
        className="absolute inset-0 cursor-grab active:cursor-grabbing"
      >
        <div aria-hidden="true" className="world-radio-globe-fallback" />
      </div>
      <div
        aria-hidden="true"
        data-testid="globe-country-labels"
        className="pointer-events-none absolute inset-0 z-[2]"
      >
        {labels.map((entry) => (
          <span
            key={entry.id}
            ref={(element) => {
              if (element) labelElementsRef.current.set(entry.id, element)
              else labelElementsRef.current.delete(entry.id)
            }}
            data-country-label={entry.id}
            hidden
            className={`world-radio-place-label ${entry.selected ? 'world-radio-place-label--selected' : ''}`}
          >
            {entry.text}
          </span>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-0 z-[3]">
        {pins.map((pin) => {
          const selected = pin.stations.some(
            (station) => station.id === selectedStationId,
          )
          return (
            <button
              key={pin.id}
              ref={(element) => {
                if (element) pinElementsRef.current.set(pin.id, element)
                else pinElementsRef.current.delete(pin.id)
              }}
              type="button"
              hidden
              data-station-pin={pin.id}
              data-selected={selected}
              className="world-radio-pin pointer-events-auto"
              aria-label={
                pin.stations.length > 1
                  ? copy.clusterLabel(
                      pin.stations.length,
                      getCountryName(pin.stations[0].countryCode, language),
                    )
                  : copy.playStation(pin.stations[0].name)
              }
              onClick={(event) => {
                if (event.detail > 0 && pointerMovedRef.current) return
                if (pin.stations.length > 1) onSelectCluster(pin.stations)
                else onSelectStation(pin.stations[0])
              }}
            >
              <KaramelPin className="world-radio-pin-cat" />
              <span aria-hidden="true" className="world-radio-pin-dot" />
              {pin.stations.length > 1 && (
                <span aria-hidden="true" className="world-radio-pin-count">
                  {pin.stations.length}
                </span>
              )}
            </button>
          )
        })}
      </div>
      <p
        ref={unavailableRef}
        hidden
        role="status"
        className="pointer-events-none absolute top-[45%] left-1/2 z-[4] w-56 -translate-x-1/2 rounded-2xl bg-[#0b1230]/90 p-3 text-center text-sm text-white/80"
      >
        {copy.globeUnavailable}
      </p>
    </div>
  )
}
