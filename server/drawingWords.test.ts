// @vitest-environment node
import { expect, it } from 'vitest'
import { DRAWING_CATEGORIES } from './drawingSettings.ts'
import { getDrawingWords } from './drawingWords.ts'

it('provides substantial, unique, valid bilingual prompts for every selectable theme', () => {
  for (const category of DRAWING_CATEGORIES)
    for (const language of ['en', 'tr'] as const) {
      const words = getDrawingWords(language, category.id)
      expect(words.length).toBeGreaterThanOrEqual(60)
      expect(
        new Set(words.map((word) => word.toLocaleLowerCase(language))).size,
      ).toBe(words.length)
      expect(
        words.every(
          (word) =>
            word.length > 0 && word.length <= 80 && word === word.trim(),
        ),
      ).toBe(true)
    }
})
