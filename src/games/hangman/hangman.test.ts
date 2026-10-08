import { expect, it } from 'vitest'
import {
  createRound,
  guessLetter,
  roundStatus,
  mistakes,
  alphabet,
  pickWord,
} from './hangman'
it('ignores duplicates and invalid input', () => {
  const r = guessLetter(createRound('BANANA'), 'a', 'en')
  expect(r.guesses).toEqual(['A'])
  expect(mistakes(r)).toBe(0)
  expect(guessLetter(r, 'A', 'en')).toBe(r)
  expect(guessLetter(r, '!', 'en')).toBe(r)
})
it('wins and locks the round', () => {
  let r = createRound('CAT')
  for (const l of 'cat') r = guessLetter(r, l, 'en')
  expect(roundStatus(r)).toBe('won')
  expect(guessLetter(r, 'Z', 'en')).toBe(r)
})
it('loses at six mistakes and locks the round', () => {
  let r = createRound('CAT')
  for (const l of 'BDEFGH') r = guessLetter(r, l, 'en')
  expect(mistakes(r)).toBe(6)
  expect(roundStatus(r)).toBe('lost')
  expect(guessLetter(r, 'C', 'en')).toBe(r)
})
it('preserves Turkish dotted and dotless I', () => {
  let r = guessLetter(createRound('IŞIK'), 'i', 'tr')
  expect(r.guesses).toEqual(['İ'])
  expect(mistakes(r)).toBe(1)
  r = guessLetter(r, 'ı', 'tr')
  expect(r.guesses).toEqual(['İ', 'I'])
  expect(alphabet('tr')).not.toContain('Q')
})
it('selects valid words and avoids immediate repeats', () => {
  for (const lang of ['en', 'tr'] as const) {
    const first = pickWord(lang)
    for (let i = 0; i < 30; i++) {
      const next = pickWord(lang, first.word)
      expect(next.word).not.toBe(first.word)
      expect([...next.word].every((l) => alphabet(lang).includes(l))).toBe(true)
    }
  }
})
