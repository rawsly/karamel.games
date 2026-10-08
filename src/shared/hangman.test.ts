import { describe, expect, it } from 'vitest'
import {
  hangmanAlphabet,
  isHangmanRoom,
  normalizeHangmanWord,
  validHangmanText,
} from './hangman'

describe('Hangman input contract', () => {
  it.each(['en', 'tr'] as const)(
    'has a unique uppercase %s alphabet',
    (language) => {
      const letters = hangmanAlphabet(language)
      expect(new Set(letters).size).toBe(letters.length)
      expect(letters.join('')).toBe(
        language === 'tr'
          ? 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'
          : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      )
      letters.pop()
      expect(hangmanAlphabet(language)).toHaveLength(
        language === 'tr' ? 29 : 26,
      )
    },
  )
  it.each([
    ['tr', '  ışık ', 'IŞIK'],
    ['tr', 'izmir', 'İZMİR'],
    ['tr', 'c\u0327ic\u0327ek', 'ÇİÇEK'],
    ['tr', 'I\u0307', 'İ'],
    ['en', ' cat ', 'CAT'],
    ['en', 'ıi', 'II'],
  ] as const)('normalizes %s %j to %s', (language, input, expected) => {
    expect(normalizeHangmanWord(input, language)).toBe(expected)
  })
  it.each(['abcd1234', '00000000', 'zzzzzzzz'])('accepts room %s', (room) =>
    expect(isHangmanRoom(room)).toBe(true),
  )
  it.each([
    null,
    undefined,
    12345678,
    {},
    [],
    '',
    'abcd123',
    'abcd12345',
    'ABCD1234',
    'abcd-123',
    ' abcd1234',
    'abcd1234\n',
    'çbcd1234',
  ])('rejects room %j', (room) => expect(isHangmanRoom(room)).toBe(false))
  it.each([20, 40, 200])(
    'bounds Unicode text at %i characters after trimming',
    (maximum) => {
      expect(validHangmanText('🙂'.repeat(maximum), maximum)).toBe(true)
      expect(validHangmanText('🙂'.repeat(maximum + 1), maximum)).toBe(false)
      expect(validHangmanText(`  ${'A'.repeat(maximum)}  `, maximum)).toBe(true)
      expect(validHangmanText('  ', maximum)).toBe(false)
    },
  )
  it.each([
    '\0',
    '\n',
    '\r',
    '\t',
    '\u007f',
    '\u0085',
    '\u200b',
    '\u200d',
    '\u202e',
    '\ufeff',
  ])(
    'rejects control/format character %j even outside trimmed text',
    (character) => {
      expect(validHangmanText(`A${character}B`, 200)).toBe(false)
      expect(validHangmanText(`${character}AB`, 200)).toBe(false)
    },
  )
})
