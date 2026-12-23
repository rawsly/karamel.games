export type Rules = {
  mode: 'classic' | 'friends'
  turn: 'traditional' | 'round' | 'timed'
  history: boolean
  seconds: 30 | 60
  pack: 'winter' | 'animals' | 'objects' | 'mixed'
}
export const defaults: Rules = {
  mode: 'classic',
  turn: 'traditional',
  history: true,
  seconds: 60,
  pack: 'mixed',
}
export type Card = { en: string; tr: string }
export type Prompt = { text: string; guess: boolean; id: string }
export type Result = Prompt & { answer: 'yes' | 'no' | 'unsure' }
export type WhoState = Rules & {
  phase: 'lobby' | 'writing' | 'playing' | 'finished'
  players: {
    id: string
    name: string
    card: Card | null
    ready: boolean
    solved: boolean
    turns: number
  }[]
  active: string
  deadline: number
  seq: number
  pending: Prompt | null
  voted: boolean
  log: Result[]
  last: Result | null
}
