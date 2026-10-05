import { randomInt } from 'node:crypto'

export function allocateDrawingRoomId(
  occupied: { has: (id: string) => boolean },
  generate = () =>
    randomInt(36 ** 6)
      .toString(36)
      .padStart(6, '0'),
): string | null {
  for (let attempt = 0; attempt < 16; attempt++) {
    const id = generate()
    if (!occupied.has(id)) return id
  }
  return null
}
