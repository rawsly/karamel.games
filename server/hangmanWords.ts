import { randomInt } from 'node:crypto'
import type { HangmanLanguage, HangmanOffer } from '../src/shared/hangman.ts'
export function valueWord(word: string, perLetter: number) {
  return { word, perLetter, points: [...word].length * perLetter }
}
const entries = {
  en: [
    ['CAT', 'Animals', 20],
    ['OTTER', 'Animals', 20],
    ['GIRAFFE', 'Animals', 20],
    ['PENGUIN', 'Animals', 20],
    ['DOLPHIN', 'Animals', 20],
    ['RABBIT', 'Animals', 20],
    ['HEDGEHOG', 'Animals', 30],
    ['BUTTERFLY', 'Animals', 30],
    ['CHAMELEON', 'Animals', 30],
    ['APRICOT', 'Food', 20],
    ['PANCAKE', 'Food', 20],
    ['CINNAMON', 'Food', 30],
    ['POPCORN', 'Food', 20],
    ['AVOCADO', 'Food', 20],
    ['STRAWBERRY', 'Food', 30],
    ['CHOCOLATE', 'Food', 30],
    ['WATERMELON', 'Food', 20],
    ['GUITAR', 'Music', 20],
    ['PIANO', 'Music', 20],
    ['VIOLIN', 'Music', 20],
    ['TRUMPET', 'Music', 20],
    ['DRUM', 'Music', 20],
    ['XYLOPHONE', 'Music', 30],
    ['ACCORDION', 'Music', 30],
    ['FOREST', 'Nature', 20],
    ['RAINBOW', 'Nature', 20],
    ['OCEAN', 'Nature', 20],
    ['VOLCANO', 'Nature', 20],
    ['MEADOW', 'Nature', 20],
    ['AVALANCHE', 'Nature', 30],
    ['CONSTELLATION', 'Nature', 30],
    ['BICYCLE', 'Everyday things', 20],
    ['UMBRELLA', 'Everyday things', 20],
    ['PENCIL', 'Everyday things', 20],
    ['LANTERN', 'Everyday things', 20],
    ['TELESCOPE', 'Everyday things', 30],
    ['KALEIDOSCOPE', 'Everyday things', 30],
  ],
  tr: [
    ['KEDİ', 'Hayvanlar', 20],
    ['TAVŞAN', 'Hayvanlar', 20],
    ['ZÜRAFA', 'Hayvanlar', 20],
    ['PENGUEN', 'Hayvanlar', 20],
    ['YUNUS', 'Hayvanlar', 20],
    ['KAPLUMBAĞA', 'Hayvanlar', 30],
    ['KİRPİ', 'Hayvanlar', 20],
    ['KELEBEK', 'Hayvanlar', 20],
    ['BUKALEMUN', 'Hayvanlar', 30],
    ['KAYISI', 'Yiyecekler', 20],
    ['ÇİLEK', 'Yiyecekler', 20],
    ['TARÇIN', 'Yiyecekler', 30],
    ['DONDURMA', 'Yiyecekler', 20],
    ['PORTAKAL', 'Yiyecekler', 20],
    ['ÇİKOLATA', 'Yiyecekler', 30],
    ['KARPUZ', 'Yiyecekler', 20],
    ['MANDALİNA', 'Yiyecekler', 20],
    ['GİTAR', 'Müzik', 20],
    ['PİYANO', 'Müzik', 20],
    ['KEMAN', 'Müzik', 20],
    ['DAVUL', 'Müzik', 20],
    ['FLÜT', 'Müzik', 20],
    ['AKORDEON', 'Müzik', 30],
    ['ZİL', 'Müzik', 20],
    ['ORMAN', 'Doğa', 20],
    ['GÖKKUŞAĞI', 'Doğa', 30],
    ['OKYANUS', 'Doğa', 20],
    ['ŞELALE', 'Doğa', 20],
    ['ÇİÇEK', 'Doğa', 20],
    ['YANARDAĞ', 'Doğa', 30],
    ['TAKIMYILDIZ', 'Doğa', 30],
    ['BİSİKLET', 'Günlük eşyalar', 20],
    ['ŞEMSİYE', 'Günlük eşyalar', 20],
    ['KALEM', 'Günlük eşyalar', 20],
    ['FENER', 'Günlük eşyalar', 20],
    ['TELESKOP', 'Günlük eşyalar', 30],
    ['DÜRBÜN', 'Günlük eşyalar', 30],
  ],
} satisfies Record<HangmanLanguage, [string, string, number][]>
export const HANGMAN_WORDS = Object.fromEntries(
  Object.entries(entries).map(([language, list]) => [
    language,
    list.map(([word, category, rate]) => ({
      ...valueWord(word, rate),
      category,
    })),
  ]),
) as Record<HangmanLanguage, HangmanOffer[]>
export function hangmanOffers(
  language: HangmanLanguage,
  used: readonly string[] = [],
): HangmanOffer[] {
  let pool = HANGMAN_WORDS[language].filter((o) => !used.includes(o.word))
  if (pool.length < 3)
    pool = HANGMAN_WORDS[language].filter((o) => o.word !== used.at(-1))
  const result: HangmanOffer[] = []
  while (result.length < 3)
    result.push(pool.splice(randomInt(pool.length), 1)[0])
  return result
}
