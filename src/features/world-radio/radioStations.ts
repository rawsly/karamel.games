export type RadioStation = Readonly<{
  id: string
  name: string
  city: string
  country: string
  latitude: number
  longitude: number
  streamUrl: string
}>

export const RADIO_STATIONS: readonly RadioStation[] = Object.freeze([
  {
    id: 'radio-paradise',
    name: 'Radio Paradise',
    city: 'Paradise, California',
    country: 'USA',
    latitude: 39.76,
    longitude: -121.62,
    streamUrl: 'https://stream.radioparadise.com/mp3-192',
  },
  {
    id: 'kexp',
    name: 'KEXP 90.3 FM',
    city: 'Seattle',
    country: 'USA',
    latitude: 47.61,
    longitude: -122.33,
    streamUrl: 'https://kexp-mp3-128.streamguys1.com/kexp128.mp3',
  },
  {
    id: 'wfmu',
    name: 'WFMU Freeform',
    city: 'Jersey City',
    country: 'USA',
    latitude: 40.72,
    longitude: -74.04,
    streamUrl: 'https://stream0.wfmu.org/freeform-128k',
  },
  {
    id: 'fip',
    name: 'FIP',
    city: 'Paris',
    country: 'France',
    latitude: 48.86,
    longitude: 2.35,
    streamUrl: 'https://icecast.radiofrance.fr/fip-midfi.mp3',
  },
  {
    id: 'nts',
    name: 'NTS Radio 1',
    city: 'London',
    country: 'UK',
    latitude: 51.51,
    longitude: -0.13,
    streamUrl: 'https://stream-relay-geo.ntslive.net/stream',
  },
  {
    id: 'groove-salad',
    name: 'SomaFM Groove Salad',
    city: 'San Francisco',
    country: 'USA',
    latitude: 37.77,
    longitude: -122.42,
    streamUrl: 'https://ice2.somafm.com/groovesalad-128-mp3',
  },
])
