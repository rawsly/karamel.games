import { expect, test } from '@playwright/test'

test('streaming is the only fullscreen option and Alt+Enter stays inactive', async ({
  page,
}) => {
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  await expect(
    page.getByRole('button', { name: 'Fullscreen', exact: true }),
  ).toHaveCount(0)
  await page.getByRole('button', { name: 'Streaming', exact: true }).focus()
  await page.keyboard.press('Alt+Enter')
  await expect(page.locator('.tactics-layout')).not.toHaveClass(
    /tactics-layout--fullscreen/,
  )
  await page.keyboard.press('s')
  await expect
    .poll(() =>
      page.evaluate(() =>
        document.fullscreenElement?.classList.contains('tactics-layout'),
      ),
    )
    .toBe(true)
  await page.keyboard.press('Escape')
  await expect(page.locator('.tactics-layout')).not.toHaveClass(
    /tactics-layout--fullscreen/,
  )
})
