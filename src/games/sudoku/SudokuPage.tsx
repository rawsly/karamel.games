import { useEffect, useMemo, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'

import { logger } from '../../platform/browserLogger'
import { Karamel } from '../../ui/Karamel'
import {
  completionPercent,
  emptyEntries,
  getDailySudoku,
  hasConflict,
  isDigitComplete,
  pickRandomHintTarget,
  toggleNote,
} from './sudoku'

const focusRing =
  'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-300 focus-visible:ring-offset-2'
const cellFocusRing =
  'focus-visible:z-10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-violet'
type SavedGame = {
  entries: string[]
  notes: string[][]
  hintsLeft: number
  completed: boolean
}

function emptyNotes() {
  return Array.from({ length: 81 }, () => [] as string[])
}

function loadGame(key: string, puzzle: string): SavedGame {
  const fallback = {
    entries: emptyEntries(puzzle),
    notes: emptyNotes(),
    hintsLeft: 3,
    completed: false,
  }
  try {
    const parsed = JSON.parse(
      localStorage.getItem(key) ?? '',
    ) as Partial<SavedGame>
    if (!Array.isArray(parsed.entries) || parsed.entries.length !== 81)
      return fallback
    return {
      entries: parsed.entries.map((value) =>
        typeof value === 'string' && /^[1-9]?$/.test(value) ? value : '',
      ),
      notes:
        Array.isArray(parsed.notes) && parsed.notes.length === 81
          ? parsed.notes.map((cellNotes) =>
              Array.isArray(cellNotes)
                ? [...new Set(cellNotes.filter((note) => /^[1-9]$/.test(note)))]
                : [],
            )
          : emptyNotes(),
      hintsLeft: typeof parsed.hintsLeft === 'number' ? parsed.hintsLeft : 3,
      completed: parsed.completed === true,
    }
  } catch {
    return fallback
  }
}

const moods = [
  { at: 0, label: 'Curious', message: 'Ready for a crunchy number snack.' },
  { at: 25, label: 'Purring', message: 'A quarter complete! Delicious.' },
  { at: 50, label: 'Bouncy', message: 'Halfway! Maximum wiggle activated.' },
  { at: 75, label: 'Zooming', message: 'So close! Here come the zoomies.' },
  { at: 100, label: 'Overjoyed', message: 'Perfect puzzle. Perfect snacks.' },
] as const

export function SudokuPage() {
  const daily = useMemo(() => getDailySudoku(), [])
  const storageKey = `karamel-sudoku-${daily.dateKey}`
  const [saved] = useState(() => loadGame(storageKey, daily.puzzle))
  const [entries, setEntries] = useState(saved.entries)
  const [notes, setNotes] = useState(saved.notes)
  const [hintsLeft, setHintsLeft] = useState(saved.hintsLeft)
  const [completed, setCompleted] = useState(saved.completed)
  const [selected, setSelected] = useState<number | null>(null)
  const [hintFed, setHintFed] = useState(false)
  const [notesMode, setNotesMode] = useState(false)
  const [confirmingClear, setConfirmingClear] = useState(false)
  const [snackPop, setSnackPop] = useState(0)
  const progress = completionPercent(daily.puzzle, daily.solution, entries)
  const mood =
    [...moods].reverse().find((item) => progress >= item.at) ?? moods[0]

  useEffect(() => {
    localStorage.setItem(
      storageKey,
      JSON.stringify({ entries, notes, hintsLeft, completed }),
    )
  }, [completed, entries, hintsLeft, notes, storageKey])

  useEffect(() => {
    function handleGlobalSpace(event: globalThis.KeyboardEvent) {
      if (
        completed ||
        confirmingClear ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        (event.key !== ' ' && event.code !== 'Space')
      )
        return
      const target = event.target
      if (
        target instanceof HTMLElement &&
        (target.matches('input, textarea, select') || target.isContentEditable)
      )
        return

      event.preventDefault()
      setNotesMode((enabled) => !enabled)
    }

    window.addEventListener('keydown', handleGlobalSpace)
    return () => window.removeEventListener('keydown', handleGlobalSpace)
  }, [completed, confirmingClear])
  function finishGame() {
    if (completed) return
    setCompleted(true)
    const key = `karamel-sudoku-finishes-${daily.dateKey}`
    localStorage.setItem(
      key,
      String(Number(localStorage.getItem(key) ?? '0') + 1),
    )
    logger.info('sudoku_completed', {
      date: daily.dateKey,
      difficulty: daily.difficulty,
    })
  }

  function updateEntries(nextEntries: string[]) {
    setEntries(nextEntries)
    if (completionPercent(daily.puzzle, daily.solution, nextEntries) === 100) {
      finishGame()
    }
  }

  function enterNumber(value: string) {
    if (selected === null || daily.puzzle[selected] !== '0' || completed) return
    if (notesMode && value !== '') {
      setNotes((currentNotes) => toggleNote(currentNotes, selected, value))
      return
    }
    updateEntries(
      entries.map((entry, index) => (index === selected ? value : entry)),
    )
    setNotes((currentNotes) =>
      currentNotes.map((cellNotes, index) =>
        index === selected ? [] : cellNotes,
      ),
    )
    setSnackPop((count) => count + 1)
  }

  function useHint() {
    if (!hintFed) {
      setHintFed(true)
      setSnackPop((count) => count + 1)
      return
    }
    const target = pickRandomHintTarget(daily.puzzle, daily.solution, entries)
    if (target === null || hintsLeft === 0) return
    updateEntries(
      entries.map((entry, index) =>
        index === target ? daily.solution[index] : entry,
      ),
    )
    setSelected(target)
    setNotes((currentNotes) =>
      currentNotes.map((cellNotes, index) =>
        index === target ? [] : cellNotes,
      ),
    )
    setHintsLeft((count) => count - 1)
    setHintFed(false)
  }

  function handleKeyboardShortcut(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const target = event.target as HTMLElement
    if (target.matches('input, textarea, select') || target.isContentEditable)
      return

    if (/^[1-9]$/.test(event.key)) {
      event.preventDefault()
      enterNumber(event.key)
      return
    }
    if (event.key.toLowerCase() === 'c') {
      event.preventDefault()
      enterNumber('')
    }
  }

  function clearBoard() {
    setEntries(emptyEntries(daily.puzzle))
    setNotes(emptyNotes())
    setSelected(null)
    setNotesMode(false)
    setHintFed(false)
    setConfirmingClear(false)
  }

  const selectedValue = selected === null ? '' : entries[selected]
  const localFinishes = Number(
    localStorage.getItem(`karamel-sudoku-finishes-${daily.dateKey}`) ?? '0',
  )
  return (
    <main
      className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8 sm:py-12"
      onKeyDown={handleKeyboardShortcut}
    >
      <Link
        to="/"
        className={`${focusRing} inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-black text-ink`}
      >
        <span aria-hidden="true">←</span> Back to the arcade
      </Link>
      <div className="mt-4 grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="rounded-[2rem] border-2 border-ink bg-white p-4 shadow-[6px_7px_0_#2d1b29] sm:p-7">
          <div>
            <span className="inline-flex rounded-full border-2 border-ink bg-lemon px-3 py-1 text-xs font-black tracking-[0.15em] uppercase">
              Game 002 · Daily
            </span>
            <h1 className="mt-4 font-display text-4xl font-black tracking-tight text-ink sm:text-6xl">
              Karamel Sudoku
            </h1>
            <p className="mt-2 font-bold text-ink/65">
              {daily.dateKey} · {daily.difficulty} · A fresh puzzle every day
            </p>
          </div>
          <div
            className="mt-7 grid aspect-square w-full max-w-[42rem] grid-cols-9 grid-rows-[repeat(9,minmax(0,1fr))] overflow-hidden rounded-xl border-[3px] border-ink bg-ink"
            role="grid"
            aria-label="Daily Sudoku board"
          >
            {entries.map((value, index) => {
              const row = Math.floor(index / 9),
                column = index % 9,
                fixed = daily.puzzle[index] !== '0'
              const wrong = !fixed && hasConflict(entries, index)
              const related = selectedValue !== '' && value === selectedValue
              const cellNotes = notes[index]
              const cellDescription = value
                ? `, ${value}`
                : cellNotes.length > 0
                  ? `, empty, notes ${cellNotes.join(' ')}`
                  : ', empty'
              return (
                <button
                  key={index}
                  type="button"
                  role="gridcell"
                  aria-label={`Row ${row + 1}, column ${column + 1}${cellDescription}${wrong ? ', conflicting' : ''}${related && selected !== index ? ', matching selected number' : ''}`}
                  aria-selected={selected === index}
                  aria-readonly={fixed}
                  disabled={completed}
                  onClick={() => setSelected(index)}
                  className={`${cellFocusRing} grid min-h-0 min-w-0 place-items-center overflow-hidden border-ink text-lg font-black sm:text-2xl ${column % 3 === 2 && column !== 8 ? 'border-r-[3px]' : 'border-r'} ${row % 3 === 2 && row !== 8 ? 'border-b-[3px]' : 'border-b'} ${selected === index ? 'bg-lemon text-violet' : wrong ? 'bg-[#ffd5d5] text-[#a2293b]' : related ? 'bg-violet-soft text-violet' : fixed ? 'bg-cream text-ink' : 'bg-white text-violet'} disabled:cursor-default`}
                >
                  {value || cellNotes.length === 0 ? (
                    value
                  ) : (
                    <span className="grid h-full min-h-0 w-full grid-cols-3 grid-rows-3 overflow-hidden p-0.5 text-[0.48rem] leading-none font-bold text-ink/55 sm:p-1 sm:text-xs">
                      {Array.from({ length: 9 }, (_, noteIndex) => {
                        const note = String(noteIndex + 1)
                        return (
                          <span key={note}>
                            {cellNotes.includes(note) ? note : ''}
                          </span>
                        )
                      })}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
          <div
            className="mt-5 grid max-w-[42rem] grid-cols-10 gap-1.5 sm:gap-2"
            aria-label="Number pad"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => {
              const digit = String(number)
              return isDigitComplete(daily.solution, entries, digit) ? (
                <span
                  key={number}
                  aria-hidden="true"
                  className="aspect-square"
                />
              ) : (
                <button
                  key={number}
                  type="button"
                  onClick={() => enterNumber(digit)}
                  disabled={
                    selected === null ||
                    daily.puzzle[selected] !== '0' ||
                    completed
                  }
                  className={`${focusRing} aspect-square rounded-xl border-2 border-ink bg-white text-lg font-black shadow-[2px_2px_0_#2d1b29] transition hover:-translate-y-0.5 disabled:opacity-40 motion-reduce:transform-none`}
                >
                  {number}
                </button>
              )
            })}
            <button
              type="button"
              aria-label="Erase square"
              onClick={() => enterNumber('')}
              disabled={
                selected === null || daily.puzzle[selected] !== '0' || completed
              }
              className={`${focusRing} aspect-square rounded-xl border-2 border-ink bg-violet-soft font-black shadow-[2px_2px_0_#2d1b29] disabled:opacity-40`}
            >
              ⌫
            </button>
          </div>
          <button
            type="button"
            aria-pressed={notesMode}
            onClick={() => setNotesMode((enabled) => !enabled)}
            disabled={completed}
            className={`${focusRing} mt-3 flex min-h-11 w-full max-w-[42rem] items-center justify-center rounded-full border-2 border-ink px-5 font-black shadow-[2px_2px_0_#2d1b29] transition ${notesMode ? 'bg-violet text-white' : 'bg-white text-ink'}`}
          >
            Notes mode {notesMode ? 'on' : 'off'}
          </button>
          <p
            aria-label="Keyboard shortcuts"
            className="mt-3 max-w-[42rem] text-center text-xs font-bold text-ink/65"
          >
            Keyboard: <kbd className="font-black text-ink">1–9</kbd> enter ·{' '}
            <kbd className="font-black text-ink">Space</kbd> notes ·{' '}
            <kbd className="font-black text-ink">C</kbd> clear
          </p>
        </section>
        <aside className="lg:sticky lg:top-5">
          <section className="rounded-[2rem] border-2 border-ink bg-white p-5 shadow-[5px_6px_0_#2d1b29]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-3xl font-black">{localFinishes}</p>
                <p className="text-xs font-black tracking-wide uppercase">
                  finishes on this browser
                </p>
              </div>
              <span className="rounded-full border-2 border-ink bg-lemon px-3 py-1 text-sm font-black">
                {progress}%
              </span>
            </div>
            <div
              className="mt-4 h-4 overflow-hidden rounded-full border-2 border-ink bg-white"
              aria-label={`${progress}% complete`}
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full bg-violet transition-[width] duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </section>
          <section className="relative mt-5 overflow-hidden rounded-[2rem] border-2 border-ink bg-violet-soft p-5 shadow-[6px_7px_0_#2d1b29]">
            <div
              key={snackPop}
              aria-hidden="true"
              className="absolute top-5 right-5 animate-bounce text-3xl"
            >
              🐟
            </div>
            <div
              data-testid={hintFed ? 'karamel-feeding' : undefined}
              className={`relative mx-auto w-48 transition-transform duration-500 ${hintFed ? 'animate-bounce' : ''} ${progress >= 75 ? 'scale-110 rotate-3' : progress >= 25 ? 'scale-105 -rotate-2' : ''}`}
            >
              <Karamel className="h-auto w-full" />
              {hintFed ? (
                <span
                  aria-hidden="true"
                  className="absolute right-4 bottom-10 animate-ping text-3xl motion-reduce:animate-none"
                >
                  🐟
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-center text-xs font-black tracking-[0.16em] text-violet uppercase">
              Mood: {mood.label}
            </p>
            <h2 className="mt-2 text-center font-display text-xl font-black">
              {mood.message}
            </h2>
          </section>
          <section className="mt-5 rounded-[2rem] border-2 border-ink bg-mint p-5 shadow-[5px_6px_0_#2d1b29]">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-black">
                A little help?
              </h2>
              <span className="rounded-full border-2 border-ink bg-white px-3 py-1 text-sm font-black">
                {hintsLeft} left
              </span>
            </div>
            <p className="mt-2 text-sm font-bold text-ink/70">
              Karamel knows the answer, but wisdom requires snacks.
            </p>
            <button
              type="button"
              onClick={useHint}
              disabled={hintsLeft === 0 || completed}
              className={`${focusRing} mt-4 min-h-12 w-full rounded-full border-2 border-ink bg-lemon px-4 font-black shadow-[3px_3px_0_#2d1b29] transition hover:-translate-y-0.5 disabled:opacity-50 motion-reduce:transform-none`}
            >
              {hintsLeft === 0
                ? 'No hints left today'
                : hintFed
                  ? '✨ Use hint'
                  : '🐟 Feed Karamel to unlock'}
            </button>
            {hintFed ? (
              <p role="status" className="mt-3 text-center text-sm font-black">
                Munch, munch! Snack accepted. Your hint is ready!
              </p>
            ) : null}
          </section>
          <section className="mt-8 rounded-[2rem] border-2 border-ink bg-white p-5 shadow-[5px_6px_0_#2d1b29]">
            <h2 className="font-display text-lg font-black">Board controls</h2>
            <p className="mt-1 text-sm font-bold text-ink/65">
              Need a fresh start? Karamel will ask before changing anything.
            </p>
            <button
              type="button"
              onClick={() => setConfirmingClear(true)}
              disabled={completed}
              className={`${focusRing} mt-4 min-h-11 w-full rounded-full border-2 border-ink bg-[#ffd5d5] px-5 font-black text-[#a2293b] shadow-[2px_2px_0_#2d1b29] transition hover:-translate-y-0.5 disabled:opacity-50 motion-reduce:transform-none`}
            >
              Clear board
            </button>
          </section>
        </aside>
      </div>
      {confirmingClear ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-board-title"
          onKeyDown={(event) => {
            if (event.key === 'Escape') setConfirmingClear(false)
          }}
        >
          <section className="relative w-full max-w-lg overflow-hidden rounded-[2.5rem] border-2 border-ink bg-mint p-7 text-center shadow-[9px_10px_0_#2d1b29] sm:p-9">
            <span
              aria-hidden="true"
              className="absolute top-6 right-8 animate-bounce text-4xl motion-reduce:animate-none"
            >
              🐟
            </span>
            <Karamel className="mx-auto h-40 w-40 -rotate-3" />
            <p className="text-sm font-black tracking-[0.16em] text-violet uppercase">
              Karamel double-checks everything
            </p>
            <h2
              id="clear-board-title"
              className="mt-2 font-display text-3xl font-black tracking-tight sm:text-4xl"
            >
              Clear today's board?
            </h2>
            <p className="mt-3 font-bold text-ink/70">
              Your entered numbers and notes will disappear. Original clues and
              hints will stay right where they are.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                autoFocus
                onClick={() => setConfirmingClear(false)}
                className={`${focusRing} min-h-12 rounded-full border-2 border-ink bg-white px-5 font-black shadow-[3px_3px_0_#2d1b29]`}
              >
                Keep my board
              </button>
              <button
                type="button"
                onClick={clearBoard}
                className={`${focusRing} min-h-12 rounded-full border-2 border-ink bg-[#ffd5d5] px-5 font-black text-[#a2293b] shadow-[3px_3px_0_#2d1b29]`}
              >
                Yes, clear board
              </button>
            </div>
          </section>
        </div>
      ) : null}
      {completed ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sudoku-win-title"
        >
          <section className="relative w-full max-w-lg overflow-hidden rounded-[2.5rem] border-2 border-ink bg-lemon p-7 text-center shadow-[9px_10px_0_#2d1b29] sm:p-10">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-4 flex justify-around text-3xl"
            >
              <span>✦</span>
              <span>🎉</span>
              <span>✦</span>
            </div>
            <Karamel className="mx-auto mt-5 h-52 w-52 animate-bounce" />
            <p className="text-sm font-black tracking-[0.16em] text-violet uppercase">
              Today’s puzzle complete
            </p>
            <h2
              id="sudoku-win-title"
              className="mt-2 font-display text-4xl font-black tracking-tight sm:text-5xl"
            >
              Sudoku superstar!
            </h2>
            <p className="mt-3 font-bold text-ink/70">
              Karamel is full, the grid is perfect, and your brain deserves a
              tiny parade.
            </p>
            <button
              type="button"
              onClick={() => setCompleted(false)}
              className={`${focusRing} mt-6 min-h-12 rounded-full border-2 border-ink bg-white px-6 font-black shadow-[3px_3px_0_#2d1b29]`}
            >
              Admire my finished board
            </button>
          </section>
        </div>
      ) : null}
    </main>
  )
}
