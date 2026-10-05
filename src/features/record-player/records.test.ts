// @vitest-environment node
/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { RECORDS } from './records'

it('bundles twenty distinct playable media files with source and license credits', () => {
  expect(RECORDS).toHaveLength(20)
  expect(new Set(RECORDS.map((record) => record.id)).size).toBe(20)
  for (const record of RECORDS) {
    expect(record.artist).not.toBe('')
    expect(record.source).toMatch(/^https:\/\//)
    expect(record.licenseUrl).toMatch(/^https:\/\/creativecommons.org\//)
    const bytes = readFileSync(`public${record.src}`)
    expect(bytes.length).toBeGreaterThan(10000)
    expect(
      record.src.endsWith('.ogg')
        ? bytes.subarray(0, 4).toString() === 'OggS'
        : bytes.subarray(0, 3).toString() === 'ID3' || bytes[0] === 0xff,
    ).toBe(true)
  }
})
