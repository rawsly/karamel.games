/// <reference lib="dom" />
import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('https://*.api.radio-browser.info/**', (route) =>
    route.abort(),
  )
})

test('globe exposes geographic labels and vector cat pins', async ({
  page,
}) => {
  await page.goto('/world-radio')
  await expect(page.locator('.world-radio-globe canvas')).toBeVisible()
  await expect(page.getByTestId('globe-country-labels')).toBeVisible()
  await expect
    .poll(() => page.locator('[data-country-label]:not([hidden])').count())
    .toBeGreaterThan(0)
  await expect
    .poll(() => page.locator('[data-station-pin]:not([hidden])').count())
    .toBeGreaterThan(0)
  expect(await page.locator('[data-station-pin] svg').count()).toBeGreaterThan(
    0,
  )
  await page.screenshot({ path: 'test-results/radio-atlas-desktop.png' })
})

test('co-located stations open an accessible chooser instead of hiding each other', async ({
  page,
}) => {
  await page.unroute('https://*.api.radio-browser.info/**')
  await page.route('https://*.api.radio-browser.info/**', (route) =>
    route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify([
        {
          stationuuid: 'ankara-a',
          name: 'Ankara A',
          state: 'Ankara',
          country: 'Türkiye',
          countrycode: 'TR',
          geo_lat: 39.93,
          geo_long: 32.86,
          url_resolved: 'https://audio.test/a',
          lastcheckok: 1,
        },
        {
          stationuuid: 'ankara-b',
          name: 'Ankara B',
          state: 'Ankara',
          country: 'Türkiye',
          countrycode: 'TR',
          geo_lat: 39.93,
          geo_long: 32.86,
          url_resolved: 'https://audio.test/b',
          lastcheckok: 1,
        },
      ]),
    }),
  )
  await page.goto('/world-radio')
  const cluster = page.getByRole('button', { name: /2 stations.*Türkiye/i })
  await expect(cluster).toBeVisible()
  await cluster.click()
  const chooser = page.getByRole('list', { name: /stations near this pin/i })
  await expect(
    chooser.getByRole('button', { name: 'Play Ankara A' }),
  ).toBeVisible()
  await expect(
    chooser.getByRole('button', { name: 'Play Ankara B' }),
  ).toBeVisible()
})

test('mobile globe and station list remain usable without WebGL', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.addInitScript(() => {
    const getContext = Reflect.get(HTMLCanvasElement.prototype, 'getContext')
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      ...args: Parameters<typeof getContext>
    ) {
      if (String(args[0]).startsWith('webgl')) return null
      return getContext.apply(this, args)
    } as typeof getContext
  })
  await page.goto('/world-radio')
  await expect(
    page.getByRole('button', { name: /play radio paradise/i }),
  ).toBeVisible()
  await expect(page.getByText(/3D view.*unavailable/i)).toBeVisible()
  await page.screenshot({
    path: 'test-results/radio-atlas-mobile-fallback.png',
  })
})

test('desktop globe has a clear area beside the station and player panels', async ({
  page,
}) => {
  await page.goto('/world-radio')
  const map = await page.locator('.world-radio-globe canvas').boundingBox()
  const panel = await page.getByRole('list').locator('..').boundingBox()
  expect(map).not.toBeNull()
  expect(panel).not.toBeNull()
  expect(map!.x + map!.width).toBeLessThanOrEqual(panel!.x)
})

test('dragging inside a pin does not start a station', async ({ page }) => {
  await page.goto('/world-radio')
  const pin = page
    .locator('.world-radio-globe')
    .getByRole('button', { name: 'Play NTS Radio 1' })
  await expect(pin).toBeVisible()
  const box = (await pin.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 + 8, box.y + box.height / 2)
  await page.mouse.up()
  await expect(page.locator('audio')).not.toHaveAttribute('src')
})

test('zoom reveals cats and selection preserves the geographic pin position', async ({
  page,
}) => {
  await page.goto('/world-radio')
  const globe = page.locator('.world-radio-globe')
  await globe.locator('canvas').hover()
  await page.mouse.wheel(0, -700)
  await expect
    .poll(() => globe.locator('[data-kind="cat"]:not([hidden])').count())
    .toBeGreaterThan(0)
  const pin = globe.getByRole('button', { name: 'Play NTS Radio 1' })
  await expect(pin).toBeVisible()
  const before = (await pin.boundingBox())!
  await pin.click()
  await expect(pin).toHaveAttribute('data-selected', 'true')
  await expect(pin.locator('svg')).toBeVisible()
  const after = (await pin.boundingBox())!
  expect(Math.abs(after.x - before.x)).toBeLessThan(2)
  expect(Math.abs(after.y - before.y)).toBeLessThan(2)
  await page.screenshot({ path: 'test-results/radio-atlas-selected-cat.png' })
})
