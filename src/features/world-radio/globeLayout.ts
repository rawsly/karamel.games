import type { Language } from '../../i18n/language'
import { MAX_GLOBE_STATIONS, type RadioStation } from './radioStations'
import { GLOBE_SCENE } from './globeScene'

type Point = Readonly<{ x: number; y: number; z: number }>
export type StationPin = Readonly<{
  id: string
  latitude: number
  longitude: number
  stations: readonly RadioStation[]
}>
export type GlobeLabel = Readonly<{
  id: string
  x: number
  y: number
  width: number
  selected: boolean
}>

export function unwrapTextureRing(
  ring: readonly number[][],
  width: number,
  height: number,
): number[][] {
  let previousX: number | undefined
  return ring.map(([longitude, latitude]) => {
    let x = ((longitude + 180) / 360) * width
    if (previousX !== undefined) {
      while (x - previousX > width / 2) x -= width
      while (x - previousX < -width / 2) x += width
    }
    previousX = x
    return [x, ((90 - latitude) / 180) * height]
  })
}

export function isPointFacingCamera(point: Point, camera: Point): boolean {
  return (
    point.x * camera.x + point.y * camera.y + point.z * camera.z >
    GLOBE_SCENE.globeRadius * GLOBE_SCENE.stationMarkerRadius
  )
}

export function groupStationPins(
  stations: readonly RadioStation[],
): StationPin[] {
  const groups = new Map<string, RadioStation[]>()
  for (const station of stations) {
    const key = `${station.countryCode}:${Math.round(station.latitude)}:${Math.round(station.longitude)}`
    const group = groups.get(key) ?? []
    group.push(station)
    groups.set(key, group)
  }
  return [...groups].map(([id, group]) => ({
    id,
    stations: group,
    latitude: group[0].latitude,
    longitude: group[0].longitude,
  }))
}

export function selectGlobeStations(
  stations: readonly RadioStation[],
  countryStations: readonly RadioStation[],
  selectedId?: string,
): RadioStation[] {
  const unique = new Map(
    [...countryStations, ...stations].map((station) => [station.id, station]),
  )
  const selected = unique.get(selectedId ?? '')
  return [
    ...(selected ? [selected] : []),
    ...[...unique.values()].filter((station) => station.id !== selectedId),
  ].slice(0, MAX_GLOBE_STATIONS)
}

export function placeGlobeLabels(labels: readonly GlobeLabel[]): GlobeLabel[] {
  const placed: GlobeLabel[] = []
  for (const label of [...labels].sort(
    (a, b) => Number(b.selected) - Number(a.selected),
  )) {
    if (
      placed.some(
        (other) =>
          Math.abs(label.y - other.y) < 24 &&
          Math.abs(label.x - other.x) < (label.width + other.width) / 2 + 10,
      )
    )
      continue
    placed.push(label)
  }
  return placed
}

const countryNames = {
  en: new Intl.DisplayNames(['en'], { type: 'region' }),
  tr: new Intl.DisplayNames(['tr'], { type: 'region' }),
}

export function getCountryName(
  countryCode: string,
  language: Language,
): string {
  if (countryCode === 'TR') return 'Türkiye'
  return countryNames[language].of(countryCode) ?? countryCode
}

// Deliberate interior anchors for overview labels. These are countries, not station cities.
export const COUNTRY_LABEL_ANCHORS: readonly (readonly [
  string,
  number,
  number,
])[] = [
  ['TR', 39, 35],
  ['GB', 54, -2],
  ['FR', 46, 2],
  ['DE', 51, 10],
  ['ES', 40, -4],
  ['IT', 43, 12],
  ['SE', 63, 16],
  ['NO', 65, 13],
  ['PL', 52, 19],
  ['UA', 49, 31],
  ['GR', 39, 22],
  ['RO', 46, 25],
  ['US', 39, -101],
  ['CA', 57, -105],
  ['MX', 24, -103],
  ['BR', -10, -52],
  ['AR', -35, -65],
  ['CL', -30, -71],
  ['CO', 4, -73],
  ['PE', -10, -75],
  ['AU', -25, 134],
  ['NZ', -43, 172],
  ['JP', 36, 138],
  ['CN', 35, 105],
  ['IN', 23, 79],
  ['RU', 61, 100],
  ['KZ', 48, 67],
  ['MN', 47, 104],
  ['ID', -2, 114],
  ['TH', 16, 101],
  ['SA', 24, 44],
  ['IR', 32, 54],
  ['EG', 27, 30],
  ['ZA', -29, 24],
  ['NG', 9, 8],
  ['KE', 0, 38],
  ['DZ', 28, 3],
  ['MA', 32, -7],
  ['ET', 9, 39],
  ['CD', -3, 23],
]
