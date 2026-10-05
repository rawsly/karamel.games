import { randomInt } from 'node:crypto'

export type Stroke = { color: string; size: number; points: [number, number][] }
export type Player = { id: string; name: string; score: number }
export type DrawingState = {
  players: Player[]
  host: string
  drawer: string
  phase: 'lobby' | 'drawing' | 'reveal' | 'finished'
  word: string | null
  hint: string
  round: number
  deadline: number
  target: number
  solved: string[]
  eligible: string[]
  winner: string
  winnerName: string
  language: 'en' | 'tr'
  messages: { name: string; text: string; correct: boolean }[]
}
const words = {
  en: [
    'cat',
    'kitten',
    'yarn',
    'fish',
    'milk',
    'sofa',
    'mouse',
    'whiskers',
    'paw',
    'basket',
    'tiger',
    'lion',
    'pizza',
    'bicycle',
    'umbrella',
    'rainbow',
    'rocket',
    'snowman',
    'guitar',
    'castle',
    'sunflower',
    'penguin',
    'teapot',
    'octopus',
    'butterfly',
    'watermelon',
    'cactus',
    'airplane',
    'turtle',
    'sailboat',
  ],
  tr: [
    'kedi',
    'yavru kedi',
    'yumak',
    'balık',
    'süt',
    'koltuk',
    'fare',
    'bıyık',
    'pati',
    'sepet',
    'kaplan',
    'aslan',
    'pizza',
    'bisiklet',
    'şemsiye',
    'gökkuşağı',
    'roket',
    'kardan adam',
    'gitar',
    'kale',
    'ayçiçeği',
    'penguen',
    'çaydanlık',
    'ahtapot',
    'kelebek',
    'karpuz',
    'kaktüs',
    'uçak',
    'kaplumbağa',
    'yelkenli',
  ],
}
export class DrawingGame {
  private state: DrawingState
  private word = ''
  private turns: string[] = []
  strokes: Stroke[] = []
  private pointCount = 0
  private choose: () => string
  constructor(language: 'en' | 'tr', target: number, choose?: () => string) {
    this.choose =
      choose ?? (() => words[language][randomInt(words[language].length)])
    this.state = {
      players: [],
      host: '',
      drawer: '',
      phase: 'lobby',
      word: null,
      hint: '',
      round: 0,
      deadline: 0,
      target,
      solved: [],
      eligible: [],
      winner: '',
      winnerName: '',
      language,
      messages: [],
    }
  }
  join(id: string, name: string) {
    if (
      this.state.players.length >= 8 ||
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
      this.clearBoard()
    } else if (
      this.state.phase === 'drawing' &&
      (this.state.drawer === id || this.allSolved())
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
    this.turns = this.state.players.map((p) => p.id)
    this.next(now)
    return true
  }
  private next(now: number) {
    this.state.drawer = this.turns.shift()!
    this.turns.push(this.state.drawer)
    this.state.phase = 'drawing'
    this.state.round++
    this.state.deadline = now + 80000
    this.state.solved = []
    this.state.eligible = this.state.players
      .filter((p) => p.id !== this.state.drawer)
      .map((p) => p.id)
    const previous = this.word
    this.word = this.choose()
    // Avoid consecutive repeats without making a custom test chooser loop forever.
    for (let i = 0; i < 4 && this.word === previous; i++)
      this.word = this.choose()
    this.state.hint = [...this.word]
      .map((c) => (c === ' ' ? ' / ' : '_'))
      .join(' ')
    this.clearBoard()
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
    if (this.state.phase === 'drawing') this.reveal(now)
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
    const normalized = (value: string) =>
      value
        .normalize('NFKC')
        .trim()
        .replace(/\s+/g, ' ')
        .toLocaleLowerCase(this.state.language)
    const correct = normalized(text) === normalized(this.word)
    if (correct) {
      player.score += Math.max(20, 100 - this.state.solved.length * 20)
      this.state.solved.push(id)
      const drawer = this.state.players.find((p) => p.id === this.state.drawer)!
      drawer.score += 25
      if (
        player.score >= this.state.target ||
        drawer.score >= this.state.target
      ) {
        this.state.winner =
          player.score >= this.state.target ? player.id : drawer.id
        this.state.winnerName =
          player.score >= this.state.target ? player.name : drawer.name
        this.state.phase = 'finished'
        this.state.deadline = 0
      } else if (this.allSolved()) this.reveal(now)
    }
    this.state.messages.push({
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
    })
    this.pointCount += s.points.length
    return true
  }
  clear(id: string) {
    if (id !== this.state.drawer || this.state.phase !== 'drawing') return false
    this.clearBoard()
    return true
  }
  private clearBoard() {
    this.strokes = []
    this.pointCount = 0
  }
  view(id: string): DrawingState {
    return structuredClone({
      ...this.state,
      word:
        this.state.phase === 'lobby'
          ? null
          : id === this.state.drawer || this.state.phase !== 'drawing'
            ? this.word
            : null,
    })
  }
}
