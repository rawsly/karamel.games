// @vitest-environment node
import { expect, it } from 'vitest'
import { isDrawingRoomId } from './drawingSettings.ts'
import { allocateDrawingRoomId } from './drawingRoomId.ts'

it('accepts short IDs and legacy invitations, rejects malformed IDs', () => {
  for (const id of ['k7m2pa', '000000', 'a'.repeat(32)])
    expect(isDrawingRoomId(id)).toBe(true)
  for (const id of ['', 'abc', 'ABC123', 'a'.repeat(7), '../cat', null])
    expect(isDrawingRoomId(id)).toBe(false)
})
it('retries collisions and stops after bounded attempts', () => {
  const occupied = new Set(['abcdef'])
  const ids = ['abcdef', 'k7m2pa']
  expect(allocateDrawingRoomId(occupied, () => ids.shift()!)).toBe('k7m2pa')
  let attempts = 0
  expect(
    allocateDrawingRoomId(occupied, () => {
      attempts++
      return 'abcdef'
    }),
  ).toBeNull()
  expect(attempts).toBe(16)
})
it('generates short shareable IDs', () => {
  expect(allocateDrawingRoomId(new Set())).toMatch(/^[a-z0-9]{6}$/)
})
