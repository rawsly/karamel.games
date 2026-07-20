export type RadioStation = Readonly<{
  id: string
  name: string
  city: string
  country: string
  countryCode: string
  latitude: number
  longitude: number
  streamUrl: string
}>

type RadioBrowserStation = Readonly<{
  stationuuid?: unknown
  name?: unknown
  state?: unknown
  country?: unknown
  countrycode?: unknown
  geo_lat?: unknown
  geo_long?: unknown
  url_resolved?: unknown
  lastcheckok?: unknown
}>

type NormalizedCandidate = RadioStation & Readonly<{ countryKey: string }>

export const RADIO_BROWSER_STATIONS_URL =
  'https://all.api.radio-browser.info/json/stations/search?hidebroken=true&is_https=true&has_geo_info=true&order=clickcount&reverse=true&limit=1500'

export const MAX_GLOBE_STATIONS = 240
export const MAX_COUNTRY_STATIONS = 300

export const RADIO_STATIONS: readonly RadioStation[] = Object.freeze([
  {
    id: 'radio-paradise',
    name: 'Radio Paradise',
    city: 'Paradise, California',
    country: 'USA',
    countryCode: 'US',
    latitude: 39.76,
    longitude: -121.62,
    streamUrl: 'https://stream.radioparadise.com/mp3-192',
  },
  {
    id: 'kexp',
    name: 'KEXP 90.3 FM',
    city: 'Seattle',
    country: 'USA',
    countryCode: 'US',
    latitude: 47.61,
    longitude: -122.33,
    streamUrl: 'https://kexp-mp3-128.streamguys1.com/kexp128.mp3',
  },
  {
    id: 'wfmu',
    name: 'WFMU Freeform',
    city: 'Jersey City',
    country: 'USA',
    countryCode: 'US',
    latitude: 40.72,
    longitude: -74.04,
    streamUrl: 'https://stream0.wfmu.org/freeform-128k',
  },
  {
    id: 'fip',
    name: 'FIP',
    city: 'Paris',
    country: 'France',
    countryCode: 'FR',
    latitude: 48.86,
    longitude: 2.35,
    streamUrl: 'https://icecast.radiofrance.fr/fip-midfi.mp3',
  },
  {
    id: 'nts',
    name: 'NTS Radio 1',
    city: 'London',
    country: 'UK',
    countryCode: 'GB',
    latitude: 51.51,
    longitude: -0.13,
    streamUrl: 'https://stream-relay-geo.ntslive.net/stream',
  },
  {
    id: 'groove-salad',
    name: 'SomaFM Groove Salad',
    city: 'San Francisco',
    country: 'USA',
    countryCode: 'US',
    latitude: 37.77,
    longitude: -122.42,
    streamUrl: 'https://ice2.somafm.com/groovesalad-128-mp3',
  },
])

function isCoordinate(value: unknown, minimum: number, maximum: number) {
  return typeof value === 'number' && value >= minimum && value <= maximum
}

function asText(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

export function normalizeRadioBrowserStations(
  records: readonly RadioBrowserStation[],
  limit = MAX_GLOBE_STATIONS,
): RadioStation[] {
  const valid = records.flatMap((record): NormalizedCandidate[] => {
    const id = asText(record.stationuuid)
    const name = asText(record.name)
    const country = asText(record.country)
    const countryCode = asText(record.countrycode).toUpperCase()
    const streamUrl = asText(record.url_resolved)
    if (
      !id ||
      !name ||
      !country ||
      !/^[A-Z]{2}$/.test(countryCode) ||
      record.lastcheckok !== 1 ||
      !streamUrl.startsWith('https://') ||
      !isCoordinate(record.geo_lat, -90, 90) ||
      !isCoordinate(record.geo_long, -180, 180)
    ) {
      return []
    }

    return [
      {
        id,
        name,
        city: asText(record.state) || country,
        country,
        countryCode,
        latitude: record.geo_lat as number,
        longitude: record.geo_long as number,
        streamUrl,
        countryKey: countryCode,
      },
    ]
  })

  const selected: NormalizedCandidate[] = []
  const deferred: NormalizedCandidate[] = []
  const countryKeys = new Set<string>()
  const stationIds = new Set<string>()

  for (const station of valid) {
    if (stationIds.has(station.id)) continue
    stationIds.add(station.id)
    if (!countryKeys.has(station.countryKey)) {
      countryKeys.add(station.countryKey)
      selected.push(station)
    } else {
      deferred.push(station)
    }
  }

  return [...selected, ...deferred]
    .slice(0, Math.max(0, limit))
    .map(
      ({
        id,
        name,
        city,
        country,
        countryCode,
        latitude,
        longitude,
        streamUrl,
      }) => ({
        id,
        name,
        city,
        country,
        countryCode,
        latitude,
        longitude,
        streamUrl,
      }),
    )
}

export async function loadWorldwideRadioStations(
  signal?: AbortSignal,
): Promise<RadioStation[]> {
  const response = await fetch(RADIO_BROWSER_STATIONS_URL, { signal })
  if (!response.ok) throw new Error(`Radio Browser returned ${response.status}`)
  const payload: unknown = await response.json()
  if (!Array.isArray(payload)) throw new Error('Invalid Radio Browser response')
  const stations = normalizeRadioBrowserStations(payload)
  if (stations.length === 0)
    throw new Error('Radio Browser returned no stations')
  return stations
}

export function getCountryRadioStationsUrl(countryCode: string) {
  const normalizedCode = countryCode.trim().toUpperCase()
  if (!/^[A-Z]{2}$/.test(normalizedCode)) {
    throw new Error('Country code must be an ISO 3166-1 alpha-2 code')
  }
  return `https://all.api.radio-browser.info/json/stations/bycountrycodeexact/${normalizedCode}?hidebroken=true&is_https=true&has_geo_info=true&order=clickcount&reverse=true&limit=${MAX_COUNTRY_STATIONS}`
}

export async function loadCountryRadioStations(
  countryCode: string,
  signal?: AbortSignal,
): Promise<RadioStation[]> {
  const response = await fetch(getCountryRadioStationsUrl(countryCode), {
    signal,
  })
  if (!response.ok) throw new Error(`Radio Browser returned ${response.status}`)
  const payload: unknown = await response.json()
  if (!Array.isArray(payload)) throw new Error('Invalid Radio Browser response')
  return normalizeRadioBrowserStations(payload, MAX_COUNTRY_STATIONS)
}
