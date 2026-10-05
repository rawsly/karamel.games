import { expect, test, type Page } from '@playwright/test'

test('bucket fills a closed triangle, background and late-join board without changing its outline', async ({
  browser,
}, testInfo) => {
  test.setTimeout(60000)
  const context = await browser.newContext({ hasTouch: true })
  await context.addInitScript(() =>
    localStorage.setItem('karamel.games.language', 'en'),
  )
  const host = await context.newPage(),
    guest = await context.newPage(),
    late = await context.newPage()
  const pixel = (page: Page, x: number, y: number) =>
    page
      .getByLabel('Drawing board')
      .evaluate(
        (canvas, point) => [
          ...(canvas as HTMLCanvasElement)
            .getContext('2d')!
            .getImageData(point[0], point[1], 1, 1).data,
        ],
        [x, y],
      )
  try {
    await host.goto('/pati-picasso')
    await host.getByLabel('Your cat name').fill('Bucket cat')
    await host
      .getByRole('button', { name: 'Next: word language', exact: true })
      .click()
    await host
      .getByRole('button', { name: 'Next: word theme', exact: true })
      .click()
    await host
      .getByRole('button', { name: 'Create a lobby', exact: true })
      .click()
    const invite = host.getByLabel('Invite link')
    await expect(invite).toBeVisible()
    await guest.goto(await invite.inputValue())
    await guest.getByLabel('Your cat name').fill('Paint watcher')
    await guest.getByRole('button', { name: 'Join lobby', exact: true }).click()
    await host.getByRole('button', { name: 'Start game', exact: true }).click()
    await host
      .getByRole('group', { name: 'Choose your word', exact: true })
      .getByRole('button')
      .first()
      .click()
    const canvas = host.getByLabel('Drawing board')
    await expect(
      host.getByRole('button', { name: 'Brush (B)', exact: true }),
    ).toBeEnabled()
    await canvas.scrollIntoViewIfNeeded()
    const box = await canvas.boundingBox()
    if (!box) throw Error('canvas')
    const at = (x: number, y: number) => ({
      x: box.x + (x / 900) * box.width,
      y: box.y + (y / 600) * box.height,
    })
    await host.mouse.move(at(200, 150).x, at(200, 150).y)
    await host.mouse.down()
    for (const [x, y] of [
      [500, 150],
      [350, 400],
      [200, 150],
    ])
      await host.mouse.move(at(x, y).x, at(x, y).y, { steps: 12 })
    await host.mouse.up()
    await expect.poll(() => pixel(guest, 350, 150)).toEqual([45, 27, 41, 255])
    await host.getByRole('button', { name: 'Ink color 5', exact: true }).click()
    await host
      .getByRole('button', { name: 'Paint bucket (F)', exact: true })
      .click()
    await expect(
      guest.getByRole('button', { name: 'Paint bucket (F)', exact: true }),
    ).toBeDisabled()
    await canvas.click({
      position: { x: (350 / 900) * box.width, y: (250 / 600) * box.height },
    })
    await expect.poll(() => pixel(guest, 350, 250)).toEqual([77, 155, 115, 255])
    expect(await pixel(guest, 10, 10)).toEqual([0, 0, 0, 0])
    expect(await pixel(guest, 350, 150)).toEqual([45, 27, 41, 255])
    await late.goto(await invite.inputValue())
    await late.getByLabel('Your cat name').fill('Late painter')
    await late.getByRole('button', { name: 'Join lobby', exact: true }).click()
    await expect.poll(() => pixel(late, 350, 250)).toEqual([77, 155, 115, 255])
    await host.getByRole('button', { name: 'Ink color 6', exact: true }).click()
    await canvas.scrollIntoViewIfNeeded()
    const touchBox = await canvas.boundingBox()
    if (!touchBox) throw Error('canvas')
    // Separate fills by the protocol's 300 ms cooldown.
    await host.waitForTimeout(300)
    await canvas.tap({
      position: {
        x: (100 / 900) * touchBox.width,
        y: (250 / 600) * touchBox.height,
      },
    })
    await expect.poll(() => pixel(guest, 10, 10)).toEqual([73, 123, 184, 255])
    expect(await pixel(guest, 350, 250)).toEqual([77, 155, 115, 255])
    await canvas.focus()
    await host.keyboard.press('b')
    await expect(
      host.getByRole('button', { name: 'Brush (B)', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true')
    await host.getByRole('button', { name: 'Ink color 2', exact: true }).click()
    await canvas.click({
      position: { x: (380 / 900) * box.width, y: (250 / 600) * box.height },
    })
    await expect.poll(() => pixel(guest, 380, 250)).toEqual([224, 100, 88, 255])
    await late.reload()
    await late.getByLabel('Your cat name').fill('Rejoining painter')
    await late.getByRole('button', { name: 'Join lobby', exact: true }).click()
    await expect.poll(() => pixel(late, 380, 250)).toEqual([224, 100, 88, 255])
    expect(await pixel(late, 350, 250)).toEqual([77, 155, 115, 255])
    expect(await pixel(late, 10, 10)).toEqual([73, 123, 184, 255])
    const undo = host.getByRole('button', {
      name: 'Undo (Ctrl+Z / Cmd+Z)',
      exact: true,
    })
    await expect(
      guest.getByRole('button', { name: 'Undo (Ctrl+Z / Cmd+Z)', exact: true }),
    ).toBeDisabled()
    await undo.click()
    await expect.poll(() => pixel(guest, 380, 250)).toEqual([77, 155, 115, 255])
    await expect.poll(() => pixel(late, 380, 250)).toEqual([77, 155, 115, 255])
    await canvas.focus()
    await host.keyboard.press('Control+z')
    await expect.poll(() => pixel(guest, 10, 10)).toEqual([0, 0, 0, 0])
    expect(await pixel(guest, 350, 250)).toEqual([77, 155, 115, 255])
    await host.keyboard.press('Meta+z')
    await expect.poll(() => pixel(guest, 350, 250)).toEqual([0, 0, 0, 0])
    expect(await pixel(guest, 350, 150)).toEqual([45, 27, 41, 255])
    await undo.click()
    await expect.poll(() => pixel(guest, 350, 150)).toEqual([0, 0, 0, 0])
    await expect(undo).toBeDisabled()
    await canvas.scrollIntoViewIfNeeded()
    const undoBox = await canvas.boundingBox()
    if (!undoBox) throw Error('canvas')
    await host.mouse.move(
      undoBox.x + undoBox.width / 3,
      undoBox.y + undoBox.height / 2,
    )
    await host.mouse.down()
    await host.mouse.move(
      undoBox.x + undoBox.width / 2,
      undoBox.y + undoBox.height / 2,
      { steps: 40 },
    )
    await expect.poll(() => pixel(guest, 350, 300)).toEqual([224, 100, 88, 255])
    await host.keyboard.press('Control+z')
    await host.mouse.up()
    await expect.poll(() => pixel(guest, 350, 300)).toEqual([0, 0, 0, 0])
    await expect(undo).toBeDisabled()
    await late.reload()
    await late.getByLabel('Your cat name').fill('Undo watcher')
    await late.getByRole('button', { name: 'Join lobby', exact: true }).click()
    await expect.poll(() => pixel(late, 350, 300)).toEqual([0, 0, 0, 0])
    await canvas.focus()
    await host.keyboard.press('f')
    await expect(
      host.getByRole('button', { name: 'Paint bucket (F)', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true')
    await host.screenshot({
      path: testInfo.outputPath('bucket-triangle.png'),
      fullPage: true,
    })
    await host
      .getByRole('button', { name: 'Clear drawing', exact: true })
      .click()
    await expect.poll(() => pixel(guest, 350, 250)).toEqual([0, 0, 0, 0])
  } finally {
    await context.close()
  }
})
