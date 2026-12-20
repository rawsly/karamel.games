import { validRoomText } from '../src/shared/room.ts'
import { TicketPool, type DealtTicket } from './tombalaShop.ts'
import { TombalaVoice } from './tombalaVoice.ts'
import { randomInt, randomUUID } from 'node:crypto'
import {
  TABLE_LIMIT,
  CHAT_LIMIT,
  type ChatMessage,
  roomRules,
  validDrawSeconds,
  type RoomRules,
  TICKET_COST,
  reserve,
  ROUNDS,
  MIX_MS,
  MARK_WINDOW,
  REACTION_DELAY,
  REACTIONS,
  type Reaction,
  type TableState,
} from '../src/shared/tombala.ts'

export function botQuantity(
  balance: number,
  high: number,
  low: number,
  round: number,
  preference: number,
) {
  const available = balance - reserve(round)
  const limit =
    available >= TICKET_COST[3] ? 3 : available >= TICKET_COST[2] ? 2 : 1
  if (high === low) return Math.min(preference, limit)
  if (balance === high) return Math.min(preference, 2, limit)
  if (round >= ROUNDS - 2) return limit
  return Math.min(limit, balance === low ? Math.max(2, preference) : preference)
}

function shuffle(values: number[]) {
  for (let i = values.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[values[i], values[j]] = [values[j], values[i]]
  }
  return values
}
const range = (size: number, start = 0) =>
  Array.from({ length: size }, (_, i) => i + start)
export function ticket() {
  // Cover all nine columns once, then fill each row to five.
  const columns = shuffle(range(9))
  const rows = range(3).map((i) => {
    const chosen = columns.slice(i * 3, i * 3 + 3)
    return [
      ...chosen,
      ...shuffle(columns.filter((c) => !chosen.includes(c))).slice(0, 2),
    ]
  })
  const card = rows.map(() => Array<number>(9).fill(0))
  for (const c of columns) {
    const slots = range(3).filter((i) => rows[i].includes(c))
    const numbers = shuffle(range(c === 0 ? 9 : c === 8 ? 11 : 10, c * 10 || 1))
      .slice(0, slots.length)
      .sort((a, b) => a - b)
    slots.forEach((r, i) => (card[r][c] = numbers[i]))
  }
  return card
}

