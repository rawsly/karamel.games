import { randomInt, randomUUID } from 'node:crypto'
import type { TicketShop } from '../src/shared/tombala.ts'

export type DealtTicket = { numbers: number[][]; slot: number }
type Offer = DealtTicket & { id: string; owner?: string }
type Selection = { limit: number; cards: Offer[] }

export class TicketPool {
  private offers: Offer[] = []
  private selections = new Map<string, Selection>()
  constructor(seats: number, deal: () => number[][]) {
    const seen = new Set<string>()
    while (this.offers.length < Math.max(9, seats * 3 + 3)) {
      const numbers = deal()
      const key = numbers
        .flat()
        .filter(Boolean)
        .sort((a, b) => a - b)
        .join(',')
      if (seen.has(key)) continue
      seen.add(key)
      this.offers.push({ id: randomUUID(), numbers, slot: this.offers.length })
    }
  }
  pick(player: string, limit: number, id: unknown) {
    const option = this.offers.find((o) => o.id === id)
    const selection = this.selections.get(player) ?? { limit, cards: [] }
    if (
      !option ||
      option.owner ||
      limit !== selection.limit ||
      selection.cards.length >= limit
    )
      return false
    option.owner = player
    selection.cards.push(option)
    this.selections.set(player, selection)
    return selection.cards.length === limit ? selection.cards : true
  }
  release(player: string, id: unknown) {
    const selection = this.selections.get(player)
    if (!selection) return false
    const index = selection.cards.findIndex((o) => o.id === id)
    if (index < 0) return false
    const [offer] = selection.cards.splice(index, 1)
    delete offer.owner
    if (!selection.cards.length) this.selections.delete(player)
    return true
  }
  abandon(player: string) {
    for (const card of this.selections.get(player)?.cards ?? [])
      delete card.owner
    this.selections.delete(player)
  }
  // Bots choose before the shop is displayed. Timeout picks use only unclaimed cards.
  random() {
    const free = this.offers.filter((o) => !o.owner)
    const chosen = free[randomInt(free.length)]
    this.offers.splice(this.offers.indexOf(chosen), 1)
    return chosen
  }
  fallback(player: string) {
    return this.selections.get(player)?.cards[0] ?? this.random()
  }
  view(player: string): TicketShop {
    const selected = this.selections.get(player)
    return {
      limit: selected?.limit ?? 0,
      selected: selected?.cards.map((o) => o.id) ?? [],
      options: this.offers.map((o) => ({
        id: o.id,
        slot: o.slot,
        numbers: o.owner && o.owner !== player ? null : o.numbers,
      })),
    }
  }
}
