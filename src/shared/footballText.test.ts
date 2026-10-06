import { expect, it } from 'vitest'
import { normalizeFootballName } from './footballText'
it('repairs corrupted names and preserves correct accents', () => {
  expect(normalizeFootballName('O. Mimovi\u00c4\u0087')).toBe('O. Mimović')
  expect(normalizeFootballName('O. MimoviÄ‡')).toBe('O. Mimović')
  expect(normalizeFootballName('FenerbahÃ§e')).toBe('Fenerbahçe')
  for (const name of [
    'Mimović',
    'Fenerbahçe',
    'Çağlar Söyüncü',
    'İrfan Can',
    'João Félix',
    'Ødegaard',
    'Mbappé',
    '李明',
  ])
    expect(normalizeFootballName(name)).toBe(name)
})
