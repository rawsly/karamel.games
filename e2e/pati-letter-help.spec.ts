import { expect, test } from '@playwright/test'

test('drawer reveals one letter after the wait and all round rewards receive the penalty', async ({
  browser,
}, testInfo) => {
  test.setTimeout(60000)
  const context = await browser.newContext({
    viewport: { width: 375, height: 667 },
  })
  await context.addInitScript(() =>
    localStorage.setItem('karamel.games.language', 'en'),
  )
  const host = await context.newPage(),
    early = await context.newPage(),
    later = await context.newPage()
  try {
    await host.goto('/pati-picasso')
    await host.getByLabel('Your cat name').fill('Help artist')
    await host
      .getByRole('button', { name: 'Next: word language', exact: true })
      .click()
    await host
      .getByRole('button', { name: 'Next: word theme', exact: true })
      .click()
    await host
      .getByRole('button', { name: 'Create a lobby', exact: true })
      .click()
    await expect(host.getByLabel('Invite link')).toBeVisible()
    const invite = await host.getByLabel('Invite link').inputValue()
    for (const [page, name] of [
      [early, 'Early guesser'],
      [later, 'Later guesser'],
    ] as const) {
      await page.goto(invite)
      await page.getByLabel('Your cat name').fill(name)
      await page
        .getByRole('button', { name: 'Join lobby', exact: true })
        .click()
    }
    await host.getByRole('button', { name: 'Start game', exact: true }).click()
    await host
      .getByRole('group', { name: 'Choose your word', exact: true })
      .getByRole('button')
      .first()
      .click()
    const help = host.getByRole('button', {
      name: 'Reveal a letter',
      exact: true,
    })
    await expect(help).toBeDisabled()
    await expect(
      host.getByText(/including points already earned/),
    ).toBeVisible()
    await expect(
      later.getByRole('button', { name: 'Reveal a letter', exact: true }),
    ).toHaveCount(0)
    const word = await host.getByTestId('drawing-word').innerText()
    await early.getByLabel('Your guess').fill(word)
    await early.getByRole('button', { name: 'Guess', exact: true }).click()
    const scores = (page: typeof host) => page.locator('.pp-roster li b')
    await expect(scores(host)).toHaveText([
      '100 points',
      '25 points',
      '0 points',
    ])
    await expect(help).toBeEnabled({ timeout: 25000 })
    await help.click()
    await expect(
      host.getByRole('button', { name: 'Letter revealed', exact: true }),
    ).toBeDisabled()
    await expect(later.getByRole('status')).toContainText('20% fewer points')
    const hint = await later.getByTestId('drawing-word').innerText()
    expect([...hint].filter((letter) => /\p{L}/u.test(letter))).toHaveLength(1)
    await expect(early.getByTestId('drawing-word')).toHaveText(hint)
    await expect(scores(host)).toHaveText([
      '80 points',
      '20 points',
      '0 points',
    ])
    await later.setViewportSize({ width: 320, height: 568 })
    await later
      .locator('.pp-desk')
      .evaluate((node) => node.scrollIntoView({ block: 'start' }))
    const board = await later.getByLabel('Drawing board').boundingBox()
    const chat = await later.locator('.pp-chat').boundingBox()
    expect(board!.y + board!.height).toBeLessThanOrEqual(chat!.y)
    await expect(later.getByLabel('Your guess')).toBeInViewport()
    await later.screenshot({
      path: testInfo.outputPath('mobile-letter-help.png'),
    })
    await later.getByLabel('Your guess').fill(word)
    await later.getByRole('button', { name: 'Guess', exact: true }).click()
    await expect(scores(host)).toHaveText([
      '80 points',
      '64 points',
      '40 points',
    ])
    await expect(later.getByRole('status')).toContainText('Next cat draws')
  } finally {
    await context.close()
  }
})
