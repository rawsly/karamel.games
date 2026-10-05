import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  RADIO_STATIONS,
  getCountryRadioStationsUrl,
  normalizeRadioBrowserStations,
  loadWorldwideRadioStations,
  loadCountryRadioStations,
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
    expect(getCountryRadioStationsUrl('tr')).toContain('limit=300')
    expect(() => getCountryRadioStationsUrl('../TR')).toThrow()
  })
})

describe('directory resilience', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('recovers from an unavailable primary directory using an official mirror', async () => {
    vi.stubGlobal('fetch', (url: string) => {
      if (url.startsWith('https://all.'))
        return Promise.reject(new TypeError('offline'))
      if (url.startsWith('https://de1.api.radio-browser.info/'))
        return Promise.resolve(new Response(JSON.stringify([browserStation()])))
      throw new Error('Unexpected directory host')
    })
    await expect(loadWorldwideRadioStations()).resolves.toMatchObject([
      { id: 'station-id' },
    ])
  })

  it('does not let malformed individual records discard a usable catalog', () => {
    const stations = normalizeRadioBrowserStations([
      null,
      42,
      browserStation(),
    ] as never)
    expect(stations.map((station) => station.id)).toEqual(['station-id'])
  })

  it('rejects malformed HTTPS URLs and URLs with credentials', () => {
    expect(
      normalizeRadioBrowserStations([
        browserStation({ url_resolved: 'https://' }),
        browserStation({
          url_resolved: 'https://name:password@radio.test/live',
        }),
      ]),
    ).toEqual([])
  })

  it('records directory states as regions rather than inventing a city', () => {
    expect(
      normalizeRadioBrowserStations([
        browserStation({ state: 'Central region' }),
      ])[0],
    ).toMatchObject({ city: '', region: 'Central region' })
  })

  it('times out stalled directory requests instead of waiting forever', async () => {
    vi.useFakeTimers()
    vi.stubGlobal(
      'fetch',
      (_url: string, options: RequestInit) =>
        new Promise((_resolve, reject) => {
          options.signal?.addEventListener(
            'abort',
            () => reject(new Error('aborted')),
            { once: true },
          )
        }),
    )
    let failure: unknown
    const pending = loadWorldwideRadioStations().catch((error: unknown) => {
      failure = error
    })
    await vi.advanceTimersByTimeAsync(12_001)
    expect(failure).toBeInstanceOf(Error)
    expect((failure as Error).message).toMatch(/timed out/i)
    await pending
  })

  it('preserves HLS metadata so unsupported streams can be explained', () => {
    expect(
      normalizeRadioBrowserStations([
        browserStation({ hls: 1, codec: 'AAC' }),
      ])[0],
    ).toMatchObject({ hls: true, codec: 'AAC' })
  })

  it('never includes another country in an exact-country result', async () => {
    vi.stubGlobal('fetch', () =>
      Promise.resolve(
        new Response(
          JSON.stringify([
            browserStation({ countrycode: 'TR' }),
            browserStation({ stationuuid: 'wrong', countrycode: 'GB' }),
          ]),
        ),
      ),
    )
    await expect(loadCountryRadioStations('tr')).resolves.toMatchObject([
      { countryCode: 'TR' },
    ])
    expect((await loadCountryRadioStations('TR')).length).toBe(1)
  })

  it('stops recovery when the caller cancels', async () => {
    const controller = new AbortController()
    vi.stubGlobal('fetch', () => {
      controller.abort()
      return Promise.reject(new DOMException('aborted', 'AbortError'))
    })
    await expect(
      loadWorldwideRadioStations(controller.signal),
    ).rejects.toMatchObject({ name: 'AbortError' })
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
