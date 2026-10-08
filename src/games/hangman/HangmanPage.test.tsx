import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import App from '../../App'
import { HangmanPage } from './HangmanPage'
it('wins with keyboard input and resets on replay', async () => {
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const user = userEvent.setup()
  render(
    <MemoryRouter>
      <HangmanPage language="en" />
    </MemoryRouter>,
  )
  fireEvent.keyDown(window, { key: 'c', ctrlKey: true })
  expect(screen.getByRole('button', { name: 'C' })).toBeEnabled()
  for (const key of 'cat') fireEvent.keyDown(window, { key })
  expect(screen.getByRole('status')).toHaveTextContent('You found it!')
  expect(screen.getByRole('button', { name: 'Z' })).toBeDisabled()
  await user.click(screen.getByRole('button', { name: 'New word' }))
  expect(screen.getByRole('status')).toHaveTextContent('6 guesses left')
})
it('reveals the answer on loss', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0)
  render(
    <MemoryRouter>
      <HangmanPage language="en" />
    </MemoryRouter>,
  )
  for (const key of 'bdefgh') fireEvent.keyDown(window, { key })
  expect(screen.getByRole('status')).toHaveTextContent('The word was CAT')
})
it('opens from the homepage and switches language', async () => {
  localStorage.setItem('karamel.games.language', 'en')
  const user = userEvent.setup()
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  )
  await user.click(screen.getByRole('link', { name: 'Play Hangman' }))
  expect(
    screen.getByRole('heading', { level: 1, name: 'Hangman with friends' }),
  ).toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'Play solo' }))
  expect(
    screen.getByRole('heading', { level: 1, name: 'Hangman' }),
  ).toBeInTheDocument()
  await user.selectOptions(
    screen.getByRole('combobox', { name: 'Language' }),
    'tr',
  )
  expect(
    screen.getByRole('heading', { level: 1, name: 'Adam Asmaca' }),
  ).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Ğ' })).toBeEnabled()
})
