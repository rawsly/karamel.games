import { afterEach, expect, it, vi } from 'vitest'
import {
  alphabet,
  createRound,
  guessLetter,
  mistakes,
  pickWord,
  roundStatus,
} from './hangman'
afterEach(() => vi.restoreAllMocks())
it.each(['en', 'tr'] as const)(
  'accepts every %s alphabet letter once without mutating old rounds',
  (language) => {
    for (const letter of alphabet(language)) {
      const original = createRound(letter.repeat(3))
      const guessed = guessLetter(
        original,
        letter.toLocaleLowerCase(language),
        language,
      )
      expect(original).toEqual({ word: letter.repeat(3), guesses: [] })
      expect(guessed.guesses).toEqual([letter])
      expect(mistakes(guessed)).toBe(0)
      expect(roundStatus(guessed)).toBe('won')
      expect(guessLetter(guessed, letter, language)).toBe(guessed)
    }
  },
)
it.each(['', ' ', 'AB', '1', 'Enter', '🙂', '\n', 'A\u200b'])(
  'ignores invalid solo input %j',
  (input) => {
    const round = createRound('BANANA')
    expect(guessLetter(round, input, 'en')).toBe(round)
  },
)
it('remains playable at five mistakes, wins on the last remaining chance, and locks every letter', () => {
  let round = createRound('BANANA')
  for (const letter of 'CDEFG') round = guessLetter(round, letter, 'en')
  expect(roundStatus(round)).toBe('playing')
  expect(mistakes(round)).toBe(5)
  for (const letter of 'BAN') round = guessLetter(round, letter, 'en')
  expect(roundStatus(round)).toBe('won')
  expect(mistakes(round)).toBe(5)
  for (const letter of alphabet('en'))
    expect(guessLetter(round, letter, 'en')).toBe(round)
})
it('duplicate wrong guesses do not reach six mistakes and the sixth distinct wrong guess locks the loss', () => {
  let round = createRound('CAT')
  for (const letter of 'BDEFG') round = guessLetter(round, letter, 'en')
  expect(guessLetter(round, 'b', 'en')).toBe(round)
  expect(mistakes(round)).toBe(5)
  round = guessLetter(round, 'H', 'en')
  expect(roundStatus(round)).toBe('lost')
  for (const letter of alphabet('en'))
    expect(guessLetter(round, letter, 'en')).toBe(round)
})
it.each(['en', 'tr'] as const)(
  'exercises every %s solo word and deterministic replay without repeats',
  (language) => {
    const entries = new Map<string, string>()
    const random = vi.spyOn(Math, 'random')
    for (let index = 0; index < 24; index++) {
      random.mockReturnValue((index + 0.5) / 24)
      const entry = pickWord(language)
      entries.set(entry.word, entry.category)
      expect(
        [...entry.word].every((letter) => alphabet(language).includes(letter)),
      ).toBe(true)
      let round = createRound(entry.word)
      for (const letter of new Set(entry.word))
        round = guessLetter(round, letter, language)
      expect(roundStatus(round)).toBe('won')
      expect(mistakes(round)).toBe(0)
      for (const boundary of [0, 1 - Number.EPSILON]) {
        random.mockReturnValue(boundary)
        expect(pickWord(language, entry.word).word).not.toBe(entry.word)
      }
    }
    expect(entries.size).toBe(24)
    expect(new Set(entries.values()).size).toBe(5)
  },
)
