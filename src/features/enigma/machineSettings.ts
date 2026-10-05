import { alphabet, transformMessage, type Rotor, type Setup } from './enigma'

export function canonicalSetup(setup: Setup) {
  transformMessage('', setup)
  const pairs = setup.plugboard
    .trim()
    .toUpperCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => [...p].sort().join(''))
    .sort()
  return JSON.stringify([
    'enigma-room-v1',
    'B',
    ...setup.rotors,
    setup.rings,
    setup.positions,
    pairs,
  ])
}
export async function roomIdentifier(setup: Setup) {
  const bytes = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(canonicalSetup(setup)),
  )
  return [...new Uint8Array(bytes)]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}
export function turnLetter(value: string, index: number, direction: number) {
  const letters = [...value]
  letters[index] =
    alphabet[(alphabet.indexOf(letters[index]) + direction + 26) % 26]
  return letters.join('')
}
export function changeRotor(setup: Setup, index: number): Setup {
  const available: Rotor[] = ['I', 'II', 'III', 'IV', 'V']
  const rotors = [...setup.rotors] as [Rotor, Rotor, Rotor]
  const next =
    available[(available.indexOf(rotors[index]) + 1) % available.length]
  const occupied = rotors.indexOf(next)
  if (occupied >= 0) rotors[occupied] = rotors[index]
  rotors[index] = next
  return { ...setup, rotors }
}
export function connectPlug(value: string, a: string, b: string) {
  const pairs = value.split(' ').filter(Boolean)
  if (pairs.some((p) => p.includes(a)))
    return pairs.filter((p) => !p.includes(a)).join(' ')
  if (a === b || pairs.some((p) => p.includes(b)) || pairs.length >= 10)
    return value
  return [...pairs, [a, b].sort().join('')].sort().join(' ')
}
