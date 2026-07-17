import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import App from '../App'

describe('homepage', () => {
  it('introduces rawsly.fun and its first game in the shared page shell', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    const banner = screen.getByRole('banner')
    expect(
      within(banner).getByRole('link', { name: 'rawsly.fun' }),
    ).toHaveAttribute('href', '/')

    const main = screen.getByRole('main')
    expect(
      within(main).getByRole('heading', {
        level: 1,
        name: /small games, big nonsense/i,
      }),
    ).toBeInTheDocument()
    expect(
      within(main).getByRole('link', { name: /play the password game/i }),
    ).toHaveAttribute('href', '/the-password-game')

    expect(screen.getByRole('contentinfo')).toHaveTextContent(
      /made under the supervision of Karamel/i,
    )
  })
})

describe('The Password Game teaser', () => {
  it('sets expectations and gives the visitor a way home', () => {
    render(
      <MemoryRouter initialEntries={['/the-password-game']}>
        <App />
      </MemoryRouter>,
    )

    const main = screen.getByRole('main')
    expect(
      within(main).getByRole('heading', {
        level: 1,
        name: 'The Password Game',
      }),
    ).toBeInTheDocument()
    expect(main).toHaveTextContent(/Karamel is preparing the rules/i)
    expect(
      within(main).getByRole('link', { name: /back to the arcade/i }),
    ).toHaveAttribute('href', '/')
  })
})
