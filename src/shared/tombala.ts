import type { VoiceActivity } from './tombalaVoice.ts'
export const TICKET_COST = [0, 10, 25, 40] as const
export const ROUNDS = 10
export function reserve(round: number) {
  return (ROUNDS - round) * TICKET_COST[1]
}
export const TABLE_LIMIT = 8
export const MARK_WINDOW = 3
export const MIX_MS = 1200
export type TicketShop = {
  limit: number
  selected: string[]
  options: { id: string; slot: number; numbers: number[][] | null }[]
}
export type WatchedTicket = {
  numbers: number[][]
  slot: number
  marks: number[]
  missed: boolean
}
export const DRAW_SECONDS = Array.from({ length: 59 }, (_, i) => i + 2)
export function validDrawSeconds(n: unknown): n is number {
  return typeof n === 'number' && DRAW_SECONDS.includes(n)
}
export type RoomRules = {
  autoDraw: boolean
  drawSeconds: number
  rotate: boolean
  autoPick: boolean
  autoMark: boolean
}
export function roomRules(value: unknown = {}): RoomRules {
  const rules =
    value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
  return {
    autoDraw: rules.autoDraw === true,
    drawSeconds: validDrawSeconds(rules.drawSeconds) ? rules.drawSeconds : 5,
    rotate: rules.rotate === true,
    autoPick: rules.autoPick === true,
    autoMark: rules.autoMark === true,
  }
}
export type ChatMessage = {
  type: 'chat'
  name: string
  text: string
  id: string
}
export const CHAT_LIMIT = 240
export type TableState = {
  rules: RoomRules
  paused: boolean
  caller: string
  shop: TicketShop | null
  phase: 'lobby' | 'shop' | 'mixing' | 'draw' | 'result' | 'finished'
  round: number
  players: {
    id: string
    bot: boolean
    voice: VoiceActivity
    name: string
    balance: number
    count: number
    tickets: WatchedTicket[]
  }[]
  called: number[]
  cards: number[][][]
  cardSlots: number[]
  lines: number
  left: number
  marks: number[][]
  missed: boolean[]
  calledAt: number
  closing: boolean
  pot: number
  winners: string[]
  champions: string[]
  deadline: number
}
export type TableMessage = {
  type: 'state'
  room: string
  you: string
  state: TableState
  now: number
}

export const REACTIONS = ['👏', '🎉', '❤️', '😂', '😮', '🍀']
export const REACTION_DELAY = 5000
export type Reaction = {
  type: 'reaction'
  from: string
  to: string
  emoji: string
}
