// Windows-1252 mappings for byte values that differ from Latin-1.
const windows = '€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008dŽ\u008f\u0090‘’“”•–—˜™š›œ\u009džŸ'
const byte = (character: string) => {
  const code = character.codePointAt(0)!
  const index = windows.indexOf(character)
  return index >= 0 ? 128 + index : code <= 255 ? code : -1
}
/** Repair valid UTF-8 byte sequences misinterpreted as Latin-1/Windows-1252. */
export function normalizeFootballName(name: string): string {
  let value = name
  for (let pass = 0; pass < 2; pass++) {
    const characters = [...value]
    let repaired = ''
    for (let index = 0; index < characters.length; index++) {
      const first = byte(characters[index])
      const length =
        first >= 194 && first <= 223
          ? 2
          : first >= 224 && first <= 239
            ? 3
            : first >= 240 && first <= 244
              ? 4
              : 0
      const bytes = characters.slice(index, index + length).map(byte)
      if (
        length &&
        bytes.length === length &&
        bytes.slice(1).every((b) => b >= 128 && b <= 191)
      ) {
        try {
          repaired += new TextDecoder('utf-8', { fatal: true }).decode(
            new Uint8Array(bytes),
          )
          index += length - 1
          continue
        } catch {
          /* Keep invalid sequences unchanged. */
        }
      }
      repaired += characters[index]
    }
    if (repaired === value) break
    value = repaired
  }
  return value.normalize('NFC')
}
export function normalizeFootballNames(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(normalizeFootballNames)
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        key === 'name' && typeof item === 'string'
          ? normalizeFootballName(item)
          : normalizeFootballNames(item),
      ]),
    )
  return value
}
