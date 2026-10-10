import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { PlayerPortrait } from './PlayerPortrait'

it('uses team jerseys for pitch markers and falls back when they fail', () => {
  const jersey = 'https://media.api-sports.io/football/jerseys/645.png'
  const { container } = render(
    <PlayerPortrait name="Keeper" number={1} jersey={jersey} marker />,
  )
  expect(container.querySelector('img')).toHaveAttribute('src', jersey)
  fireEvent.error(container.querySelector('img')!)
  expect(screen.getByText('1')).toBeInTheDocument()
})

it('falls back on image errors and retries when a different player is selected', () => {
  const photo = 'https://media.api-sports.io/football/players/1.png'
  const { container, rerender } = render(
    <PlayerPortrait name="Keeper" photo={photo} number={1} />,
  )
  const image = container.querySelector('img')!
  expect(image).toHaveAttribute('referrerpolicy', 'no-referrer')
  expect(image).toHaveAttribute('draggable', 'false')
  fireEvent.error(image)
  expect(container.querySelector('img')).toBeNull()
  expect(screen.getByText('1')).toBeInTheDocument()
  rerender(
    <PlayerPortrait
      name="Other"
      photo="https://media.api-sports.io/football/players/2.png"
    />,
  )
  expect(container.querySelector('img')).toHaveAttribute(
    'src',
    'https://media.api-sports.io/football/players/2.png',
  )
})
it('shows initials without loading untrusted or missing photos', () => {
  const { container } = render(
    <PlayerPortrait
      name="Çağlar Söyüncü"
      photo="https://example.com/photo.png"
    />,
  )
  expect(screen.getByText('ÇS')).toBeInTheDocument()
  expect(container.querySelector('img')).toBeNull()
})
