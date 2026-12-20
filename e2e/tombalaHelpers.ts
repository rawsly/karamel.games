import { expect, type Page } from '@playwright/test'
export async function chooseTickets(page: Page, count: number) {
  for (let i = 0; i < count; i++) {
    const option = page
      .locator('.tb-option[aria-pressed="false"]:enabled')
      .first()
    await option.click()
    if (i + 1 < count)
      await expect(page.locator('.tb-option[aria-pressed="true"]')).toHaveCount(
        i + 1,
      )
  }
  await expect(page.locator('.tb-ticket')).toHaveCount(count)
}
