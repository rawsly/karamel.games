import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, expect, it } from 'vitest'
import App from '../App'

beforeEach(() => {
  localStorage.clear()
  localStorage.setItem('karamel.games.language', 'en')
})
function open(route = '/') {
  render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>,
  )
}
it('replaces all homepage cloud links with the system design workspace', async () => {
  open()
  expect(document.querySelector('a[href="/cloud-cheatsheet"]')).toBeNull()
  await userEvent.click(
    screen.getByRole('link', { name: 'Explore system design' }),
  )
  expect(
    screen.getByRole('heading', { level: 1, name: 'System Design Lab' }),
  ).toBeInTheDocument()
  expect(
    screen.getByText('Layout preview · Lessons in development'),
  ).toBeInTheDocument()
})
it('navigates topics and presents honest media placeholders', async () => {
  open('/system-design')
  await userEvent.click(
    within(screen.getByRole('navigation', { name: 'Design topics' })).getByRole(
      'link',
      { name: /Caching/ },
    ),
  )
  expect(
    screen.getByRole('heading', {
      level: 2,
      name: 'How to use cache properly?',
    }),
  ).toBeInTheDocument()
  expect(screen.getByText('Animation storyboard')).toBeInTheDocument()
  expect(
    screen.queryByRole('button', { name: /play/i }),
  ).not.toBeInTheDocument()
})
it('falls back for unknown topics and supports Turkish', () => {
  localStorage.setItem('karamel.games.language', 'tr')
  open('/system-design?topic=unknown')
  expect(
    screen.getByRole('heading', { level: 1, name: 'Sistem Tasarımı Atölyesi' }),
  ).toBeInTheDocument()
  expect(
    screen.getByRole('heading', {
      level: 2,
      name: 'Yük dengeleyici nasıl çalışır?',
    }),
  ).toBeInTheDocument()
})
