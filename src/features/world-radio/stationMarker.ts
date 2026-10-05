export type StationMarkerKind = 'dot' | 'cat' | 'selected-cat'

export function getStationMarkerKind(
  selected: boolean,
  cameraDistance: number,
): StationMarkerKind {
  if (selected) return 'selected-cat'
  return cameraDistance < 3.8 ? 'cat' : 'dot'
}
