import { describe, expect, it } from 'vitest'
import { defaultSetup } from './enigma'
import {
  canonicalSetup,
  changeRotor,
  turnLetter,
  connectPlug,
} from './machineSettings'

describe('machine settings', () => {
  it('canonicalizes cable direction and order without changing other settings', () => {
    expect(canonicalSetup({ ...defaultSetup, plugboard: 'BA DC' })).toBe(
      canonicalSetup({ ...defaultSetup, plugboard: 'CD AB' }),
    )
    expect(canonicalSetup({ ...defaultSetup, positions: 'AAB' })).not.toBe(
      canonicalSetup(defaultSetup),
    )
    expect(canonicalSetup({ ...defaultSetup, rings: 'AAB' })).not.toBe(
      canonicalSetup(defaultSetup),
    )
  })
  it('swaps occupied rotor cartridges and wraps letter wheels', () => {
    expect(changeRotor(defaultSetup, 0).rotors).toEqual(['II', 'I', 'III'])
    expect(turnLetter('AAZ', 2, 1)).toBe('AAA')
    expect(turnLetter('AAA', 0, -1)).toBe('ZAA')
  })
  it('adds and removes cables with ten-pair limit', () => {
    expect(connectPlug('', 'B', 'A')).toBe('AB')
    expect(connectPlug('AB CD', 'A', 'E')).toBe('CD')
    expect(connectPlug('AB', 'C', 'D')).toBe('AB CD')
    expect(connectPlug('AB', 'C', 'C')).toBe('AB')
    expect(connectPlug('AB CD EF GH IJ KL MN OP QR ST', 'U', 'V')).toBe(
      'AB CD EF GH IJ KL MN OP QR ST',
    )
  })
})
