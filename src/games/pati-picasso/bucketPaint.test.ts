import { expect, it } from 'vitest'
import { bucketPaint } from './bucketPaint'

it('fills only the enclosed connected region and can fill the background separately', () => {
  const pixels = new Uint8ClampedArray(7 * 7 * 4)
  for (let y = 1; y <= 5; y++)
    for (let x = 1; x <= 5; x++) {
      if (x !== 1 && x !== 5 && y !== 1 && y !== 5) continue
      pixels.set([0, 0, 0, 255], (y * 7 + x) * 4)
    }
  bucketPaint(pixels, 7, 7, 3, 3, '#4d9b73')
  expect([...pixels.slice((3 * 7 + 3) * 4, (3 * 7 + 3) * 4 + 4)]).toEqual([
    77, 155, 115, 255,
  ])
  expect(pixels[3]).toBe(0)
  expect([...pixels.slice(32, 36)]).toEqual([0, 0, 0, 255])
  bucketPaint(pixels, 7, 7, 0, 0, '#497bb8')
  expect([...pixels.slice(0, 4)]).toEqual([73, 123, 184, 255])
  expect(pixels[(3 * 7 + 3) * 4]).toBe(77)
})
it('flows through gaps and covers near-white antialiasing without crossing a dark boundary', () => {
  const pixels = new Uint8ClampedArray(5 * 3 * 4)
  for (let y = 0; y < 3; y++) pixels.set([0, 0, 0, 255], (y * 5 + 2) * 4)
  pixels.set([240, 240, 240, 255], 4)
  bucketPaint(pixels, 5, 3, 0, 0, '#4d9b73')
  expect(pixels[4]).toBe(77)
  expect(pixels[3 * 4 + 3]).toBe(0)
  pixels.set([255, 255, 255, 255], (1 * 5 + 2) * 4)
  bucketPaint(pixels, 5, 3, 3, 0, '#497bb8')
  expect(pixels[(1 * 5 + 2) * 4]).toBe(73)
  expect(pixels[(1 * 5 + 3) * 4]).toBe(73)
  expect(pixels[2 * 4]).toBe(0)
})
it('handles edges, same-color fills, white erasing and an open boundary', () => {
  const pixels = new Uint8ClampedArray(3 * 3 * 4)
  bucketPaint(pixels, 3, 3, 2, 2, '#ffffff')
  expect(pixels.every((value) => value === 0)).toBe(true)
  bucketPaint(pixels, 3, 3, 2, 2, '#4d9b73')
  expect(pixels.filter((_, i) => i % 4 === 3).every((a) => a === 255)).toBe(
    true,
  )
  bucketPaint(pixels, 3, 3, 0, 0, '#ffffff')
  expect(pixels.every((value) => value === 255)).toBe(true)
  bucketPaint(pixels, 3, 3, -1, 0, '#000000')
  expect(pixels.every((value) => value === 255)).toBe(true)
})
