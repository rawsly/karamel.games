/// <reference lib="dom" />
import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { RECORDS } from '../src/features/record-player/records.ts'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('karamel.games.language', 'en'),
  )
})

test('shows the homepage turntable on desktop and mobile', async ({
  page,
}, testInfo) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    const card = page.getByRole('link', { name: /The record room/ })
    await expect(
      card.getByTestId('record-player-card-illustration'),
    ).toBeVisible()
    await card.screenshot({
      path: testInfo.outputPath(`turntable-${width}.png`),
    })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width)
    await card.click()
    await expect(page).toHaveURL(/\/record-player$/)
  }
})

test('toggles shuffle and loop while preserving listening history', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Math.random = () => 0.99
  })
  await page.goto('/record-player')
  await page
    .getByRole('button', { name: 'Open The Entertainer', exact: true })
    .click()
  const shuffle = page.getByRole('button', {
    name: 'Shuffle records',
    exact: true,
  })
  const loop = page.getByRole('button', { name: 'Loop record', exact: true })
  await shuffle.click()
  await expect(shuffle).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Next record', exact: true }).click()
  await expect(
    page
      .getByRole('dialog')
      .getByRole('heading', { name: 'Off to Osaka', exact: true }),
  ).toBeVisible()
  await page
    .getByRole('button', { name: 'Previous record', exact: true })
    .click()
  await loop.click()
  await expect(loop).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('audio')).toHaveJSProperty('loop', true)
  await page
    .locator('audio')
    .evaluate((audio) => audio.dispatchEvent(new Event('ended')))
  await expect(
    page
      .getByRole('dialog')
      .getByRole('heading', { name: 'The Entertainer', exact: true }),
  ).toBeVisible()
  await loop.click()
  await page
    .locator('audio')
    .evaluate((audio) => audio.dispatchEvent(new Event('ended')))
  await expect(
    page
      .getByRole('dialog')
      .getByRole('heading', { name: 'Off to Osaka', exact: true }),
  ).toBeVisible()
})

test('centers control icons and the play button on desktop and mobile', async ({
  page,
}) => {
  await page.goto('/record-player')
  await page
    .getByRole('button', { name: 'Open The Entertainer', exact: true })
    .click()
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 })
    for (const name of [
      'Previous record',
      'Play',
      'Next record',
      'Loop record',
      'Shuffle records',
    ]) {
      const button = page.getByRole('button', { name, exact: true })
      await expect(button.locator('svg')).toHaveCount(1)
      const offset = await button.evaluate((element) => {
        const buttonBox = element.getBoundingClientRect()
        const icon = element.querySelector('svg')!.getBoundingClientRect()
        return {
          x: Math.abs(
            buttonBox.x + buttonBox.width / 2 - icon.x - icon.width / 2,
          ),
          y: Math.abs(
            buttonBox.y + buttonBox.height / 2 - icon.y - icon.height / 2,
          ),
        }
      })
      expect(offset.x).toBeLessThan(1)
      expect(offset.y).toBeLessThan(1)
    }
    const centering = await page
      .locator('.record-transport')
      .evaluate((row) => {
        const box = row.getBoundingClientRect()
        const play = row.querySelector('.record-play')!.getBoundingClientRect()
        return Math.abs(box.x + box.width / 2 - play.x - play.width / 2)
      })
    expect(centering).toBeLessThan(1)
  }
})

test('opens from home, plays all real recordings and restores gallery focus', async ({
  page,
}) => {
  test.setTimeout(60000)
  await page.goto('/')
  await page.getByRole('link', { name: /The record room/ }).click()
  await expect(
    page.getByRole('heading', { name: 'The record room', exact: true }),
  ).toBeVisible()
  await page.locator('.record-room').screenshot({
    path: 'test-results/record-gallery-desktop.png',
  })
  const record = page.getByRole('button', {
    name: 'Open The Entertainer',
    exact: true,
  })
  await record.click()
  const dialog = page.getByRole('dialog', {
    name: 'Record player',
    exact: true,
  })
  await expect(dialog).toBeVisible()
  await expect
    .poll(() =>
      page.locator('audio').evaluate((audio: HTMLAudioElement) => audio.paused),
    )
    .toBe(true)
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await expect(
    page.getByRole('button', { name: 'Pause', exact: true }),
  ).toBeVisible()
  await expect
    .poll(() =>
      page
        .locator('audio')
        .evaluate((audio: HTMLAudioElement) => audio.currentTime),
    )
    .toBeGreaterThan(0)
  await dialog.evaluate((element) => {
    element.scrollTop = 0
  })
  await page.screenshot({ path: 'test-results/record-player-desktop.png' })
  for (const title of RECORDS.slice(1).map((record) => record.title)) {
    await page
      .getByRole('button', { name: `Select ${title}`, exact: true })
      .click()
    await expect(
      dialog.getByRole('heading', { name: title, exact: true }),
    ).toBeVisible()
    await expect
      .poll(() =>
        page
          .locator('audio')
          .evaluate((audio: HTMLAudioElement) => audio.currentTime),
      )
      .toBeGreaterThan(0)
    await expect(
      page.getByRole('button', { name: 'Pause', exact: true }),
    ).toBeVisible()
  }
  await page.getByRole('slider', { name: 'Seek', exact: true }).fill('30')
  await expect
    .poll(() =>
      page
        .locator('audio')
        .evaluate((audio: HTMLAudioElement) => audio.currentTime),
    )
    .toBeGreaterThanOrEqual(30)
  await page.getByRole('button', { name: 'Loop record', exact: true }).click()
  await expect(page.locator('audio')).toHaveJSProperty('loop', true)
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await expect(record).toBeFocused()
  await expect(page.locator('audio')).toHaveCount(0)
})

