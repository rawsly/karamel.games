import { describe, expect, it } from 'vitest'

import { RADIO_STATIONS } from './radioStations'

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
    }
  })
})
