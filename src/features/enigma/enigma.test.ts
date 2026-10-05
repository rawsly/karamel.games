import { describe, expect, it } from 'vitest'
import { defaultSetup, transformMessage } from './enigma'

describe('Enigma I', () => {
  it('matches historical reference vectors', () => {
    expect(transformMessage('AAAAA', defaultSetup).text).toBe('BDZGO')
    expect(transformMessage('HELLOWORLD', defaultSetup).text).toBe('ILBDAAMTAZ')
  })
  it('decrypts with identical nondefault settings', () => {
    const setup = {
      ...defaultSetup,
      rotors: ['V', 'III', 'II'] as const,
      rings: 'BDF',
      positions: 'KQZ',
      plugboard: 'AZ BY CX DW EV',
    }
    const cipher = transformMessage('MEET AT NINE!', setup).text
    expect(transformMessage(cipher, setup).text).toBe('MEET AT NINE!')
    expect(transformMessage(cipher, defaultSetup).text).not.toBe(
      'MEET AT NINE!',
    )
  })
  it('double steps the middle rotor before encoding', () => {
    const setup = { ...defaultSetup, positions: 'ADU' }
    expect(transformMessage('A', setup).positions).toBe('ADV')
    expect(transformMessage('AA', setup).positions).toBe('AEW')
    expect(transformMessage('AAA', setup).positions).toBe('BFX')
  })
  it('normalizes Turkish letters and preserves separators without stepping', () => {
    expect(transformMessage('çğıöşü 123!', defaultSetup).normalized).toBe(
      'CGIOSU 123!',
    )
    expect(transformMessage('A A!', defaultSetup).positions).toBe('AAC')
    expect(() => transformMessage('你好', defaultSetup)).toThrow()
    expect(() => transformMessage('ß', defaultSetup)).toThrow()
  })
  it('rejects ambiguous and malformed settings', () => {
    for (const plugboard of [
      'AA',
      'AB AC',
      'ABC',
      'AB CD EF GH IJ KL MN OP QR ST UV',
    ]) {
      expect(() =>
        transformMessage('A', { ...defaultSetup, plugboard }),
      ).toThrow()
    }
    expect(() =>
      transformMessage('A', { ...defaultSetup, rotors: ['I', 'I', 'III'] }),
    ).toThrow()
    expect(() =>
      transformMessage('A', { ...defaultSetup, rings: 'AA' }),
    ).toThrow()
  })
})
