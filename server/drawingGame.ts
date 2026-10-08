import { randomInt } from 'node:crypto'
import {
  DEFAULT_ROOM_SETTINGS,
  DRAWING_ROUND_MS,
  DRAWING_HELP_DELAY_MS,
  DRAWING_HELP_PENALTY_PERCENT,
  type RoomSettings,
} from './drawingSettings.ts'
import { getDrawingWords } from './drawingWords.ts'

export type Stroke = {
  color: string
  size: number
  points: [number, number][]
  gesture?: string
}
export type Fill = { kind: 'fill'; color: string; point: [number, number] }
export type BoardOperation = Stroke | Fill
export type Player = { id: string; name: string; score: number }
export type DrawingState = {
  players: Player[]
  host: string
  drawer: string
  phase: 'lobby' | 'choosing' | 'drawing' | 'reveal' | 'finished'
  word: string | null
  hint: string
  helpAvailableAt: number
  helpUsed: boolean
  round: number
  deadline: number
  target: number
  solved: string[]
  eligible: string[]
  winner: string
  winnerName: string
  language: 'en' | 'tr'
  choices: string[]
  finishReason: '' | 'target' | 'words'
  wordCount: number
  messages: { id: number; name: string; text: string; correct: boolean }[]
} & RoomSettings
export class DrawingGame {
  private state: DrawingState
  private word = ''
  private turns: string[] = []
  strokes: BoardOperation[] = []
  private fillCount = 0
  private pointCount = 0
  private preferred?: () => string
  private pool: string[]
  private used = new Set<string>()
  private messageId = 0
  private roundAwards = new Map<string, number>()
  constructor(
    language: 'en' | 'tr',
    target: number,
    choose?: () => string,
    settings: RoomSettings = DEFAULT_ROOM_SETTINGS,
  ) {
    this.preferred = choose
    this.pool = getDrawingWords(language, settings.category)
    this.state = {
      players: [],
      host: '',
      drawer: '',
      phase: 'lobby',
      word: null,
      hint: '',
      helpAvailableAt: 0,
      helpUsed: false,
      round: 0,
      deadline: 0,
      target,
      solved: [],
      eligible: [],
      winner: '',
      winnerName: '',
      language,
      messages: [],
      choices: [],
      finishReason: '',
      wordCount: this.pool.length,
      ...settings,
    }
  }
  join(id: string, name: string) {
    if (
      this.state.players.length >= this.state.maxPlayers ||
      this.state.players.some((p) => p.id === id)
    )
      return false
    this.state.players.push({ id, name, score: 0 })
    this.turns.push(id)
    this.state.host ||= id
    return true
  }
  leave(id: string, now: number) {
    this.state.players = this.state.players.filter((p) => p.id !== id)
    this.turns = this.turns.filter((p) => p !== id)
    this.state.eligible = this.state.eligible.filter((p) => p !== id)
    if (this.state.host === id)
      this.state.host = this.state.players[0]?.id ?? ''
    if (this.state.players.length < 2 && this.state.phase !== 'finished') {
      this.state.phase = 'lobby'
      this.state.solved = []
      this.state.eligible = []
      this.state.deadline = 0
      this.state.drawer = ''
      this.resetHelp()
      this.clearBoard()
    } else if (
      (this.state.phase === 'drawing' || this.state.phase === 'choosing') &&
      (this.state.drawer === id ||
        (this.state.phase === 'drawing' && this.allSolved()))
    )
      this.reveal(now)
  }
  start(id: string, now: number) {
    if (
      id !== this.state.host ||
      this.state.players.length < 2 ||
      !['lobby', 'finished'].includes(this.state.phase)
    )
      return false
    this.state.players.forEach((p) => (p.score = 0))
    this.state.round = 0
    this.state.winner = ''
    this.state.winnerName = ''
    this.state.messages = []
    this.messageId = 0
    this.used.clear()
    this.state.finishReason = ''
    this.turns = this.state.players.map((p) => p.id)
    this.next(now)
    return true
  }
  private next(now: number) {
    this.resetHelp()
    this.state.drawer = this.turns.shift()!
    this.turns.push(this.state.drawer)
    this.state.phase = 'choosing'
    this.state.round++
    this.state.deadline = now + 15000
    this.state.solved = []
    this.state.eligible = this.state.players
      .filter((p) => p.id !== this.state.drawer)
      .map((p) => p.id)
    this.word = ''
    this.state.hint = ''
    const available = this.pool.filter((word) => !this.used.has(word))
    this.state.choices = []
    if (available.length < 3) {
      this.state.phase = 'finished'
      this.state.finishReason = 'words'
      this.state.deadline = 0
      this.state.drawer = ''
      this.clearBoard()
      return
    }
    const preferred = this.preferred?.()
    if (preferred && available.includes(preferred)) {
      this.state.choices.push(preferred)
      available.splice(available.indexOf(preferred), 1)
    }
    while (this.state.choices.length < 3)
      this.state.choices.push(
        available.splice(randomInt(available.length), 1)[0],
      )
    this.clearBoard()
  }
  select(id: string, word: string, now: number) {
    if (
      this.state.phase !== 'choosing' ||
      id !== this.state.drawer ||
      now >= this.state.deadline ||
      !this.state.choices.includes(word)
    )
      return false
    this.beginDrawing(word, now)
    return true
  }
  private beginDrawing(word: string, now: number) {
    this.word = word
    this.used.add(word)
    this.state.choices = []
    this.state.phase = 'drawing'
    this.state.deadline = now + DRAWING_ROUND_MS
    this.state.helpAvailableAt = now + DRAWING_HELP_DELAY_MS
    this.state.hint = [...word].map((c) => (c === ' ' ? ' / ' : '_')).join(' ')
  }
  private resetHelp() {
    this.state.helpAvailableAt = 0
    this.state.helpUsed = false
    this.roundAwards.clear()
  }
  help(id: string, now: number) {
    if (
      this.state.phase !== 'drawing' ||
      id !== this.state.drawer ||
      now < this.state.helpAvailableAt ||
      now >= this.state.deadline ||
      this.state.helpUsed
    )
      return false
    const letters = [...this.word]
    const positions = letters.flatMap((letter, index) =>
      /\p{L}/u.test(letter) ? [index] : [],
    )
    if (!positions.length) return false
    const revealed = positions[randomInt(positions.length)]
    this.state.hint = letters
      .map((letter, index) =>
        letter === ' ' ? ' / ' : index === revealed ? letter : '_',
      )
      .join(' ')
    this.state.helpUsed = true
    for (const player of this.state.players) {
      const awarded = this.roundAwards.get(player.id) ?? 0
      player.score -= awarded - this.assistedPoints(awarded)
    }
    return true
  }
  private award(player: Player, points: number) {
    this.roundAwards.set(
      player.id,
      (this.roundAwards.get(player.id) ?? 0) + points,
    )
    player.score += this.state.helpUsed ? this.assistedPoints(points) : points
  }
  private assistedPoints(points: number) {
    return Math.floor((points * (100 - DRAWING_HELP_PENALTY_PERCENT)) / 100)
  }
  private allSolved() {
    return this.state.eligible.every((id) => this.state.solved.includes(id))
  }
  private reveal(now: number) {
    this.state.phase = 'reveal'
    this.state.deadline = now + 5000
  }
  tick(now: number) {
    if (!this.state.deadline || now < this.state.deadline) return false
    if (this.state.phase === 'choosing')
      this.beginDrawing(this.state.choices[0], now)
    else if (this.state.phase === 'drawing') this.reveal(now)
    else if (this.state.phase === 'reveal') this.next(now)
    else return false
    return true
  }
  guess(id: string, text: string, now: number) {
    this.tick(now)
    if (
      this.state.phase !== 'drawing' ||
      !this.state.eligible.includes(id) ||
      this.state.solved.includes(id)
    )
      return false
    const player = this.state.players.find((p) => p.id === id)!
    const normalized = (value: string, locale = this.state.language) =>
      value
        .normalize('NFKC')
        .trim()
        .replace(/\s+/g, ' ')
        .toLocaleLowerCase(locale)
    const correct =
      normalized(text) === normalized(this.word) ||
      normalized(text, 'en') === normalized(this.word, 'en')
    if (correct) {
      this.award(player, Math.max(20, 100 - this.state.solved.length * 20))
      this.state.solved.push(id)
      const drawer = this.state.players.find((p) => p.id === this.state.drawer)!
      this.award(drawer, 25)
      if (
        player.score >= this.state.target ||
        drawer.score >= this.state.target
      ) {
        this.state.winner =
          player.score >= this.state.target ? player.id : drawer.id
        this.state.winnerName =
          player.score >= this.state.target ? player.name : drawer.name
        this.state.phase = 'finished'
        this.state.finishReason = 'target'
        this.state.deadline = 0
      } else if (this.allSolved()) this.reveal(now)
    }
    this.state.messages.push({
      id: ++this.messageId,
      name: player.name,
      text: correct ? '' : text,
      correct,
    })
    this.state.messages = this.state.messages.slice(-40)
    return true
  }
  draw(id: string, input: unknown) {
    if (
      this.state.phase !== 'drawing' ||
      id !== this.state.drawer ||
      !input ||
      typeof input !== 'object'
    )
      return false
    const s = input as Stroke
    if (
      !/^#[a-fA-F0-9]{6}$/.test(s.color) ||
      (s.gesture !== undefined &&
        (typeof s.gesture !== 'string' ||
          !/^[a-z0-9-]{1,40}$/.test(s.gesture))) ||
      ![4, 8, 16, 24].includes(s.size) ||
      !Array.isArray(s.points) ||
      s.points.length < 1 ||
      s.points.length > 32 ||
      this.strokes.length >= 600 ||
      this.pointCount + s.points.length > 12000 ||
      !s.points.every(
        (p) =>
          Array.isArray(p) &&
          p.length === 2 &&
          p.every(
            (n) =>
              typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 1,
          ),
      )
    )
      return false
    this.strokes.push({
      color: s.color,
      size: s.size,
      points: s.points.map((p) => [p[0], p[1]]),
      ...(s.gesture === undefined ? {} : { gesture: s.gesture }),
    })
    this.pointCount += s.points.length
    return true
  }
  clear(id: string) {
    if (id !== this.state.drawer || this.state.phase !== 'drawing') return false
    this.clearBoard()
    return true
  }
  undo(id: string) {
    if (id !== this.state.drawer || this.state.phase !== 'drawing') return false
    const last = this.strokes.at(-1)
    if (!last) return false
    const gesture = 'kind' in last ? undefined : last.gesture
    do {
      const removed = this.strokes.pop()!
      if ('kind' in removed) {
        this.fillCount--
        this.pointCount--
      } else this.pointCount -= removed.points.length
      const previous = this.strokes.at(-1)
      if (
        !gesture ||
        !previous ||
        'kind' in previous ||
        previous.gesture !== gesture
      )
        break
    } while (this.strokes.length)
    return true
  }
  fill(id: string, input: unknown) {
    if (
      this.state.phase !== 'drawing' ||
      id !== this.state.drawer ||
      !input ||
      typeof input !== 'object' ||
      this.strokes.length >= 600 ||
      this.fillCount >= 32 ||
      this.pointCount >= 12000
    )
      return false
    const fill = input as Fill
    if (
      typeof fill.color !== 'string' ||
      !/^#[a-fA-F0-9]{6}$/.test(fill.color) ||
      !Array.isArray(fill.point) ||
      fill.point.length !== 2 ||
      !fill.point.every(
        (n) => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 1,
      )
    )
      return false
    this.strokes.push({
      kind: 'fill',
      color: fill.color,
      point: [fill.point[0], fill.point[1]],
    })
    this.fillCount++
    this.pointCount++
    return true
  }
  private clearBoard() {
    this.strokes = []
    this.fillCount = 0
    this.pointCount = 0
  }
  view(id: string): DrawingState {
    return structuredClone({
      ...this.state,
      choices:
        this.state.phase === 'choosing' && id === this.state.drawer
          ? this.state.choices
          : [],
      word:
        this.state.phase === 'lobby' || this.state.phase === 'choosing'
          ? null
          : id === this.state.drawer || this.state.phase !== 'drawing'
            ? this.word
            : null,
    })
  }
}
