export type HangmanLanguage = 'en' | 'tr'
export function hangmanAlphabet(language: HangmanLanguage): string[] {
  return [
    ...(language === 'tr'
      ? 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'
      : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'),
  ]
}
export function normalizeHangmanWord(value: string, language: HangmanLanguage) {
  return value.trim().normalize('NFC').toLocaleUpperCase(language)
}
export function isHangmanRoom(value: unknown): value is string {
  return typeof value === 'string' && /^[a-z0-9]{8}$/.test(value)
}
export type HangmanOffer = {
  word: string
  category: string
  perLetter: number
  points: number
}
export const HANGMAN_MAX_PLAYERS = 8
export const HANGMAN_WRONG_LETTER = 10
export const HANGMAN_MAX_MISTAKES = 6
export const HANGMAN_ROTATIONS = 3
export const HANGMAN_CHOOSE_MS = 30000
export const HANGMAN_TURN_MS = 20000
export const HANGMAN_ROUND_MS = 180000
export const HANGMAN_REVEAL_MS = 8000
export const HANGMAN_STARTING_POINTS = 100
export type HangmanPlayer = {
  id: string
  name: string
  points: number
  found: number
  attempted: boolean
  chosen: number
}
export type HangmanResult = {
  word: string
  reason: 'solved' | 'mistakes' | 'time'
  missing: number
  awards: { id: string; positions: number; points: number }[]
}
export type HangmanMessage = { id: number; player: string; text: string }
export type HangmanState = {
  language: HangmanLanguage
  phase: 'lobby' | 'choosing' | 'guessing' | 'reveal' | 'finished'
  host: string
  players: HangmanPlayer[]
  startingPoints: number
  chooser: string
  active: string
  round: number
  number: number
  totalRounds: number
  turn: number
  deadline: number
  turnDeadline: number
  choices: HangmanOffer[]
  secret: string | null
  revealed: (string | null)[]
  letters: string[]
  mistakes: number
  offer: Omit<HangmanOffer, 'word'> | null
  result: HangmanResult | null
  winners: string[]
  messages: HangmanMessage[]
  cancelled: boolean
}
export type HangmanAction = { round: number; turn: number } & (
  | { type: 'select'; index: number }
  | { type: 'letter'; letter: string }
  | { type: 'word'; text: string }
  | { type: 'next' }
)
export type HangmanFrame =
  | {
      type: 'state'
      room: string
      you: string
      state: HangmanState
      now: number
    }
  | {
      type: 'error'
      code:
        | 'missing'
        | 'full'
        | 'playing'
        | 'invalid'
        | 'action'
        | 'slow'
        | 'unavailable'
    }
export function validHangmanText(text: string, maximum: number) {
  return (
    text.trim().length > 0 &&
    [...text.trim()].length <= maximum &&
    !/[\p{Cc}\p{Cf}]/u.test(text)
  )
}
