/// <reference lib="dom" />
import { expect, test } from '@playwright/test'

function audioFixture() {
  const samples = 8_000 * 8
  const buffer = Buffer.alloc(44 + samples * 2)
  buffer.write('RIFF', 0)
  buffer.writeUInt32LE(buffer.length - 8, 4)
  buffer.write('WAVEfmt ', 8)
  buffer.writeUInt32LE(16, 16)
  buffer.writeUInt16LE(1, 20)
  buffer.writeUInt16LE(1, 22)
  buffer.writeUInt32LE(8_000, 24)
  buffer.writeUInt32LE(16_000, 28)
  buffer.writeUInt16LE(2, 32)
  buffer.writeUInt16LE(16, 34)
  buffer.write('data', 36)
  buffer.writeUInt32LE(samples * 2, 40)
  for (let index = 0; index < samples; index++) {
    buffer.writeInt16LE(
      Math.round(Math.sin((index * Math.PI * 2 * 220) / 8_000) * 1_000),
      44 + index * 2,
    )
  }
  return buffer
}

test('production headers allow directory discovery and decoded external audio', async ({
  page,
}) => {
  await page.route('https://*.api.radio-browser.info/**', (route) =>
    route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify([
        {
          stationuuid: 'production-fixture',
          name: 'Production Fixture FM',
          state: 'Ankara',
          country: 'Türkiye',
          countrycode: 'TR',
          geo_lat: 39.93,
          geo_long: 32.86,
          url_resolved: 'https://audio.karamel.test/fixture.wav',
          lastcheckok: 1,
          codec: 'MP3',
          hls: 0,
        },
      ]),
      headers: { 'Access-Control-Allow-Origin': '*' },
    }),
  )
  await page.route('https://audio.karamel.test/**', (route) =>
    route.fulfill({ contentType: 'audio/wav', body: audioFixture() }),
  )
  await page.goto('/world-radio')
  const directoryAccessible = await page.evaluate(async () => {
    try {
      const response = await fetch(
        'https://all.api.radio-browser.info/json/stations/search',
      )
      return response.ok
    } catch {
      return false
    }
  })
  expect(directoryAccessible).toBe(true)
  const station = page
    .getByRole('list')
    .getByRole('button', { name: 'Play Production Fixture FM' })
  await expect(station).toBeVisible()
  await station.click()
  await expect(page.getByTestId('world-radio-host')).toHaveAttribute(
    'data-listening',
    'true',
  )
  await expect
    .poll(() =>
      page
        .locator('audio')
        .evaluate((audio: HTMLAudioElement) => audio.currentTime),
    )
    .toBeGreaterThan(0.1)
  await page.getByRole('button', { name: /stop station/i }).click()
  await expect(page.getByTestId('world-radio-host')).toHaveAttribute(
    'data-listening',
    'false',
  )
})

test('production headers permit audio even when discovery is unavailable', async ({
  page,
}) => {
  await page.route('https://*.api.radio-browser.info/**', (route) =>
    route.abort(),
  )
  await page.route('https://stream.radioparadise.com/**', (route) =>
    route.fulfill({ contentType: 'audio/wav', body: audioFixture() }),
  )
  await page.goto('/world-radio')
  await page.getByRole('button', { name: /play radio paradise/i }).click()
  await expect(page.getByTestId('world-radio-host')).toHaveAttribute(
    'data-listening',
    'true',
  )
  await expect
    .poll(() =>
      page
        .locator('audio')
        .evaluate((audio: HTMLAudioElement) => audio.currentTime),
    )
    .toBeGreaterThan(0.1)
})

test('production headers keep unrelated fetch destinations blocked', async ({
  page,
}) => {
  await page.goto('/world-radio')
  const result = await page.evaluate(async () => {
    try {
      await fetch('https://unrelated.karamel.test/private')
      return 'allowed'
    } catch {
      return 'blocked'
    }
  })
  expect(result).toBe('blocked')
})

test('offline discovery still offers the verified Swiss starter stream', async ({
  page,
}) => {
  await page.route('https://*.api.radio-browser.info/**', (route) =>
    route.abort(),
  )
  await page.route('https://stream.srg-ssr.ch/**', (route) =>
    route.fulfill({ contentType: 'audio/wav', body: audioFixture() }),
  )
  await page.goto('/world-radio')
  const station = page
    .getByRole('list')
    .getByRole('button', { name: 'Play Radio Swiss Jazz' })
  await expect(station).toBeVisible()
  await station.click()
  await expect(page.getByTestId('world-radio-host')).toHaveAttribute(
    'data-listening',
    'true',
  )
  await expect
    .poll(() =>
      page
        .locator('audio')
        .evaluate((audio: HTMLAudioElement) => audio.currentTime),
    )
    .toBeGreaterThan(0.1)
})
