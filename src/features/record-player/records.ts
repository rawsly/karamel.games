import curatedTracks from './curated-records.json' with { type: 'json' }

export type RecordTrack = Readonly<{
  id: string
  title: string
  artist: string
  composer: string
  year: string
  genre: string
  color: string
  src: string
  source: string
  license: string
  licenseUrl: string
  local?: boolean
}>

export const RECORDS: readonly RecordTrack[] = [
  {
    id: 'the-entertainer',
    title: 'The Entertainer',
    artist: 'IE',
    composer: 'Scott Joplin',
    year: '1902',
    genre: 'Ragtime',
    color: '#efb36d',
    src: '/audio/records/the-entertainer.ogg',
    source:
      'https://commons.wikimedia.org/wiki/File:The_Entertainer_-_Scott_Joplin.ogg',
    license: 'Public domain',
    licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
  },
  {
    id: 'maple-leaf-rag',
    title: 'Maple Leaf Rag',
    artist: 'William J. Leslie',
    composer: 'Scott Joplin',
    year: '1899',
    genre: 'Ragtime',
    color: '#9db9a5',
    src: '/audio/records/maple-leaf-rag.ogg',
    source: 'https://commons.wikimedia.org/wiki/File:Maple_Leaf_RagQ.ogg',
    license: 'CC BY-SA 2.5',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.5/',
  },
  {
    id: 'acid-jazz',
    title: 'AcidJazz',
    artist: 'Kevin MacLeod',
    composer: 'Kevin MacLeod',
    year: '2011',
    genre: 'Jazz / Funk',
    color: '#c2a8d2',
    src: '/audio/records/acid-jazz.ogg',
    source:
      'https://commons.wikimedia.org/wiki/File:Kevin_MacLeod_-_AcidJazz.ogg',
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
  },
  {
    id: 'i-knew-a-guy',
    title: 'I Knew a Guy',
    artist: 'Kevin MacLeod',
    composer: 'Kevin MacLeod',
    year: '2011',
    genre: 'Jazz',
    color: '#df8e79',
    src: '/audio/records/i-knew-a-guy.ogg',
    source:
      'https://commons.wikimedia.org/wiki/File:Kevin_MacLeod_-_I_Knew_a_Guy.ogg',
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
  },
  ...curatedTracks,
]

export function matchesRecord(record: RecordTrack, query: string) {
  return `${record.title} ${record.artist} ${record.composer} ${record.genre}`
    .toLocaleLowerCase()
    .includes(query.trim().toLocaleLowerCase())
}
