/// <reference lib="dom" />
import { expect, test } from '@playwright/test'

test('system design navigation, history, localization and responsive layout', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('combobox').selectOption('en')
  await expect(page.locator('a[href="/cloud-cheatsheet"]')).toHaveCount(0)
  await expect(
    page.locator('a[href="/system-design"], #learning-heading'),
  ).toHaveCount(0)
  await page.goto('/system-design')
  await expect(page).toHaveTitle('System Design Lab · karamel.games')
  const topics = page.getByRole('navigation', { name: 'Design topics' })
  await expect(topics.getByRole('link')).toHaveCount(5)
  await topics.getByRole('link', { name: /Caching/ }).click()
  await expect(page).toHaveURL('/system-design?topic=caching')
  await page.reload()
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(
    'How to use cache properly?',
  )
  await topics.getByRole('link', { name: /Secrets management/ }).click()
  await page.goBack()
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(
    'How to use cache properly?',
  )
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({
    path: 'test-results/system-design-desktop.png',
    fullPage: true,
  })
  await page.getByRole('combobox').selectOption('tr')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Sistem Tasarımı Atölyesi',
  )
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(
    'Önbellek nasıl doğru kullanılır?',
  )
  await page.setViewportSize({ width: 320, height: 740 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320)
  await page
    .getByRole('navigation', { name: 'Tasarım konuları' })
    .getByRole('link', { name: /DDoS/ })
    .focus()
  await expect(
    page.getByRole('link', { name: /DDoS dayanıklılığı/ }),
  ).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(
    'DDoS saldırısı nedir?',
  )
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({
    path: 'test-results/system-design-mobile.png',
    fullPage: true,
  })
})