test('keyboard shortcuts, searchable queue and private local playback', async ({
  page,
}) => {
  await page.goto('/record-player')
  await expect(page.getByRole('button', { name: /^Open / })).toHaveCount(20)
  await page.getByLabel('Add local audio files').setInputFiles({
    name: 'Afternoon.ogg',
    mimeType: 'audio/ogg',
    buffer: await readFile('public/audio/records/the-entertainer.ogg'),
  })
  const localRecord = page.getByRole('button', {
    name: 'Open Afternoon',
    exact: true,
  })
  await localRecord.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).not.toContainText('Enter fullscreen')
  await dialog.getByRole('heading', { name: 'Afternoon', exact: true }).click()
  await page.keyboard.press('Space')
  await expect(
    page.getByRole('button', { name: 'Pause', exact: true }),
  ).toBeVisible()
  await expect(page.locator('audio')).toHaveAttribute('src', /^blob:/)
  await page.keyboard.press('ArrowUp')
  await expect(
    page.getByRole('slider', { name: 'Volume', exact: true }),
  ).toHaveValue('0.75')
  await page.keyboard.press('ArrowLeft')
  await expect(
    dialog.getByRole('heading', { name: 'Off to Osaka', exact: true }),
  ).toBeVisible()
  await expect
    .poll(() =>
      dialog
        .getByRole('button', { name: 'Select Off to Osaka', exact: true })
        .evaluate((button) => {
          const row = button.getBoundingClientRect()
          const list = button.closest('ol')!.getBoundingClientRect()
          return row.top >= list.top && row.bottom <= list.bottom
        }),
    )
    .toBe(true)
  await page.keyboard.press('/')
  const search = dialog.getByRole('searchbox', {
    name: 'Search records',
    exact: true,
  })
  await expect(search).toBeFocused()
  await search.fill('Afternoon')
  await expect(dialog.getByRole('button', { name: /^Select / })).toHaveCount(1)
  await page.keyboard.press('ArrowLeft')
  await expect(
    dialog.getByRole('heading', { name: 'Off to Osaka', exact: true }),
  ).toBeVisible()
  await page.keyboard.press('Escape')
  await page
    .getByRole('button', { name: 'Remove Afternoon', exact: true })
    .click()
  await expect(localRecord).toHaveCount(0)
  await page.getByLabel('Add local audio files').setInputFiles({
    name: 'Afternoon.ogg',
    mimeType: 'audio/ogg',
    buffer: await readFile('public/audio/records/the-entertainer.ogg'),
  })
  await page.reload()
  await expect(localRecord).toHaveCount(0)
})

test('mobile layout, keyboard access, reduced motion and failed media retry', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/record-player')
  await page.screenshot({
    path: 'test-results/record-gallery-mobile.png',
    fullPage: true,
  })
  const record = page.getByRole('button', {
    name: 'Open The Entertainer',
    exact: true,
  })
  await record.focus()
  await page.keyboard.press('Enter')
  await expect(
    page.getByRole('button', { name: 'Back to collection', exact: true }),
  ).toBeFocused()
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await expect(
    page.getByRole('button', { name: 'Pause', exact: true }),
  ).toBeVisible()
  await expect(page.locator('.turntable .vinyl')).toHaveCSS(
    'animation-name',
    'none',
  )
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true)
  await page.getByRole('dialog').evaluate((element) => {
    element.scrollTop = 0
  })
  await page.screenshot({ path: 'test-results/record-player-mobile.png' })
  await page
    .getByRole('button', { name: 'Select I Knew a Guy', exact: true })
    .scrollIntoViewIfNeeded()
  await page.screenshot({ path: 'test-results/record-queue-mobile.png' })
  await page
    .getByRole('button', { name: 'Back to collection', exact: true })
    .click()
  await expect(record).toBeFocused()
  await page.route('**/audio/records/maple-leaf-rag.ogg', (route) =>
    route.abort(),
  )
  await page
    .getByRole('button', { name: 'Open Maple Leaf Rag', exact: true })
    .click()
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Retry playback', exact: true }),
  ).toBeVisible()
})
