// @vitest-environment node
import { expect, it } from 'vitest'
import { hangmanOffers, HANGMAN_WORDS, valueWord } from './hangmanWords.ts'
import { hangmanAlphabet } from '../src/shared/hangman.ts'
it('offers three different, valued server words in the selected language', () => {
  for (const language of ['en', 'tr'] as const) {
    const offers = hangmanOffers(language)
    expect(new Set(offers.map((o) => o.word)).size).toBe(3)
    expect(offers.map((o) => o.points).every((p) => p > 0)).toBe(true)
    for (const offer of offers) {
      expect(HANGMAN_WORDS[language].some((o) => o.word === offer.word)).toBe(
        true,
      )
      expect(
        [...offer.word].every((l) => hangmanAlphabet(language).includes(l)),
      ).toBe(true)
      expect(offer.points).toBe([...offer.word].length * offer.perLetter)
    }
  }
})
it('values longer and harder words more; giraffe is 140 points', () => {
  expect(valueWord('GIRAFFE', 20).points).toBe(140)
  expect(valueWord('CAT', 20).points).toBe(60)
  expect(valueWord('CAT', 30).points).toBe(90)
})
it('provides enough varied words for three rotations of eight players', () => {
  for (const language of ['en', 'tr'] as const) {
    expect(HANGMAN_WORDS[language].length).toBeGreaterThanOrEqual(30)
    expect(new Set(HANGMAN_WORDS[language].map((w) => w.word)).size).toBe(
      HANGMAN_WORDS[language].length,
    )
  }
})
