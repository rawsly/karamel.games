import { expect, it } from 'vitest'
import { outlineEnd, attachedStart } from './arrowOutline'

it('starts an attached tail at the outgoing player outline', () => {
  expect(
    attachedStart(
      { start: { x: 25, y: 50 }, end: { x: 75, y: 50 }, startPlayer: 'home-2' },
      { width: 400, height: 600, diameters: { 'home-2': 44 } },
    ),
  ).toEqual({ x: 30.5, y: 50 })
})

it('stops at the incoming outline in screen coordinates', () => {
  expect(
    outlineEnd({ x: 0, y: 50 }, { x: 50, y: 50 }, 44, {
      width: 400,
      height: 600,
    }),
  ).toEqual({ x: 44.5, y: 50 })
  expect(
    outlineEnd({ x: 50, y: 0 }, { x: 50, y: 50 }, 32, {
      width: 400,
      height: 800,
    }),
  ).toEqual({ x: 50, y: 48 })
  expect(
    outlineEnd({ x: 50, y: 50 }, { x: 50, y: 50 }, 44, {
      width: 400,
      height: 600,
    }),
  ).toEqual({ x: 50, y: 50 })
})
