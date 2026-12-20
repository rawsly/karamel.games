import type { CSSProperties } from 'react'
const palette = [
  '#ac3040',
  '#3058a1',
  '#7441a5',
  '#20704e',
  '#ac4818',
  '#aa306e',
  '#006a76',
  '#88600c',
  '#494786',
]
export function ticketColor(
  slot: number,
): CSSProperties & { '--ticket-color': string } {
  return { '--ticket-color': palette[slot % palette.length] }
}
