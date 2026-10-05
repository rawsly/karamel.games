import { render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { RoomConfiguration } from './RoomConfiguration'

it('shows actual shared configuration with localized labels', () => {
  const settings = {
    visibility: 'public',
    language: 'tr',
    category: 'foods',
    maxPlayers: 2,
    target: 1200,
  } as const
  const { rerender } = render(
    <RoomConfiguration language="en" state={settings} />,
  )
  const panel = screen.getByRole('region', { name: 'Studio settings' })
  for (const value of ['Public studio', 'Türkçe', 'Foods', '2', '1200'])
    expect(within(panel).getByText(value, { exact: true })).toBeVisible()
  rerender(
    <RoomConfiguration
      language="tr"
      state={{ ...settings, visibility: 'private' }}
    />,
  )
  const translated = screen.getByRole('region', { name: 'Atölye ayarları' })
  expect(within(translated).getByText('Yalnızca davetle atölye')).toBeVisible()
  expect(within(translated).getByText('Yiyecekler')).toBeVisible()
})
