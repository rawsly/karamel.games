/// <reference lib="dom" />
import { expect, test } from '@playwright/test'

test('moves and reshapes arrows, cancels touch edits and deletes with Delete', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 1800 })
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  await expect(
    page.getByRole('combobox', { name: 'Selected arrow' }),
  ).toHaveCount(0)
  await page.locator('.tactics-mode-indicator').click()
  await drawArrow(page)
  await page.locator('.tactics-mode-indicator').click()
  const line = page.locator('.tactics-arrow-line'),
    bounds = await page.locator('.tactics-pitch').boundingBox()
  if (!bounds) throw Error('Missing pitch')
  const before = await line.getAttribute('x1')
  const midpoint = await line.evaluate((element) => {
    const line = element as SVGLineElement
    const point = new DOMPoint(
      (line.x1.baseVal.value + line.x2.baseVal.value) / 2,
      (line.y1.baseVal.value + line.y2.baseVal.value) / 2,
    ).matrixTransform(line.getScreenCTM()!)
    return { x: point.x, y: point.y }
  })
  await page.mouse.move(midpoint.x, midpoint.y)
  await page.mouse.down()
  await page.mouse.move(midpoint.x + 30, midpoint.y + 30, { steps: 5 })
  await page.mouse.up()
  expect(Number(await line.getAttribute('x1'))).toBeGreaterThan(Number(before))
  await page.keyboard.press('Control+z')
  await expect(line).toHaveAttribute('x1', before!)
  const end = page.getByRole('button', { name: 'Arrow 1 End', exact: true }),
    handle = await end.boundingBox()
  if (!handle) throw Error('Missing endpoint')
  const oldEnd = await line.getAttribute('x2')
  await page.mouse.move(
    handle.x + handle.width / 2,
    handle.y + handle.height / 2,
  )
  await page.mouse.down()
  await page.mouse.move(
    bounds.x + bounds.width * 0.8,
    bounds.y + bounds.height * 0.8,
    { steps: 5 },
  )
  await page.mouse.up()
  expect(Number(await line.getAttribute('x2'))).toBeGreaterThan(Number(oldEnd))
  await expect(line).toHaveAttribute('x1', before!)
  await expect(
    page.getByRole('button', { name: 'Arrow 1', exact: true }),
  ).toHaveCSS('outline-style', 'none')
  const svg = page.locator('.tactics-arrows'),
    edited = await line.getAttribute('x2')
  const start = {
    pointerId: 1,
    pointerType: 'touch',
    isPrimary: true,
    button: 0,
    clientX: bounds.x + bounds.width * 0.8,
    clientY: bounds.y + bounds.height * 0.8,
  }
  await end.dispatchEvent('pointerdown', start)
  await svg.dispatchEvent('pointermove', {
    ...start,
    clientX: bounds.x + bounds.width * 0.5,
  })
  await svg.dispatchEvent('pointercancel', start)
  await expect(line).toHaveAttribute('x2', edited!)
  await page.keyboard.press('Delete')
  await expect(page.locator('.tactics-arrow-hit')).toHaveCount(0)
  await page.keyboard.press('Control+z')
  await expect(line).toHaveAttribute('x2', edited!)
})

test('toggles with A and undoes arrow edits without intercepting name entry', async ({
  page,
}) => {
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  await page.locator('body').click({ position: { x: 5, y: 150 } })
  await page.keyboard.press('a')
  await expect(page.locator('.tactics-mode-indicator')).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await drawArrow(page)
  await drawArrow(page)
  await page.keyboard.press('Control+z')
  await expect(page.locator('.tactics-arrow-hit')).toHaveCount(1)
  await page.getByRole('button', { name: 'Arrow 1', exact: true }).focus()
  await page.keyboard.press('Delete')
  await page.keyboard.press('Control+z')
  await expect(page.locator('.tactics-arrow-hit')).toHaveCount(1)
  await page
    .getByRole('textbox', { name: 'Player name', exact: true })
    .fill('a')
  await page.keyboard.press('a')
  await page.keyboard.press('Control+z')
  await expect(page.locator('.tactics-arrow-hit')).toHaveCount(1)
  await expect(page.locator('.tactics-mode-indicator')).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.locator('.tactics-mode-indicator').click()
  await expect(page.locator('.tactics-mode-indicator')).toHaveAttribute(
    'aria-pressed',
    'false',
  )
  await page.keyboard.press('a')
  await expect(page.locator('.tactics-mode-indicator')).toHaveAttribute(
    'aria-pressed',
    'true',
  )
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
  await page.locator('.tactics-mode-indicator').click()
  const start = await player.boundingBox(),
    bounds = await page.locator('.tactics-pitch').boundingBox()
  if (!start || !bounds) throw Error('Missing pitch')
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2)
  await page.mouse.down()
  await page.mouse.move(
    bounds.x + bounds.width * 0.655,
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
  await page.locator('.tactics-mode-indicator').click()
  await player.focus()
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('Delete')
  await expect(page.locator('.tactics-arrow-hit')).toHaveCount(1)
  await page.getByRole('button', { name: 'Arrow 1', exact: true }).focus()
  await page.keyboard.press('Delete')
  await expect(page.locator('.tactics-arrow-hit')).toHaveCount(0)
})

test('supports Turkish touch drawing, cancellation, expandable help and clearing', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('tr')
  await page.locator('.tactics-mode-indicator').click()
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
  const help = page.getByText('Nasıl kullanılır?', { exact: true })
  await expect(page.locator('.tactics-arrow-help')).not.toHaveAttribute(
    'open',
    '',
  )
  await help.click()
  await expect(page.locator('.tactics-arrow-help')).toHaveAttribute('open', '')
  await expect(page.getByText('Konumlarla çiz', { exact: true })).toHaveCount(0)
  await expect(page.getByRole('spinbutton')).toHaveCount(0)
  await drawArrow(page)
  await expect(page.locator('.tactics-arrow-hit')).toHaveCount(2)
  await svg.focus()
  await page.keyboard.press('Escape')
  await expect(page.locator('.tactics-mode-indicator')).toHaveAttribute(
    'aria-pressed',
    'false',
  )
  while (await page.locator('.tactics-arrow-hit').count()) {
    await page.locator('.tactics-arrows [role="button"]').first().focus()
    await page.keyboard.press('Delete')
  }
  await expect(page.locator('.tactics-arrow-hit')).toHaveCount(0)
})

async function drawArrow(page: import('@playwright/test').Page) {
  const svg = page.locator('.tactics-arrows')
  const bounds = await svg.boundingBox()
  if (!bounds) throw Error('Missing pitch')
  const start = {
    pointerId: 1,
    pointerType: 'touch',
    isPrimary: true,
    button: 0,
    clientX: bounds.x + bounds.width * 0.45,
    clientY: bounds.y + bounds.height * 0.43,
  }
  await svg.dispatchEvent('pointerdown', start)
  await svg.dispatchEvent('pointerup', {
    ...start,
    clientX: bounds.x + bounds.width * 0.65,
    clientY: bounds.y + bounds.height * 0.37,
  })
}
