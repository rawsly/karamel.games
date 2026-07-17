import { expect, test } from '@playwright/test'

test('a visitor opens The Password Game from the homepage', async ({
  page,
}) => {
  await page.goto('/')

  await expect(
    page.getByRole('heading', {
      level: 1,
      name: /small games, big nonsense/i,
    }),
  ).toBeVisible()

  await page.getByRole('link', { name: /play the password game/i }).click()

  await expect(page).toHaveURL('/the-password-game')
  await expect(
    page.getByRole('heading', { level: 1, name: 'The Password Game' }),
  ).toBeVisible()
  await expect(page.getByText(/Karamel is preparing the rules/i)).toBeVisible()
})
