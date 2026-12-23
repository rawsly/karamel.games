import { randomInt } from 'node:crypto'
import {
  defaults,
  type Card,
  type Rules,
  type WhoState,
  type Prompt,
  type Result,
} from '../src/shared/who.ts'
import { validRoomText } from '../src/shared/room.ts'
import { TombalaVoice } from './tombalaVoice.ts'
const packs = {
  winter:
    'Snowman/Kardan adam|Santa Claus/Noel Baba|Snowflake/Kar tanesi|Reindeer/Ren geyiği|Sled/Kızak|Scarf/Atkı|Snow globe/Kar küresi|Fireplace/Şömine|Gift/Hediye|Mitten/Eldiven|Candy cane/Baston şeker|Christmas tree/Noel ağacı',
  animals:
    'Cat/Kedi|Dog/Köpek|Elephant/Fil|Giraffe/Zürafa|Penguin/Penguen|Dolphin/Yunus|Owl/Baykuş|Tiger/Kaplan|Rabbit/Tavşan|Bee/Arı|Turtle/Kaplumbağa|Octopus/Ahtapot',
  objects:
    'Umbrella/Şemsiye|Chair/Sandalye|Mirror/Ayna|Book/Kitap|Pencil/Kalem|Clock/Saat|Phone/Telefon|Key/Anahtar|Pillow/Yastık|Toothbrush/Diş fırçası|Bicycle/Bisiklet|Camera/Fotoğraf makinesi',
}
function deal(pack: Rules['pack']) {
  const cards = (
    pack === 'mixed' ? Object.values(packs).join('|') : packs[pack]
  ).split('|')
  return () => {
    const [en, tr] = cards.splice(randomInt(cards.length), 1)[0].split('/')
    return { en, tr }
  }
}
type Seat = {
  id: string
  name: string
  card: Card | null
  solved: boolean
  turns: number
  log: Result[]
}
export class WhoGame {
  voice = new TombalaVoice()
  private rules = { ...defaults }
  private players: Seat[] = []
  private phase: WhoState['phase'] = 'lobby'
  private index = 0
  private deadline = 0
  private pending: Prompt | null = null
  private votes = new Map<string, Result['answer']>()
  private last: Result | null = null
  private seq = 0
  join(id: string, name: string) {
    if (this.players.some((p) => p.name === name.trim())) return false
    this.players.push({
      id,
      name: name.trim(),
      card: null,
      solved: false,
      turns: 0,
      log: [],
    })
    return true
  }
  leave(id: string) {
    this.voice.leave(id)
    this.players = this.players.filter((p) => p.id !== id)
    if (this.phase === 'playing' || this.phase === 'writing') this.reset()
  }
  private reset() {
    this.phase = 'lobby'
    this.index = 0
    this.deadline = 0
    this.last = null
    this.pending = null
    this.votes.clear()
    for (const p of this.players)
      Object.assign(p, { card: null, solved: false, turns: 0, log: [] })
  }
  view(id: string): WhoState {
    return {
      ...this.rules,
      phase: this.phase,
      active: this.players[this.index]?.id ?? '',
      deadline: this.deadline,
      seq: this.seq,
      pending: this.pending,
      last: this.last,
      voted: this.votes.has(id),
      log: this.players.find((p) => p.id === id)?.log ?? [],
      players: this.players.map(
        ({ id: pid, name, card, solved, turns }, i) => ({
          id: pid,
          name,
          solved,
          turns,
          ready: !!this.players[(i + 1) % this.players.length].card,
          card: pid !== id || solved || this.phase === 'finished' ? card : null,
        }),
      ),
    }
  }
  private begin(now: number) {
    this.phase = 'playing'
    this.deadline =
      this.rules.turn === 'timed' ? now + this.rules.seconds * 1000 : 0
  }
  private advance(now: number) {
    this.pending = null
    this.votes.clear()
    this.players[this.index].turns++
    for (let i = 0; i < this.players.length; i++) {
      this.index = (this.index + 1) % this.players.length
      const p = this.players[this.index]
      if (!p.solved && p.turns < 6) {
        this.begin(now)
        return true
      }
    }
    this.phase = 'finished'
    this.deadline = 0
    return true
  }
  tick(now: number) {
    if (!this.deadline || now < this.deadline) return false
    this.last = null
    return this.advance(now)
  }
  act(id: string, v: Record<string, unknown>, now: number) {
    if (this.tick(now)) return true
    const i = this.players.findIndex((p) => p.id === id)
    if (i < 0) return false
    const { type, text, answer } = v
    if (this.phase === 'lobby' || this.phase === 'finished') {
      if (i !== 0) return false
      if (type === 'settings') {
        const r = { ...this.rules }
        for (const k of Object.keys(defaults) as (keyof Rules)[]) {
          if (Object.hasOwn(v, k)) Object.assign(r, { [k]: v[k] })
        }
        if (
          !['classic', 'friends'].includes(r.mode) ||
          !['traditional', 'round', 'timed'].includes(r.turn) ||
          typeof r.history !== 'boolean' ||
          ![30, 60].includes(r.seconds) ||
          !['mixed', 'animals', 'objects', 'winter'].includes(r.pack)
        )
          return false
        this.rules = r
        if (!r.history) {
          this.last = null
          for (const p of this.players) p.log = []
        }
        return true
      }
      if (type !== 'start' || this.players.length < 2) return false
      this.reset()
      if (this.rules.mode === 'friends') this.phase = 'writing'
      else {
        const draw = deal(this.rules.pack)
        for (const p of this.players) p.card = draw()
        this.begin(now)
      }
      return true
    }
    if (type === 'reset' && i === 0) {
      this.reset()
      return true
    }
    if (this.phase === 'writing') {
      const target = this.players[(i + 1) % this.players.length]
      if (
        type !== 'write' ||
        target.card ||
        typeof text !== 'string' ||
        !validRoomText(text, 40)
      )
        return false
      target.card = { en: text.trim(), tr: text.trim() }
      if (this.players.every((p) => p.card)) this.begin(now)
      return true
    }
    const current = this.players[this.index]
    if (type === 'vote') {
      if (
        !this.pending ||
        v.seq !== this.seq ||
        i === this.index ||
        this.votes.has(id) ||
        (answer !== 'yes' && answer !== 'no' && answer !== 'unsure')
      )
        return false
      this.votes.set(id, answer)
      const total = this.players.length - 1
      const majority =
        [...this.votes.values()].filter((a) => a === answer).length > total / 2
      if (!majority && this.votes.size < total) return true
      const result: Result = {
        ...this.pending,
        answer: majority ? answer : 'unsure',
      }
      this.last = this.rules.history ? result : { ...result, text: '' }
      this.pending = null
      this.votes.clear()
      if (this.rules.history) current.log = [...current.log.slice(-49), result]
      if (result.answer === 'unsure') return true
      if (result.guess && result.answer === 'yes') current.solved = true
      if (
        current.solved ||
        this.rules.turn === 'round' ||
        (this.rules.turn === 'traditional' && result.answer === 'no')
      )
        return this.advance(now)
      return true
    }
    if (i !== this.index) return false
    if (type === 'pass') {
      this.last = null
      return this.advance(now)
    }
    if (
      this.pending ||
      (type !== 'guess' && type !== 'ask') ||
      typeof text !== 'string' ||
      !validRoomText(text, 140)
    )
      return false
    this.seq++
    this.last = null
    this.pending = { text: text.trim(), id, guess: type === 'guess' }
    return true
  }
}
