export const FACT_MIN_DELAY = 30_000
export const FACT_MAX_DELAY = 45_000
export const FACT_DISPLAY_DURATION = 8_000

export function getFactDelay(random: () => number = Math.random) {
  const sample = Math.min(1, Math.max(0, random()))
  return Math.round(FACT_MIN_DELAY + sample * (FACT_MAX_DELAY - FACT_MIN_DELAY))
}

export function createFactDeck(
  factCount: number,
  random: () => number = Math.random,
) {
  const deck = Array.from({ length: factCount }, (_, index) => index)
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1))
    ;[deck[index], deck[swapIndex]] = [deck[swapIndex], deck[index]]
  }
  return deck
}
