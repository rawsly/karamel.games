/// <reference lib="dom" />
import { expect, test } from '@playwright/test'

test('keeps attached heads on the outline when resizing to mobile and fullscreen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1400 })
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  await page.getByRole('button', { name: 'Draw arrows', exact: true }).click()
  const start = await page.locator('[data-slot="home-2"]').boundingBox()
  const end = await page.locator('[data-slot="home-3"]').boundingBox()
  await page.mouse.move(
    start!.x + start!.width / 2,
    start!.y + start!.height / 2,
  )
  await page.mouse.down()
  await page.mouse.move(end!.x + end!.width / 2, end!.y + end!.height / 2)
  await page.mouse.up()
  async function checkOutline() {
    await expect
      .poll(() =>
        page.locator('.tactics-arrowhead').evaluate((element) => {
          const matrix = (element as SVGGraphicsElement).getScreenCTM()!
          const player = document.querySelector<HTMLElement>(
            '[data-slot="home-3"]',
          )!
          const shape =
            window.innerWidth <= 480
              ? player.querySelector('.tactics-portrait')!
              : player
          const bounds = shape.getBoundingClientRect()
          return Math.abs(
            Math.hypot(
              matrix.e - (bounds.x + bounds.width / 2),
              matrix.f - (bounds.y + bounds.height / 2),
            ) -
              bounds.width / 2,
          )
        }),
      )
      .toBeLessThan(1)
  }
  await checkOutline()
  await page.setViewportSize({ width: 390, height: 844 })
  await checkOutline()
  await page.keyboard.press('Alt+Enter')
  await checkOutline()
})

test('anchors to players, follows movement and supports detaching and undo', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1600 })
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  const start = page.locator('[data-slot="home-2"]'),
    end = page.locator('[data-slot="home-3"]')
  await page.getByRole('button', { name: 'Draw arrows', exact: true }).click()
  const a = await start.boundingBox(),
    b = await end.boundingBox()
  if (!a || !b) throw Error('Missing players')
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2)
  await page.mouse.down()
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 5 })
  await page.mouse.up()
  await page.getByRole('button', { name: 'Move players', exact: true }).click()
  const line = page.locator('.tactics-arrow-line')
  const head = page.locator('.tactics-arrowhead')
  await expect(head).toBeVisible()
  expect(
    await head.evaluate((element) => {
      const layer = element.closest('svg')!
      const player = document.querySelector('.tactics-player')!
      return (
        Number(getComputedStyle(layer).zIndex) >
          Number(getComputedStyle(player).zIndex) &&
        getComputedStyle(layer).pointerEvents === 'none'
      )
    }),
  ).toBe(true)
  const originalHead = await head.getAttribute('transform')
  expect(Number(await line.getAttribute('x2'))).toBeCloseTo(
    Number(originalHead!.match(/translate\(([^ ]+)/)![1]),
    4,
  )
  const tip = await head.evaluate((element) => {
    const point = (element as SVGGraphicsElement).getCTM()!
    return { x: point.e, y: point.f }
  })
  const bounds = await page.locator('.tactics-pitch').boundingBox()
  expect(tip.x).toBeCloseTo(b.x - bounds!.x, 0)
  const original = await line.getAttribute('x1')
  // Attached handles are offset so the player's center remains draggable.
  const marker = await start.boundingBox()
  if (!marker) throw Error('Missing player')
  await page.mouse.move(
    marker.x + marker.width / 2,
    marker.y + marker.height / 2,
  )
  await page.mouse.down()
  await page.mouse.move(
    marker.x + marker.width / 2 + 30,
    marker.y + marker.height / 2 - 30,
    { steps: 5 },
  )
  await page.mouse.up()
  expect(Number(await line.getAttribute('x1'))).toBeGreaterThan(
    Number(original),
  )
  await end.focus()
  await page.keyboard.press('Shift+ArrowUp')
  const movedHead = (await head.getAttribute('transform'))!.match(
    /translate\([^ ]+ ([^)]+)/,
  )!
  expect(Number(await line.getAttribute('y2'))).toBeCloseTo(
    Number(movedHead[1]),
    4,
  )
  await expect(page.locator('.tactics-arrow-anchor-link')).toHaveCount(0)
  expect(await head.getAttribute('transform')).not.toBe(originalHead)
  await page.getByRole('button', { name: 'Arrow 1', exact: true }).focus()
  const handle = page.getByRole('button', { name: 'Arrow 1 End', exact: true }),
    h = await handle.boundingBox(),
    pitch = await page.locator('.tactics-pitch').boundingBox()
  if (!h || !pitch) throw Error('Missing handles')
  await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2)
  await page.mouse.down()
  await page.mouse.move(
    pitch.x + pitch.width * 0.9,
    pitch.y + pitch.height * 0.5,
    { steps: 5 },
  )
  await page.mouse.up()
  await expect(handle).not.toHaveAttribute('data-attached', 'true')
  await page.keyboard.press('Control+z')
  await expect(handle).toHaveAttribute('data-attached', 'true')
  await page
    .getByRole('combobox', { name: 'Home formation' })
    .selectOption('3-5-2')
  const x = parseFloat(
    (await start.getAttribute('style'))!.match(/left: ([\d.]+)%/)![1],
  )
  expect(Number(await line.getAttribute('x1'))).toBeGreaterThan(x * 0.68)
})
