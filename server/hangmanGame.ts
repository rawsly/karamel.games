import {
  HANGMAN_MAX_PLAYERS,
  HANGMAN_WRONG_LETTER,
  HANGMAN_MAX_MISTAKES,
  HANGMAN_ROTATIONS,
  HANGMAN_CHOOSE_MS,
  HANGMAN_TURN_MS,
  HANGMAN_ROUND_MS,
  HANGMAN_REVEAL_MS,
  hangmanAlphabet,
  HANGMAN_STARTING_POINTS,
  normalizeHangmanWord,
  validHangmanText,
  type HangmanAction,
  type HangmanLanguage,
  type HangmanOffer,
  type HangmanState,
} from '../src/shared/hangman.ts'
import { hangmanOffers } from './hangmanWords.ts'
export class HangmanGame {
  private state: HangmanState
  private secret: HangmanOffer | null = null
  private offers: HangmanOffer[] = []
  private owners: (string | null)[] = []
  private roster: string[] = []
  private used: string[] = []
  private roundRevision = 0
  private messageId = 0
  private offerWords: (
    language: HangmanLanguage,
    used: readonly string[],
  ) => HangmanOffer[]
  constructor(language: HangmanLanguage, offerWords = hangmanOffers) {
    this.offerWords = offerWords
    this.state = {
      language,
      phase: 'lobby',
      host: '',
      players: [],
      startingPoints: 100,
      chooser: '',
      active: '',
      round: 0,
      number: 0,
      totalRounds: 0,
      turn: 0,
      deadline: 0,
      turnDeadline: 0,
      choices: [],
      secret: null,
      revealed: [],
      letters: [],
      mistakes: 0,
      offer: null,
      result: null,
      winners: [],
      messages: [],
      cancelled: false,
    }
  }
  join(id: string, name: string) {
    if (
      !['lobby', 'finished'].includes(this.state.phase) ||
      this.state.players.length >= HANGMAN_MAX_PLAYERS ||
      this.state.players.some((p) => p.id === id) ||
      !validHangmanText(name, 20)
    )
      return false
    if (!this.state.host) this.state.host = id
    this.state.players.push({
      id,
      name: name.trim(),
      points: HANGMAN_STARTING_POINTS,
      found: 0,
      attempted: false,
      chosen: 0,
    })
    this.state.startingPoints = HANGMAN_STARTING_POINTS
    if (this.state.phase === 'lobby')
      this.state.players.forEach((p) => (p.points = this.state.startingPoints))
    return true
  }
  leave(id: string) {
    if (!this.state.players.some((p) => p.id === id)) return
    this.state.players = this.state.players.filter((p) => p.id !== id)
    if (this.state.host === id)
      this.state.host = this.state.players[0]?.id ?? ''
    if (!['lobby', 'finished'].includes(this.state.phase)) {
      // A changed roster cannot produce a fair winner. Restart with the remaining lobby.
      this.state.phase = 'lobby'
      this.state.cancelled = true
      this.state.winners = []
      this.state.chooser = ''
      this.state.active = ''
      this.state.deadline = 0
      this.state.turnDeadline = 0
      this.secret = null
      this.offers = []
      this.owners = []
      this.state.revealed = []
      this.state.letters = []
      this.state.offer = null
      this.state.result = null
      this.state.mistakes = 0
      this.state.startingPoints = HANGMAN_STARTING_POINTS
      this.state.players.forEach((p) => {
        p.points = this.state.startingPoints
        p.found = 0
        p.attempted = false
        p.chosen = 0
      })
    } else if (this.state.phase === 'lobby') {
      this.state.startingPoints = HANGMAN_STARTING_POINTS
      this.state.players.forEach((p) => (p.points = this.state.startingPoints))
    }
  }
  start(id: string, now: number) {
    if (
      id !== this.state.host ||
      this.state.players.length < 2 ||
      !['lobby', 'finished'].includes(this.state.phase)
    )
      return false
    this.roster = this.state.players.map((p) => p.id)
    this.used = []
    this.state.startingPoints = HANGMAN_STARTING_POINTS
    this.state.players.forEach((p) => {
      p.points = this.state.startingPoints
      p.chosen = 0
    })
    this.state.winners = []
    this.state.cancelled = false
    this.state.totalRounds = this.roster.length * HANGMAN_ROTATIONS
    this.state.number = 0
    this.next(now)
    return true
  }
  private next(now: number) {
    if (this.state.number >= this.state.totalRounds) {
      this.state.phase = 'finished'
      this.state.active = ''
      this.state.deadline = 0
      this.state.turnDeadline = 0
      const highest = Math.max(...this.state.players.map((p) => p.points))
      this.state.winners = this.state.players
        .filter((p) => p.points === highest)
        .map((p) => p.id)
      return
    }
    this.state.chooser = this.roster[this.state.number % this.roster.length]
    this.state.number++
    this.state.round = ++this.roundRevision
    this.state.turn = 0
    this.state.phase = 'choosing'
    this.state.active = ''
    this.state.deadline = now + HANGMAN_CHOOSE_MS
    this.state.turnDeadline = 0
    this.offers = this.offerWords(this.state.language, this.used).map((o) => ({
      ...o,
    }))
    this.secret = null
    this.owners = []
    this.state.revealed = []
    this.state.letters = []
    this.state.mistakes = 0
    this.state.offer = null
    this.state.result = null
    this.state.players.forEach((p) => {
      p.found = 0
      p.attempted = false
    })
  }
  private choose(index: number, now: number) {
    this.secret = this.offers[index]
    this.used.push(this.secret.word)
    this.offers = []
    this.state.players.find((p) => p.id === this.state.chooser)!.chosen++
    this.owners = Array.from(this.secret.word, () => null)
    this.state.revealed = Array.from(this.secret.word, () => null)
    const { category, perLetter, points } = this.secret
    this.state.offer = { category, perLetter, points }
    this.state.phase = 'guessing'
    this.state.deadline = now + HANGMAN_ROUND_MS
    this.state.active =
      this.roster[
        (this.roster.indexOf(this.state.chooser) + 1) % this.roster.length
      ]
    this.state.turn = 1
    this.state.turnDeadline = now + HANGMAN_TURN_MS
  }
  private advance(now: number) {
    let next = (this.roster.indexOf(this.state.active) + 1) % this.roster.length
    if (this.roster[next] === this.state.chooser)
      next = (next + 1) % this.roster.length
    this.state.active = this.roster[next]
    this.state.turn++
    this.state.turnDeadline = now + HANGMAN_TURN_MS
  }
  private credit(id: string, letter?: string) {
    const player = this.state.players.find((p) => p.id === id)!
    const chars = [...this.secret!.word]
    chars.forEach((char, index) => {
      if (
        this.owners[index] === null &&
        (letter === undefined || char === letter)
      ) {
        this.owners[index] = id
        this.state.revealed[index] = char
        player.found++
      }
    })
  }
  private settle(reason: 'solved' | 'mistakes' | 'time', now: number) {
    if (this.state.phase !== 'guessing' || !this.secret) return
    const missing = this.owners.filter((o) => o === null).length
    const awards = this.state.players.map((p) => {
      const positions = p.id === this.state.chooser ? missing : p.found
      const points = positions * this.secret!.perLetter
      p.points += points
      return { id: p.id, positions, points }
    })
    this.state.result = { word: this.secret.word, reason, missing, awards }
    this.state.revealed = [...this.secret.word]
    this.state.phase = 'reveal'
    this.state.active = ''
    this.state.turnDeadline = 0
    this.state.deadline = now + HANGMAN_REVEAL_MS
  }
  act(id: string, action: HangmanAction, now: number) {
    if (
      !this.state.players.some((p) => p.id === id) ||
      action.round !== this.state.round
    )
      return false
    if (action.type === 'next') {
      if (id !== this.state.host || this.state.phase !== 'reveal') return false
      this.next(now)
      return true
    }
    if (now >= this.state.deadline) return false
    if (action.type === 'select') {
      if (
        this.state.phase !== 'choosing' ||
        id !== this.state.chooser ||
        !Number.isInteger(action.index) ||
        action.index < 0 ||
        action.index >= this.offers.length
      )
        return false
      this.choose(action.index, now)
      return true
    }
    if (
      this.state.phase !== 'guessing' ||
      id !== this.state.active ||
      action.turn !== this.state.turn ||
      now >= this.state.turnDeadline ||
      !this.secret
    )
      return false
    const player = this.state.players.find((p) => p.id === id)!
    if (action.type === 'letter') {
      const letter = normalizeHangmanWord(action.letter, this.state.language)
      if (
        !hangmanAlphabet(this.state.language).includes(letter) ||
        this.state.letters.includes(letter)
      )
        return false
      this.state.letters.push(letter)
      if (this.secret.word.includes(letter)) this.credit(id, letter)
      else {
        player.points = Math.max(0, player.points - HANGMAN_WRONG_LETTER)
        this.state.mistakes++
      }
    } else {
      const word = normalizeHangmanWord(action.text, this.state.language)
      if (
        player.attempted ||
        !validHangmanText(action.text, 40) ||
        ![...word].every((c) =>
          hangmanAlphabet(this.state.language).includes(c),
        )
      )
        return false
      player.attempted = true
      if (word === this.secret.word) this.credit(id)
      else {
        player.points = Math.max(
          0,
          player.points - Math.ceil(this.secret.points / 2),
        )
        this.state.mistakes++
      }
    }
    if (this.owners.every((owner) => owner !== null)) this.settle('solved', now)
    else if (this.state.mistakes >= HANGMAN_MAX_MISTAKES)
      this.settle('mistakes', now)
    else this.advance(now)
    return true
  }
  chat(id: string, text: string) {
    if (
      !this.state.players.some((p) => p.id === id) ||
      !validHangmanText(text, 200)
    )
      return false
    this.state.messages.push({
      id: ++this.messageId,
      player: id,
      text: text.trim(),
    })
    this.state.messages = this.state.messages.slice(-40)
    return true
  }
  tick(now: number) {
    if (this.state.phase === 'choosing' && now >= this.state.deadline) {
      this.choose(0, now)
      return true
    }
    if (this.state.phase === 'guessing') {
      if (now >= this.state.deadline) {
        this.settle('time', now)
        return true
      }
      if (now >= this.state.turnDeadline) {
        this.advance(now)
        return true
      }
    }
    if (this.state.phase === 'reveal' && now >= this.state.deadline) {
      this.next(now)
      return true
    }
    return false
  }
  view(id: string): HangmanState {
    return {
      ...this.state,
      players: this.state.players.map((p) => ({ ...p })),
      revealed: [...this.state.revealed],
      letters: [...this.state.letters],
      messages: this.state.messages.map((m) => ({ ...m })),
      choices:
        this.state.chooser === id && this.state.phase === 'choosing'
          ? this.offers.map((o) => ({ ...o }))
          : [],
      secret: this.state.chooser === id ? (this.secret?.word ?? null) : null,
      result: this.state.result
        ? {
            ...this.state.result,
            awards: this.state.result.awards.map((d) => ({ ...d })),
          }
        : null,
      offer: this.state.offer ? { ...this.state.offer } : null,
      winners: [...this.state.winners],
    }
  }
}
