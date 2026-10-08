import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { LetterHelp } from './LetterHelp'

it('explains the cost, waits 20 seconds and lets only the drawer request help once', () => {
  const onHelp = vi.fn()
  const props = {
    language: 'en' as const,
    mine: true,
    active: true,
    used: false,
    seconds: 61,
    onHelp,
  }
  const { rerender } = render(<LetterHelp {...props} />)
  expect(screen.getByRole('button', { name: 'Reveal a letter' })).toBeDisabled()
  expect(screen.getByText('Available in 1s')).toBeVisible()
  expect(screen.getByText(/including points already earned/)).toBeVisible()
  rerender(<LetterHelp {...props} seconds={60} />)
  fireEvent.click(screen.getByRole('button', { name: 'Reveal a letter' }))
  expect(onHelp).toHaveBeenCalledOnce()
  rerender(<LetterHelp {...props} seconds={60} used />)
  expect(screen.getByRole('button', { name: 'Letter revealed' })).toBeDisabled()
  expect(screen.getByRole('status')).toHaveTextContent(
    '20% fewer points this round',
  )
  rerender(<LetterHelp {...props} seconds={60} active={false} />)
  expect(screen.getByRole('button', { name: 'Reveal a letter' })).toBeDisabled()
  rerender(<LetterHelp {...props} mine={false} used />)
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
  expect(screen.getByRole('status')).toHaveTextContent(
    '20% fewer points this round',
  )
})

it('localizes help controls in Turkish and keeps guesses unassisted until help is used', () => {
  const props = {
    language: 'tr' as const,
    mine: false,
    active: true,
    used: false,
    seconds: 60,
    onHelp: vi.fn(),
  }
  const { container, rerender } = render(<LetterHelp {...props} />)
  expect(container).toBeEmptyDOMElement()
  rerender(<LetterHelp {...props} mine />)
  expect(screen.getByRole('button', { name: 'Bir harf aç' })).toBeEnabled()
  expect(screen.getByText(/önceden kazanılan puanlar dahil/)).toBeVisible()
})
