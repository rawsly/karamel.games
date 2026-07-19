import { describe, expect, it } from 'vitest'

import {
  emptyEntries,
  hasConflict,
  isDigitComplete,
  pickRandomHintTarget,
  sudokuCatalog,
  toggleNote,
  validateSudokuPuzzle,
} from './sudoku'

const puzzle =
  '530070000600195000098000060800060003400803001700020006060000280000419005000080079'
const solution =
  '534678912672195348198342567859761423426853791713924856961537284287419635345286179'

describe('Sudoku rules', () => {
  it('accepts a correct number without marking it as conflicting', () => {
    const entries = emptyEntries(puzzle)
    entries[2] = '4'

    expect(hasConflict(entries, 2)).toBe(false)
  })

  it.each([
    ['row', 2, '5'],
    ['column', 18, '5'],
    ['box', 10, '5'],
  ])('detects a duplicate in the same %s', (_scope, index, value) => {
    const entries = emptyEntries(puzzle)
    entries[index] = value

    expect(hasConflict(entries, index)).toBe(true)
  })

  it('does not reject a legal alternative merely because it differs from the stored solution', () => {
    const entries = emptyEntries(puzzle)
    entries[2] = '1'

    expect(entries[2]).not.toBe(solution[2])
    expect(hasConflict(entries, 2)).toBe(false)
  })
})

describe('Sudoku notes', () => {
  it('toggles and sorts pencil marks without mutating existing notes', () => {
    const notes = Array.from({ length: 81 }, () => [] as string[])

    const withSeven = toggleNote(notes, 2, '7')
    const withTwo = toggleNote(withSeven, 2, '2')
    const withoutSeven = toggleNote(withTwo, 2, '7')

    expect(notes[2]).toEqual([])
    expect(withTwo[2]).toEqual(['2', '7'])
    expect(withoutSeven[2]).toEqual(['2'])
  })
})

describe('random hints', () => {
  it('selects across all unresolved playable cells using injected randomness', () => {
    const entries = solution.split('')
    entries[2] = ''
    entries[3] = '1'
    entries[5] = ''

    expect(pickRandomHintTarget(puzzle, solution, entries, () => 0)).toBe(2)
    expect(pickRandomHintTarget(puzzle, solution, entries, () => 0.5)).toBe(3)
    expect(pickRandomHintTarget(puzzle, solution, entries, () => 0.999)).toBe(5)
  })

  it('returns no target when every playable cell is solved', () => {
    expect(
      pickRandomHintTarget(puzzle, solution, solution.split('')),
    ).toBeNull()
  })
})

describe('completed digits', () => {
  it('is complete only when every solution position for a digit is filled correctly', () => {
    const entries = emptyEntries(puzzle)
    solution.split('').forEach((value, index) => {
      if (value === '4') entries[index] = value
    })

    expect(isDigitComplete(solution, entries, '4')).toBe(true)
    expect(isDigitComplete(solution, entries, '5')).toBe(false)
  })

  it('does not count duplicate guesses toward digit completion', () => {
    const entries = emptyEntries(puzzle).map((value) => value || '4')
    const missingFour = [...solution].findIndex(
      (value, index) => value === '4' && puzzle[index] === '0',
    )
    entries[missingFour] = ''

    expect(entries.filter((value) => value === '4').length).toBeGreaterThan(9)
    expect(isDigitComplete(solution, entries, '4')).toBe(false)
  })
})

describe('curated Sudoku puzzle validation', () => {
  it.each(sudokuCatalog)(
    '$difficulty puzzle has one valid solution',
    ({ puzzle: catalogPuzzle, solution: catalogSolution }) => {
      expect(validateSudokuPuzzle(catalogPuzzle, catalogSolution)).toEqual({
        isValid: true,
        solutionCount: 1,
        issues: [],
      })
    },
  )

  it('rejects conflicting provided clues', () => {
    const conflictingPuzzle = `55${puzzle.slice(2)}`

    const result = validateSudokuPuzzle(conflictingPuzzle, solution)

    expect(result.isValid).toBe(false)
    expect(result.solutionCount).toBe(0)
    expect(result.issues).toContain('Puzzle clues conflict with Sudoku rules.')
  })

  it('rejects a provided solution that disagrees with a clue', () => {
    const mismatchedSolution = `1${solution.slice(1)}`

    const result = validateSudokuPuzzle(puzzle, mismatchedSolution)

    expect(result.isValid).toBe(false)
    expect(result.issues).toContain(
      'Provided solution does not match every puzzle clue.',
    )
  })

  it('identifies puzzles with more than one answer', () => {
    const result = validateSudokuPuzzle('0'.repeat(81), solution)

    expect(result.isValid).toBe(false)
    expect(result.solutionCount).toBe(2)
    expect(result.issues).toContain('Puzzle has more than one solution.')
  })
})
