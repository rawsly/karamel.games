export type Difficulty = 'Easy' | 'Medium' | 'Hard'

export type DailySudoku = Readonly<{
  dateKey: string
  difficulty: Difficulty
  puzzle: string
  solution: string
}>

export const sudokuCatalog = [
  {
    difficulty: 'Easy' as const,
    puzzle:
      '530070000600195000098000060800060003400803001700020006060000280000419005000080079',
    solution:
      '534678912672195348198342567859761423426853791713924856961537284287419635345286179',
  },
  {
    difficulty: 'Medium' as const,
    puzzle:
      '000260701680070090190004500820100040004602900050003028009300074040050036703018000',
    solution:
      '435269781682571493197834562826195347374682915951743628519326874248957136763418259',
  },
  {
    difficulty: 'Hard' as const,
    puzzle:
      '000000907000420180000705026100904000050000040000507009920108000034059000507000000',
    solution:
      '462831957795426183381795426173984265659312748248567319926178534834259671517643892',
  },
] as const

export function localDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function hashDate(value: string) {
  return [...value].reduce(
    (hash, character) => (hash * 31 + character.charCodeAt(0)) >>> 0,
    7,
  )
}

export function getDailySudoku(date = new Date()): DailySudoku {
  const dateKey = localDateKey(date)
  return {
    dateKey,
    ...sudokuCatalog[hashDate(dateKey) % sudokuCatalog.length],
  }
}

export function emptyEntries(puzzle: string) {
  return puzzle.split('').map((value) => (value === '0' ? '' : value))
}

export function completionPercent(
  puzzle: string,
  solution: string,
  entries: readonly string[],
) {
  const playable = puzzle.split('').filter((value) => value === '0').length
  const correct = entries.filter(
    (value, index) => puzzle[index] === '0' && value === solution[index],
  ).length
  return playable === 0 ? 100 : Math.round((correct / playable) * 100)
}

export function hasConflict(entries: readonly string[], index: number) {
  const value = entries[index]
  if (!value) return false

  const row = Math.floor(index / 9)
  const column = index % 9
  const boxRow = Math.floor(row / 3) * 3
  const boxColumn = Math.floor(column / 3) * 3

  return entries.some((peerValue, peerIndex) => {
    if (peerIndex === index || peerValue !== value) return false
    const peerRow = Math.floor(peerIndex / 9)
    const peerColumn = peerIndex % 9
    return (
      peerRow === row ||
      peerColumn === column ||
      (peerRow >= boxRow &&
        peerRow < boxRow + 3 &&
        peerColumn >= boxColumn &&
        peerColumn < boxColumn + 3)
    )
  })
}

export function toggleNote(
  notes: readonly (readonly string[])[],
  index: number,
  value: string,
) {
  return notes.map((cellNotes, cellIndex) => {
    if (cellIndex !== index) return [...cellNotes]
    return cellNotes.includes(value)
      ? cellNotes.filter((note) => note !== value)
      : [...cellNotes, value].sort()
  })
}

export function pickRandomHintTarget(
  puzzle: string,
  solution: string,
  entries: readonly string[],
  random: () => number = Math.random,
) {
  const candidates = entries.flatMap((value, index) =>
    puzzle[index] === '0' && value !== solution[index] ? [index] : [],
  )
  if (candidates.length === 0) return null
  const randomIndex = Math.min(
    Math.floor(random() * candidates.length),
    candidates.length - 1,
  )
  return candidates[randomIndex]
}

export function isDigitComplete(
  solution: string,
  entries: readonly string[],
  digit: string,
) {
  return [...solution].every(
    (solutionValue, index) =>
      solutionValue !== digit || entries[index] === digit,
  )
}

export type SudokuValidation = Readonly<{
  isValid: boolean
  solutionCount: number
  issues: string[]
}>

function unitsAreValid(values: readonly string[]) {
  const expected = '123456789'
  const units: string[][] = []

  for (let row = 0; row < 9; row += 1) {
    units.push(values.slice(row * 9, row * 9 + 9))
  }
  for (let column = 0; column < 9; column += 1) {
    units.push(Array.from({ length: 9 }, (_, row) => values[row * 9 + column]))
  }
  for (let boxRow = 0; boxRow < 3; boxRow += 1) {
    for (let boxColumn = 0; boxColumn < 3; boxColumn += 1) {
      units.push(
        Array.from({ length: 9 }, (_, offset) => {
          const row = boxRow * 3 + Math.floor(offset / 3)
          const column = boxColumn * 3 + (offset % 3)
          return values[row * 9 + column]
        }),
      )
    }
  }

  return units.every((unit) => [...unit].sort().join('') === expected)
}

function countSolutions(puzzle: string) {
  const board = [...puzzle].map(Number)
  let solutionCount = 0

  function candidatesAt(index: number) {
    const row = Math.floor(index / 9)
    const column = index % 9
    const boxRow = Math.floor(row / 3) * 3
    const boxColumn = Math.floor(column / 3) * 3
    const used = new Set<number>()

    for (let offset = 0; offset < 9; offset += 1) {
      used.add(board[row * 9 + offset])
      used.add(board[offset * 9 + column])
      const peerRow = boxRow + Math.floor(offset / 3)
      const peerColumn = boxColumn + (offset % 3)
      used.add(board[peerRow * 9 + peerColumn])
    }
    return Array.from({ length: 9 }, (_, value) => value + 1).filter(
      (value) => !used.has(value),
    )
  }

  function search() {
    if (solutionCount >= 2) return
    let target = -1
    let targetCandidates: number[] = []

    for (let index = 0; index < board.length; index += 1) {
      if (board[index] !== 0) continue
      const candidates = candidatesAt(index)
      if (candidates.length === 0) return
      if (target === -1 || candidates.length < targetCandidates.length) {
        target = index
        targetCandidates = candidates
        if (candidates.length === 1) break
      }
    }

    if (target === -1) {
      solutionCount += 1
      return
    }
    for (const candidate of targetCandidates) {
      board[target] = candidate
      search()
      board[target] = 0
      if (solutionCount >= 2) return
    }
  }

  search()
  return solutionCount
}

export function validateSudokuPuzzle(
  puzzle: string,
  solution: string,
): SudokuValidation {
  const issues: string[] = []
  if (puzzle.length !== 81 || !/^[0-9]{81}$/.test(puzzle)) {
    issues.push('Puzzle must contain exactly 81 digits from 0 to 9.')
  }
  if (solution.length !== 81 || !/^[1-9]{81}$/.test(solution)) {
    issues.push('Provided solution must contain exactly 81 digits from 1 to 9.')
  }
  if (issues.length > 0) return { isValid: false, solutionCount: 0, issues }

  const puzzleEntries = emptyEntries(puzzle)
  const cluesConflict = puzzleEntries.some(
    (value, index) => value !== '' && hasConflict(puzzleEntries, index),
  )
  if (cluesConflict) issues.push('Puzzle clues conflict with Sudoku rules.')
  if (!unitsAreValid([...solution])) {
    issues.push('Provided solution is not a complete valid Sudoku.')
  }
  const solutionMatchesClues = [...puzzle].every(
    (value, index) => value === '0' || value === solution[index],
  )
  if (!solutionMatchesClues) {
    issues.push('Provided solution does not match every puzzle clue.')
  }

  const solutionCount = cluesConflict ? 0 : countSolutions(puzzle)
  if (solutionCount === 0) issues.push('Puzzle has no solution.')
  if (solutionCount > 1) issues.push('Puzzle has more than one solution.')

  return {
    isValid: issues.length === 0 && solutionCount === 1,
    solutionCount,
    issues,
  }
}
