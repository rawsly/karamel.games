import { expect, it } from 'vitest'
import type { DrawingState } from '../../../server/drawingGame'
import { drawingSoundEvents } from './drawingSounds'
const state = (
  messages: DrawingState['messages'],
  phase: DrawingState['phase'] = 'drawing',
) => ({ messages, phase, round: 1 }) as DrawingState
it('distinguishes new guesses, correct answers and fresh rounds without replaying joined history', () => {
  const before = state([{ id: 1, name: 'A', text: 'guess', correct: false }])
  const after = state([
    { id: 1, name: 'A', text: 'guess', correct: false },
    { id: 2, name: 'B', text: '', correct: true },
  ])
  expect(drawingSoundEvents(null, after)).toEqual([])
  expect(drawingSoundEvents(before, after)).toEqual(['correct'])
  expect(drawingSoundEvents(after, after)).toEqual([])
  expect(drawingSoundEvents(state([], 'choosing'), state([]))).toEqual([
    'round',
  ])
  expect(
    drawingSoundEvents(
      state([{ id: 44, name: 'A', text: 'x', correct: false }]),
      state([{ id: 45, name: 'A', text: 'y', correct: false }]),
    ),
  ).toEqual(['guess'])
})
