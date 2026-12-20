export function isRoomCode(value: unknown): value is string {
  return typeof value === 'string' && /^[a-z0-9]{8}$/.test(value)
}
export function validRoomText(text: string, maximum: number) {
  return (
    text.trim().length > 0 &&
    [...text.trim()].length <= maximum &&
    !/[\p{Cc}\p{Cf}]/u.test(text)
  )
}
