// Public labels only. Secret word banks live in drawingWords.ts on the server.
export const DRAWING_ROUND_MS = 80000
export const DRAWING_HELP_DELAY_MS = 20000
export const DRAWING_HELP_PENALTY_PERCENT = 20
export const DRAWING_CATEGORIES = [
  { id: 'general', en: 'General', tr: 'Genel', symbol: '✦' },
  { id: 'animals', en: 'Animals', tr: 'Hayvanlar', symbol: '🐾' },
  { id: 'flags', en: 'Flags', tr: 'Bayraklar', symbol: '⚑' },
  { id: 'foods', en: 'Foods', tr: 'Yiyecekler', symbol: '🍉' },
  { id: 'jobs', en: 'Jobs', tr: 'Meslekler', symbol: '⚒' },
  { id: 'logos', en: 'Logos', tr: 'Logolar', symbol: '◈' },
  { id: 'heroes', en: 'Marvel / DC', tr: 'Marvel / DC', symbol: '⚡' },
  { id: 'objects', en: 'Objects', tr: 'Nesneler', symbol: '✎' },
  { id: 'pokemon', en: 'Pokémon', tr: 'Pokémon', symbol: '◉' },
  { id: 'actions', en: 'Actions', tr: 'Eylemler', symbol: '➜' },
] as const
export type DrawingCategory = (typeof DRAWING_CATEGORIES)[number]['id']
export type RoomSettings = {
  maxPlayers: number
  visibility: 'private' | 'public'
  category: DrawingCategory
}
export const DEFAULT_ROOM_SETTINGS: RoomSettings = {
  maxPlayers: 8,
  visibility: 'private',
  category: 'general',
}
export function isCategory(value: unknown): value is DrawingCategory {
  return DRAWING_CATEGORIES.some((category) => category.id === value)
}
export function isDrawingRoomId(value: unknown): value is string {
  return (
    typeof value === 'string' && /^(?:[a-z0-9]{6}|[a-f0-9]{32})$/.test(value)
  )
}
export type PublicDrawingRoom = {
  room: string
  host: string
  players: number
  maxPlayers: number
  target: number
  language: 'en' | 'tr'
  category: DrawingCategory
  playing: boolean
}
