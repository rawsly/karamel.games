/// <reference lib="dom" />
import { expect, test } from '@playwright/test'

test('toggles with A and undoes arrow edits without intercepting name entry', async ({
  page,
}) => {
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  await page.locator('body').click({ position: { x: 5, y: 150 } })
  await page.keyboard.press('a')
  await expect(
    page.getByRole('button', { name: 'Draw arrows', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  await page.getByText('Draw with coordinates', { exact: true }).click()
  await page.getByRole('button', { name: 'Add arrow', exact: true }).click()
  await page.getByRole('button', { name: 'Add arrow', exact: true }).click()
  await page.keyboard.press('Control+z')
  await expect(page.locator('.tactics-arrow-hit')).toHaveCount(1)
  await page.getByRole('button', { name: 'Clear arrows', exact: true }).click()
  await page.keyboard.press('Control+z')
  await expect(page.locator('.tactics-arrow-hit')).toHaveCount(1)
  await page
    .getByRole('textbox', { name: 'Player name', exact: true })
    .fill('a')
  await page.keyboard.press('a')
  await page.keyboard.press('Control+z')
  await expect(page.locator('.tactics-arrow-hit')).toHaveCount(1)
  await expect(
    page.getByRole('button', { name: 'Draw arrows', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Draw arrows', exact: true }).click()
  await expect(
    page.getByRole('button', { name: 'Move players', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('a')
  await expect(
    page.getByRole('button', { name: 'Draw arrows', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Meta+z')
  await expect(page.locator('.tactics-arrow-hit')).toHaveCount(0)
})

test('draws from a player without moving it and preserves arrows across formations', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 1600 })
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  const player = page.locator('.tactics-player--home').first()
  const before = await player.getAttribute('style')
  await page.getByRole('button', { name: 'Draw arrows', exact: true }).click()
  const start = await player.boundingBox(),
    bounds = await page.locator('.tactics-pitch').boundingBox()
  if (!start || !bounds) throw Error('Missing pitch')
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2)
  await page.mouse.down()
  await page.mouse.move(
    bounds.x + bounds.width * 0.65,
    bounds.y + bounds.height * 0.4,
    { steps: 8 },
  )
  await expect(page.locator('.tactics-arrow-draft')).toBeVisible()
  await page.mouse.up()
  await expect(
    page.getByRole('button', { name: 'Arrow 1', exact: true }),
  ).toBeVisible()
  await expect(player).toHaveAttribute('style', before!)
  await page
    .getByRole('combobox', { name: 'Home formation' })
    .selectOption('3-5-2')
  await page
    .getByRole('button', { name: 'Reset positions', exact: true })
    .click()
  await expect(page.locator('.tactics-arrow-hit')).toHaveCount(1)
  await page.getByRole('button', { name: 'Move players', exact: true }).click()
  await player.focus()
  await page.keyboard.press('ArrowLeft')
  await page.getByRole('button', { name: 'Delete arrow', exact: true }).click()
  await expect(page.locator('.tactics-arrow-hit')).toHaveCount(0)
})

test('supports Turkish touch drawing, cancellation, coordinate entry and clearing', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('tr')
  await page.getByRole('button', { name: 'Ok çiz', exact: true }).click()
  const svg = page.locator('.tactics-arrows')
  const bounds = await svg.boundingBox()
  if (!bounds) throw Error('Missing pitch')
  const start = {
    pointerId: 1,
    pointerType: 'touch',
    isPrimary: true,
    button: 0,
    clientX: bounds.x + bounds.width * 0.2,
    clientY: bounds.y + bounds.height * 0.3,
  }
  await svg.dispatchEvent('pointerdown', start)
  await svg.dispatchEvent('pointermove', {
    ...start,
    clientX: bounds.x + bounds.width * 0.7,
  })
  await svg.dispatchEvent('pointercancel', start)
  await expect(page.locator('.tactics-arrow-hit')).toHaveCount(0)
  await svg.dispatchEvent('pointerdown', start)
  await svg.dispatchEvent('pointerup', {
    ...start,
    clientX: bounds.x + bounds.width * 0.7,
  })
  await expect(page.locator('.tactics-arrow-hit')).toHaveCount(1)
  await page.getByText('Konumlarla çiz', { exact: true }).click()
  await page.getByLabel('Başlangıç yatay %').fill('10')
  await page.getByRole('button', { name: 'Ok ekle', exact: true }).click()
  await expect(page.locator('.tactics-arrow-hit')).toHaveCount(2)
  await svg.focus()
  await page.keyboard.press('Escape')
  await expect(
    page.getByRole('button', { name: 'Oyuncuları taşı', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  await page
    .getByRole('button', { name: 'Okları temizle', exact: true })
    .click()
  await expect(page.locator('.tactics-arrow-hit')).toHaveCount(0)
})
