import { describe, expect, it } from 'vitest'

import {
  RADIO_STATIONS,
  getCountryRadioStationsUrl,
  normalizeRadioBrowserStations,
} from './radioStations'

describe('world radio station catalogue', () => {
  it('provides geographically useful, secure, uniquely identified stations', () => {
    expect(RADIO_STATIONS.length).toBeGreaterThanOrEqual(6)
    expect(new Set(RADIO_STATIONS.map((station) => station.id)).size).toBe(
      RADIO_STATIONS.length,
    )

    for (const station of RADIO_STATIONS) {
      expect(station.latitude).toBeGreaterThanOrEqual(-90)
      expect(station.latitude).toBeLessThanOrEqual(90)
      expect(station.longitude).toBeGreaterThanOrEqual(-180)
      expect(station.longitude).toBeLessThanOrEqual(180)
      expect(station.streamUrl).toMatch(/^https:\/\//)
      expect(station.countryCode).toMatch(/^[A-Z]{2}$/)
    }
  })

  it('normalizes healthy HTTPS stations and spreads initial markers across countries', () => {
    const records = [
      browserStation({ stationuuid: 'us-1', countrycode: 'US', geo_lat: 40 }),
      browserStation({ stationuuid: 'us-2', countrycode: 'US', geo_lat: 41 }),
      browserStation({ stationuuid: 'jp-1', countrycode: 'JP', geo_lat: 35 }),
      browserStation({ stationuuid: 'br-1', countrycode: 'BR', geo_lat: -23 }),
    ]

    const stations = normalizeRadioBrowserStations(records, 3)

    expect(stations.map((station) => station.id)).toEqual([
      'us-1',
      'jp-1',
      'br-1',
    ])
    expect(stations.map((station) => station.countryCode)).toEqual([
      'US',
      'JP',
      'BR',
    ])
  })

  it('rejects broken, insecure, or geographically invalid directory records', () => {
    const stations = normalizeRadioBrowserStations([
      browserStation({ stationuuid: 'valid' }),
      browserStation({ stationuuid: 'broken', lastcheckok: 0 }),
      browserStation({
        stationuuid: 'http',
        url_resolved: 'http://radio.test',
      }),
      browserStation({ stationuuid: 'missing-location', geo_lat: null }),
      browserStation({ stationuuid: 'bad-location', geo_long: 240 }),
    ])

    expect(stations.map((station) => station.id)).toEqual(['valid'])
  })

  it('builds a bounded exact-country directory request', () => {
    expect(getCountryRadioStationsUrl('tr')).toContain(
      '/json/stations/bycountrycodeexact/TR?',
    )
    expect(getCountryRadioStationsUrl('tr')).toContain('limit=100')
    expect(() => getCountryRadioStationsUrl('../TR')).toThrow()
  })
})

function browserStation(overrides: Record<string, unknown> = {}) {
  return {
    stationuuid: 'station-id',
    name: 'World FM',
    state: 'Capital',
    country: 'Exampleland',
    countrycode: 'EX',
    geo_lat: 10,
    geo_long: 20,
    url_resolved: 'https://radio.test/live.mp3',
    lastcheckok: 1,
    ...overrides,
  }
}
