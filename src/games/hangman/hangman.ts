import type { Language } from '../../i18n/language'
export type Round = { word: string; guesses: string[] }
export const MAX_MISTAKES = 6
export function alphabet(language: Language): string[] {
  return [
    ...(language === 'tr'
      ? 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'
      : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'),
  ]
}
const words = {
  en: [
    ['CAT', 'Animals'],
    ['OTTER', 'Animals'],
    ['PENGUIN', 'Animals'],
    ['DOLPHIN', 'Animals'],
    ['RABBIT', 'Animals'],
    ['APRICOT', 'Food'],
    ['PANCAKE', 'Food'],
    ['CINNAMON', 'Food'],
    ['POPCORN', 'Food'],
    ['AVOCADO', 'Food'],
    ['GUITAR', 'Music'],
    ['PIANO', 'Music'],
    ['VIOLIN', 'Music'],
    ['TRUMPET', 'Music'],
    ['DRUM', 'Music'],
    ['FOREST', 'Nature'],
    ['RAINBOW', 'Nature'],
    ['OCEAN', 'Nature'],
    ['VOLCANO', 'Nature'],
    ['MEADOW', 'Nature'],
    ['BICYCLE', 'Everyday things'],
    ['UMBRELLA', 'Everyday things'],
    ['PENCIL', 'Everyday things'],
    ['LANTERN', 'Everyday things'],
  ],
  tr: [
    ['KEDİ', 'Hayvanlar'],
    ['TAVŞAN', 'Hayvanlar'],
    ['PENGUEN', 'Hayvanlar'],
    ['YUNUS', 'Hayvanlar'],
    ['KAPLUMBAĞA', 'Hayvanlar'],
    ['KAYISI', 'Yiyecekler'],
    ['ÇİLEK', 'Yiyecekler'],
    ['TARÇIN', 'Yiyecekler'],
    ['DONDURMA', 'Yiyecekler'],
    ['PORTAKAL', 'Yiyecekler'],
    ['GİTAR', 'Müzik'],
    ['PİYANO', 'Müzik'],
    ['KEMAN', 'Müzik'],
    ['DAVUL', 'Müzik'],
    ['FLÜT', 'Müzik'],
    ['ORMAN', 'Doğa'],
    ['GÖKKUŞAĞI', 'Doğa'],
    ['OKYANUS', 'Doğa'],
    ['ŞELALE', 'Doğa'],
    ['ÇİÇEK', 'Doğa'],
    ['BİSİKLET', 'Günlük eşyalar'],
    ['ŞEMSİYE', 'Günlük eşyalar'],
    ['KALEM', 'Günlük eşyalar'],
    ['FENER', 'Günlük eşyalar'],
  ],
} satisfies Record<Language, string[][]>
export function pickWord(language: Language, previous?: string) {
  const candidates = words[language].filter(([word]) => word !== previous)
  const [word, category] =
    candidates[Math.floor(Math.random() * candidates.length)]
  return { word, category }
}
export function createRound(word: string): Round {
  return { word, guesses: [] }
}
export function mistakes(round: Round) {
  return round.guesses.filter((l) => !round.word.includes(l)).length
}
export function roundStatus(round: Round) {
  if ([...round.word].every((l) => round.guesses.includes(l))) return 'won'
  return mistakes(round) >= MAX_MISTAKES ? 'lost' : 'playing'
}
export function guessLetter(
  round: Round,
  input: string,
  language: Language,
): Round {
  const letter = input.toLocaleUpperCase(language)
  if (
    roundStatus(round) !== 'playing' ||
    !alphabet(language).includes(letter) ||
    round.guesses.includes(letter)
  )
    return round
  return { ...round, guesses: [...round.guesses, letter] }
}