type Card = DealtTicket & { marks: Set<number>; missed: boolean }
function needs(card: Card, n: number) {
  return (
    !card.missed &&
    !card.marks.has(n) &&
    card.numbers.some((row) => row.includes(n))
  )
}
export class TombalaGame {
  readonly voice = new TombalaVoice()
  private players: {
    chatAfter?: number
    reactAfter?: number
    bot: boolean
    id: string
    name: string
    balance: number
    cards: Card[]
  }[] = []
  private pool?: TicketPool
  private phase: TableState['phase'] = 'lobby'
  private round = 0
  private deadline = 0
  private bag: number[] = []
  private called: number[] = []
  private calledAt = 0
  private pot = 0
  private champions: string[] = []
  private winners: string[] = []
  private rules: RoomRules
  constructor(initialRules?: unknown) {
    this.rules = roomRules(initialRules)
  }
  private pausedFor: number | null = null
  pauseDraw(id: string, round: unknown, paused: unknown, now: number) {
    if (
      !this.rules.autoDraw ||
      id !== this.players[0]?.id ||
      round !== this.round ||
      typeof paused !== 'boolean' ||
      (this.phase !== 'draw' && this.phase !== 'mixing') ||
      paused === (this.pausedFor !== null)
    )
      return false
    if (paused) {
      this.pausedFor = Math.max(0, this.deadline - now)
      this.deadline = 0
    } else {
      this.deadline = now + this.pausedFor!
      this.pausedFor = null
    }
    return true
  }
  private caller = ''
  configure(id: string, key: unknown, enabled: unknown) {
    if (!this.canManage(id)) return false
    if (key === 'drawSeconds') {
      if (!validDrawSeconds(enabled)) return false
      this.rules.drawSeconds = enabled
      return true
    }
    if (
      typeof enabled !== 'boolean' ||
      (key !== 'rotate' &&
        key !== 'autoPick' &&
        key !== 'autoMark' &&
        key !== 'autoDraw')
    )
      return false
    this.rules[key] = enabled
    return true
  }
  chat(id: string, text: unknown, now: number): ChatMessage | undefined {
    const p = this.players.find((p) => p.id === id && !p.bot)
    if (
      !p ||
      now < (p.chatAfter ?? 0) ||
      typeof text !== 'string' ||
      !validRoomText(text, CHAT_LIMIT)
    )
      return
    p.chatAfter = now + 1000
    return { type: 'chat', name: p.name, text: text.trim(), id: randomUUID() }
  }
  private nextCaller() {
    const seats = this.players.filter((p) => !p.bot)
    return (
      seats[(seats.findIndex((p) => p.id === this.caller) + 1) % seats.length]
        ?.id ?? ''
    )
  }
  react(
    id: string,
    to: unknown,
    emoji: unknown,
    now: number,
  ): Reaction | undefined {
    const sender = this.players.find((p) => p.id === id && !p.bot)
    const target = this.players.find((p) => p.id === to && !p.bot)
    if (
      !sender ||
      !target ||
      sender === target ||
      now < (sender.reactAfter ?? 0) ||
      typeof emoji !== 'string' ||
      !REACTIONS.includes(emoji)
    )
      return
    sender.reactAfter = now + REACTION_DELAY
    return { type: 'reaction', from: id, to: target.id, emoji }
  }
  private canManage(id: string) {
    return (
      this.players[0]?.id === id &&
      (this.phase === 'lobby' || this.phase === 'finished')
    )
  }
  addBot(id: string) {
    if (!this.canManage(id) || this.players.length >= TABLE_LIMIT) return false
    const name = [
      'Fındık',
      'Tarçın',
      'Kakao',
      'Badem',
      'Lokum',
      'Fıstık',
      'Vişne',
      'Vanilya',
    ]
      .map((n) => 'Bot · ' + n)
      .find((n) => !this.hasName(n))
    if (!name) return false
    this.players.push({
      id: randomUUID(),
      name,
      bot: true,
      balance: 300,
      cards: [],
    })
    return true
  }
  removeBot(id: string, target: unknown) {
    if (!this.canManage(id)) return false
    const index = this.players.findIndex((p) => p.bot && p.id === target)
    if (index < 0) return false
    this.players.splice(index, 1)
    return true
  }
  private hasName(name: string) {
    return this.players.some(
      (p) => p.name.toLowerCase() === name.trim().toLowerCase(),
    )
  }
  join(id: string, name: string) {
    if (this.players.length >= TABLE_LIMIT || this.hasName(name)) return false
    // Humans stay in join order ahead of bots so the first seat always hosts.
    const humans = this.players.filter((p) => !p.bot).length
    this.players.splice(humans, 0, {
      id,
      name: name.trim(),
      bot: false,
      balance: 300,
      cards: [],
    })
    return true
  }
  leave(id: string, now = Date.now()) {
    if (this.caller === id)
      this.caller =
        this.rules.rotate && !this.rules.autoDraw
          ? this.nextCaller()
          : (this.players[1]?.id ?? '')
    this.voice.leave(id)
    if (!this.players.find((p) => p.id === id)?.cards.length)
      this.pool?.abandon(id)
    this.players = this.players.filter((p) => p.id !== id)
    if (!this.players.some((p) => !p.bot)) {
      this.players = []
      return
    }
    if (this.phase === 'shop' && this.players.every((p) => p.cards.length)) {
      this.waitForCall(now)
    }
    if (this.players.length < 2 && this.phase !== 'finished') {
      this.pausedFor = null
      this.phase = 'lobby'
      this.round = this.deadline = this.pot = 0
      this.called = []
      this.calledAt = 0
      this.winners = []
      for (const p of this.players) {
        p.balance = 300
        p.cards = []
      }
    }
  }
  start(id: string, now: number) {
    if (this.players.length < 2 || !this.canManage(id)) return false
    for (const p of this.players) p.balance = 300
    this.champions = []
    this.round = 0
    this.shop(now)
    return true
  }
  private shop(now: number) {
    this.caller =
      this.round && this.rules.rotate && !this.rules.autoDraw
        ? this.nextCaller()
        : this.players[0].id
    this.pausedFor = null
    this.phase = 'shop'
    this.deadline = now + 20000
    this.round++
    this.winners = []
    this.called = []
    this.calledAt = 0
    this.bag = shuffle(range(90, 1))
    this.pot = 0
    for (const p of this.players) p.cards = []
    const pool = (this.pool = new TicketPool(this.players.length, ticket))
    const balances = this.players.map((p) => p.balance)
    const high = Math.max(...balances),
      low = Math.min(...balances)
    for (const p of this.players)
      if (p.bot)
        this.purchase(
          p.id,
          range(
            botQuantity(p.balance, high, low, this.round, randomInt(1, 4)),
          ).map(() => pool.random()),
          now,
        )
  }
  pick(
    id: string,
    round: unknown,
    count: unknown,
    option: unknown,
    now: number,
  ) {
    const p = this.players.find((p) => p.id === id)
    if (
      !p ||
      p.bot ||
      this.phase !== 'shop' ||
      round !== this.round ||
      now >= this.deadline ||
      p.cards.length ||
      typeof count !== 'number' ||
      ![1, 2, 3].includes(count) ||
      p.balance < TICKET_COST[count] + reserve(round)
    )
      return false
    if (this.rules.autoPick) {
      if (option !== null) return false
      this.purchase(
        id,
        range(count).map(() => this.pool!.random()),
        now,
      )
      return true
    }
    const result = this.pool!.pick(id, count, option)
    if (Array.isArray(result)) this.purchase(id, result, now)
    return !!result
  }
  release(id: string, round: unknown, option: unknown, now: number) {
    return (
      this.phase === 'shop' &&
      round === this.round &&
      now < this.deadline &&
      this.players.some((p) => p.id === id && !p.cards.length) &&
      this.pool!.release(id, option)
    )
  }
  private purchase(id: string, hand: DealtTicket[], now: number) {
    const p = this.players.find((p) => p.id === id)!
    p.balance -= TICKET_COST[hand.length]
    this.pot += TICKET_COST[hand.length]
    p.cards = hand.map(({ numbers, slot }) => ({
      slot,
      numbers,
      marks: new Set<number>(),
      missed: false,
    }))
    if (this.players.every((player) => player.cards.length)) {
      this.waitForCall(now)
    }
  }
  private waitForCall(now: number) {
    this.phase = 'draw'
    this.deadline = this.rules.autoDraw
      ? now + this.rules.drawSeconds * 1000 - MIX_MS
      : 0
  }
  tick(now: number) {
    if (!this.deadline || now < this.deadline) return false
    if (this.phase === 'result') this.shop(now)
    else if (this.phase === 'shop') {
      for (const p of this.players)
        if (!p.cards.length)
          this.purchase(p.id, [this.pool!.fallback(p.id)], now)
    } else if (this.phase === 'draw' && this.rules.autoDraw)
      return this.advance(now)
    else if (this.phase === 'mixing') this.reveal(now)
    else return false
    return true
  }
  private get closing() {
    return (
      !this.bag.length ||
      this.players.some((p) => p.cards.some((c) => c.marks.size === 15))
    )
  }
  draw(id: string, round: unknown, previous: unknown, now: number) {
    if (
      this.phase !== 'draw' ||
      this.rules.autoDraw ||
      this.caller !== id ||
      this.round !== round ||
      this.called.length !== previous
    )
      return false
    return this.advance(now)
  }
  private advance(now: number) {
    if (this.closing) return this.settle(now, true)
    this.phase = 'mixing'
    // Absorb normal relay tick jitter without skipping a mix after a long stall.
    this.deadline =
      (this.rules.autoDraw && now - this.deadline < 250 ? this.deadline : now) +
      MIX_MS
    return true
  }
  private reveal(now: number) {
    this.waitForCall(now)
    const ball = this.bag.pop()!
    this.called.push(ball)
    const expired = this.called.at(-MARK_WINDOW - 1)
    if (expired !== undefined)
      for (const p of this.players)
        for (const card of p.cards) if (needs(card, expired)) card.missed = true
    this.calledAt = now
    for (const p of this.players)
      if (p.bot || this.rules.autoMark)
        for (const card of p.cards) if (needs(card, ball)) card.marks.add(ball)
    this.settle(now)
  }
  mark(
    id: string,
    round: unknown,
    index: unknown,
    number: unknown,
    now: number,
  ) {
    if (
      this.rules.autoMark ||
      this.phase !== 'draw' ||
      round !== this.round ||
      typeof index !== 'number' ||
      !Number.isInteger(index) ||
      typeof number !== 'number' ||
      !this.called.slice(-MARK_WINDOW).includes(number)
    )
      return false
    const card = this.players.find((p) => p.id === id && !p.bot)?.cards[index]
    if (!card || !needs(card, number)) return false
    card.marks.add(number)
    this.settle(now)
    return true
  }
  private settle(now: number, close = false) {
    const winners = this.players.filter((p) =>
      p.cards.some((c) => c.marks.size === 15),
    )
    const recent = this.called.slice(-MARK_WINDOW)
    if (!winners.length) {
      if (!close && this.players.some((p) => p.cards.some((c) => !c.missed)))
        return false
      for (const p of this.players) p.balance += TICKET_COST[p.cards.length]
    } else {
      // A player may still complete a ticket using multiple recent calls.
      if (
        !close &&
        this.players.some(
          (p) =>
            !winners.includes(p) &&
            p.cards.some(
              (c) =>
                !c.missed &&
                c.marks.size + recent.filter((n) => needs(c, n)).length === 15,
            ),
        )
      )
        return false

      this.winners = winners.map((p) => p.name)
      const share = Math.floor(this.pot / winners.length)
      shuffle(range(winners.length)).forEach(
        (index, i) =>
          (winners[index].balance +=
            share + Number(i < this.pot % winners.length)),
      )
    }
    this.pausedFor = null
    this.phase = this.round === ROUNDS ? 'finished' : 'result'
    if (this.phase === 'finished') {
      const high = Math.max(...this.players.map((p) => p.balance))
      this.champions = this.players
        .filter((p) => p.balance === high)
        .map((p) => p.name)
    }
    this.deadline = this.phase === 'finished' ? 0 : now + 8000
    return true
  }
  view(id: string): TableState {
    const viewer = this.players.find((p) => p.id === id)
    const hand = viewer?.cards ?? []
    const remaining = hand
      .filter((card) => !card.missed)
      .map((card) =>
        card.numbers.map(
          (row) => row.filter((n) => n && !card.marks.has(n)).length,
        ),
      )
    return {
      rules: { ...this.rules },
      paused: this.pausedFor !== null,
      caller: this.caller,
      lines: Math.max(
        0,
        ...remaining.map((rows) => rows.filter((n) => !n).length),
      ),
      left: Math.min(
        15,
        ...remaining.map((rows) => rows.reduce((a, b) => a + b, 0)),
      ),
      shop:
        this.phase === 'shop' && id && !hand.length
          ? this.rules.autoPick
            ? { limit: 0, selected: [], options: [] }
            : this.pool!.view(id)
          : null,
      phase: this.phase,
      deadline: this.deadline,
      round: this.round,
      pot: this.pot,
      called: [...this.called],
      winners: this.winners,
      champions: this.champions,
      cards: hand.map((c) => c.numbers),
      cardSlots: hand.map((c) => c.slot),
      marks: hand.map((c) => [...c.marks]),
      missed: hand.map((c) => c.missed),
      calledAt: this.calledAt,
      closing: this.closing,
      players: this.players.map(({ id, name, bot, balance, cards }) => ({
        id,
        name,
        bot,
        balance,
        count: cards.length,
        tickets:
          viewer && viewer.id !== id
            ? cards.map(({ numbers, slot, marks, missed }) => ({
                numbers,
                slot,
                marks: [...marks],
                missed,
              }))
            : [],
        voice: this.voice.activity(id),
      })),
    }
  }
}
