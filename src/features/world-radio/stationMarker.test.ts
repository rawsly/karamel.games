import { describe, expect, it } from 'vitest'
import { getStationMarkerKind } from './stationMarker'

describe('station pin visibility at different zoom levels', () => {
  it('keeps ordinary stations compact at the overview distance', () => {
    expect(getStationMarkerKind(false, 6.5)).toBe('dot')
    expect(getStationMarkerKind(false, 4.5)).toBe('dot')
    expect(getStationMarkerKind(false, 3.8)).toBe('dot')
  })
  it('reveals the vector cats at close zoom', () => {
    expect(getStationMarkerKind(false, 3.7)).toBe('cat')
    expect(getStationMarkerKind(false, 3)).toBe('cat')
  })
  it('keeps the selected cat recognizable at every zoom level', () => {
    expect(getStationMarkerKind(true, 6.5)).toBe('selected-cat')
    expect(getStationMarkerKind(true, 4.5)).toBe('selected-cat')
    expect(getStationMarkerKind(true, 3)).toBe('selected-cat')
  })
})
