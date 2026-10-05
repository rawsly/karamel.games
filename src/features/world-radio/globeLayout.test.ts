import { describe, expect, it } from 'vitest'
import * as layout from './globeLayout'
import { RADIO_STATIONS } from './radioStations'

describe('globe geography and pin layout', () => {
  it('unwraps dateline-crossing rings into short segments', () => {
    expect(
      layout.unwrapTextureRing(
        [
          [179, 10],
          [-179, 10],
          [-179, 0],
          [179, 10],
        ],
        360,
        180,
      ),
    ).toEqual([
      [359, 80],
      [361, 80],
      [361, 90],
      [359, 80],
    ])
  })

  it('keeps Greenwich on the center of the atlas texture', () => {
    expect(
      layout.unwrapTextureRing(
        [
          [0, 0],
          [90, 45],
        ],
        360,
        180,
      ),
    ).toEqual([
      [180, 90],
      [270, 45],
    ])
  })

  it('hides pins beyond the horizon including the far side', () => {
    expect(
      layout.isPointFacingCamera(
        { x: 0, y: 0, z: 1.54 },
        { x: 0, y: 0, z: 4.5 },
      ),
    ).toBe(true)
    expect(
      layout.isPointFacingCamera(
        { x: 0, y: 0, z: -1.54 },
        { x: 0, y: 0, z: 4.5 },
      ),
    ).toBe(false)
    expect(
      layout.isPointFacingCamera(
        { x: 1.54, y: 0, z: 0 },
        { x: 0, y: 0, z: 4.5 },
      ),
    ).toBe(false)
  })

  it('groups nearby stations while keeping countries separate', () => {
    const stations = [
      {
        ...RADIO_STATIONS[0],
        id: 'a',
        latitude: 39.93,
        longitude: 32.86,
        countryCode: 'TR',
      },
      {
        ...RADIO_STATIONS[0],
        id: 'b',
        latitude: 39.94,
        longitude: 32.87,
        countryCode: 'TR',
      },
      {
        ...RADIO_STATIONS[0],
        id: 'c',
        latitude: 39.93,
        longitude: 32.86,
        countryCode: 'GB',
      },
    ]
    expect(
      layout
        .groupStationPins(stations)
        .map((group) => group.stations.map((station) => station.id)),
    ).toEqual([['a', 'b'], ['c']])
  })

  it('reserves render budget for the selected country and selected station', () => {
    const stations = Array.from({ length: 250 }, (_, i) => ({
      ...RADIO_STATIONS[0],
      id: `global-${i}`,
    }))
    const selected = { ...RADIO_STATIONS[1], id: 'selected' }
    const visible = layout.selectGlobeStations(stations, [selected], 'selected')
    expect(visible.length).toBeLessThanOrEqual(240)
    expect(visible[0].id).toBe('selected')
  })

  it('keeps selected labels first and suppresses overlapping ordinary labels', () => {
    expect(
      layout
        .placeGlobeLabels([
          { id: 'normal', x: 100, y: 100, width: 90, selected: false },
          { id: 'selected', x: 102, y: 100, width: 90, selected: true },
          { id: 'distant', x: 250, y: 100, width: 90, selected: false },
        ])
        .map((label) => label.id),
    ).toEqual(['selected', 'distant'])
  })

  it('localizes country names instead of treating directory regions as cities', () => {
    expect(layout.getCountryName('TR', 'en')).toBe('Türkiye')
    expect(layout.getCountryName('DE', 'tr')).toBe('Almanya')
  })
})
