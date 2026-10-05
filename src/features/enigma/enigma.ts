export const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const rotors = {
  I: { wiring: 'EKMFLGDQVZNTOWYHXUSPAIBRCJ', notch: 'Q' },
  II: { wiring: 'AJDKSIRUXBLHWTMCQGZNPYFVOE', notch: 'E' },
  III: { wiring: 'BDFHJLCPRTXVZNYEIWGAKMUSQO', notch: 'V' },
  IV: { wiring: 'ESOVPZJAYQUIRHXLNFTGKDCMWB', notch: 'J' },
  V: { wiring: 'VZBRGITYUPSDNHLXAWMJQOFECK', notch: 'Z' },
} as const
export type Rotor = keyof typeof rotors
export type Setup = {
  rotors: readonly [Rotor, Rotor, Rotor]
  rings: string
  positions: string
  plugboard: string
}
export const defaultSetup: Setup = {
  rotors: ['I', 'II', 'III'],
  rings: 'AAA',
  positions: 'AAA',
  plugboard: '',
}
const mod = (n: number) => ((n % 26) + 26) % 26

export function transformMessage(message: string, setup: Setup) {
  if (
    new Set(setup.rotors).size !== 3 ||
    setup.rotors.some((r) => !rotors[r]) ||
    !/^[A-Z]{3}$/.test(setup.rings) ||
    !/^[A-Z]{3}$/.test(setup.positions)
  )
    throw new Error('settings')
  const pairs = setup.plugboard
    .trim()
    .toUpperCase()
    .split(/\s+/)
    .filter(Boolean)
  const used = pairs.join('')
  if (
    pairs.length > 10 ||
    pairs.some((p) => !/^[A-Z]{2}$/.test(p)) ||
    new Set(used).size !== used.length
  )
    throw new Error('plugboard')
  const plugs = [...alphabet]
  for (const [a, b] of pairs) {
    plugs[alphabet.indexOf(a)] = b
    plugs[alphabet.indexOf(b)] = a
  }
  if (/[^\x20-\x7E\n\r\tçğıöşüÇĞİÖŞÜ]/.test(message)) throw new Error('message')
  const normalized = message
    .replace(
      /[çğıöşüÇĞİÖŞÜı]/g,
      (c) =>
        ({
          ç: 'C',
          ğ: 'G',
          ı: 'I',
          i: 'I',
          ö: 'O',
          ş: 'S',
          ü: 'U',
          Ç: 'C',
          Ğ: 'G',
          İ: 'I',
          Ö: 'O',
          Ş: 'S',
          Ü: 'U',
        })[c] ?? c,
    )
    .toUpperCase()
  if (
    /[^A-Z\x20-\x40\x5B-\x60\x7B-\x7E\n\r\t]/.test(normalized) ||
    message.length > 2000
  )
    throw new Error('message')
  const positions = [...setup.positions].map((c) => alphabet.indexOf(c))
  const rings = [...setup.rings].map((c) => alphabet.indexOf(c))
  const selected = setup.rotors.map((r) => rotors[r])
  let lamp = ''
  const text = [...normalized]
    .map((c) => {
      if (!alphabet.includes(c)) return c
      const middleNotch = alphabet[positions[1]] === selected[1].notch
      const rightNotch = alphabet[positions[2]] === selected[2].notch
      if (middleNotch) positions[0] = mod(positions[0] + 1)
      if (middleNotch || rightNotch) positions[1] = mod(positions[1] + 1)
      positions[2] = mod(positions[2] + 1)
      let value = alphabet.indexOf(plugs[alphabet.indexOf(c)])
      for (const i of [2, 1, 0])
        value = mod(
          alphabet.indexOf(
            selected[i].wiring[mod(value + positions[i] - rings[i])],
          ) -
            positions[i] +
            rings[i],
        )
      value = alphabet.indexOf('YRUHQSLDPXNGOKMIEBFZCWVJAT'[value])
      for (const i of [0, 1, 2])
        value = mod(
          selected[i].wiring.indexOf(
            alphabet[mod(value + positions[i] - rings[i])],
          ) -
            positions[i] +
            rings[i],
        )
      lamp = plugs[value]
      return lamp
    })
    .join('')
  return {
    text,
    normalized,
    positions: positions.map((p) => alphabet[p]).join(''),
    lamp,
  }
}
