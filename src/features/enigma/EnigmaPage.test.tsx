import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { EnigmaPage } from './EnigmaPage'

it.each([
  ['en', 'What is Enigma? · Crypto Museum (English, new tab)'],
  ['tr', 'Enigma nedir? · Crypto Museum (İngilizce, yeni sekme)'],
] as const)('offers an external explanation in %s', (language, name) => {
  render(<EnigmaPage language={language} />)
  const link = screen.getByRole('link', { name })
  expect(link).toHaveAttribute(
    'href',
    'https://www.cryptomuseum.com/crypto/enigma/working.htm',
  )
  expect(link).toHaveAttribute('target', '_blank')
  expect(link).toHaveAttribute('rel', 'noopener noreferrer')
})

it('configures everything on the machine without form fields', async () => {
  const user = userEvent.setup()
  render(<EnigmaPage language="en" />)
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Change left rotor' }))
  expect(
    screen.getByRole('button', { name: 'Change left rotor' }),
  ).toHaveTextContent('II')
  await user.click(screen.getByRole('button', { name: 'Advance right ring' }))
  expect(screen.getByTestId('machine-ring-2')).toHaveTextContent('B')
  await user.click(screen.getByRole('button', { name: 'Plugboard socket A' }))
  await user.click(screen.getByRole('button', { name: 'Plugboard socket B' }))
  expect(
    screen.getByRole('button', { name: 'Plugboard socket A' }),
  ).toHaveAttribute('data-connected', 'true')
  await user.click(screen.getByRole('button', { name: 'Plugboard socket A' }))
  expect(
    screen.getByRole('button', { name: 'Plugboard socket B' }),
  ).toHaveAttribute('data-connected', 'false')
})

it('composes on the machine and begins a new message on setup changes', async () => {
  const user = userEvent.setup()
  render(<EnigmaPage language="en" />)
  await user.click(screen.getByRole('button', { name: 'Keyboard: A' }))
  expect(screen.getByTestId('machine-output')).toHaveTextContent('B')
  expect(screen.getByTestId('machine-lamp-B')).toHaveAttribute(
    'data-lit',
    'true',
  )
  await user.click(
    screen.getByRole('button', { name: 'Advance right starting rotor' }),
  )
  expect(screen.getByTestId('machine-draft')).toBeEmptyDOMElement()
  expect(screen.getByTestId('machine-rotor-2')).toHaveTextContent('B')
  await user.click(screen.getByRole('button', { name: 'Overhead view' }))
  expect(
    screen.getByRole('region', { name: 'Interactive Enigma machine' }),
  ).toHaveAttribute('data-view', 'overhead')
})

it('switches workspace modes without losing the machine draft', async () => {
  const user = userEvent.setup()
  render(<EnigmaPage language="en" />)
  await user.click(screen.getByRole('button', { name: 'Keyboard: A' }))
  await user.click(screen.getByRole('button', { name: 'Full screen' }))
  expect(screen.getByRole('main')).toHaveAttribute('data-expanded', 'true')
  expect(screen.getByTestId('machine-draft')).toHaveTextContent('A')
  await user.keyboard('{Escape}')
  expect(screen.getByRole('main')).toHaveAttribute('data-expanded', 'false')
  await user.click(screen.getByRole('button', { name: 'Chat' }))
  expect(screen.getByRole('main')).toHaveAttribute('data-panel', 'chat')
  await user.click(screen.getByRole('button', { name: 'Machine' }))
  expect(screen.getByRole('main')).toHaveAttribute('data-panel', 'machine')
  expect(screen.getByTestId('machine-draft')).toHaveTextContent('A')
})
