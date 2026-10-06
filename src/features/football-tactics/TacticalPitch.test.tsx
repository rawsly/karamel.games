import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { TacticalPitch } from './TacticalPitch'

it('creates, selects and deletes arrows with a keyboard alternative', async () => {
  const user = userEvent.setup()
  render(
    <TacticalPitch language="en" pitchRef={createRef<HTMLDivElement>()}>
      <button>Player</button>
    </TacticalPitch>,
  )
  await user.click(screen.getByRole('button', { name: 'Draw arrows' }))
  await user.click(screen.getByText('Draw with coordinates'))
  await user.click(screen.getByRole('button', { name: 'Add arrow' }))
  expect(screen.getByRole('button', { name: 'Arrow 1' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Delete arrow' }))
  expect(
    screen.queryByRole('button', { name: 'Arrow 1' }),
  ).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Delete arrow' })).toBeDisabled()
})

it('rejects incomplete coordinates and caps the board at thirty arrows', async () => {
  const user = userEvent.setup()
  render(
    <TacticalPitch language="en" pitchRef={createRef<HTMLDivElement>()}>
      Player
    </TacticalPitch>,
  )
  await user.click(screen.getByRole('button', { name: 'Draw arrows' }))
  await user.click(screen.getByText('Draw with coordinates'))
  const start = screen.getByRole('spinbutton', { name: 'Start horizontal %' })
  await user.clear(start)
  expect(screen.getByRole('button', { name: 'Add arrow' })).toBeDisabled()
  await user.type(start, '30')
  for (let i = 0; i < 30; i++)
    await user.click(screen.getByRole('button', { name: 'Add arrow' }))
  expect(screen.getByRole('button', { name: 'Add arrow' })).toBeDisabled()
  expect(screen.getAllByRole('button', { name: /^Arrow \d+$/ })).toHaveLength(
    30,
  )
  await user.click(screen.getByRole('button', { name: 'Clear arrows' }))
  expect(
    screen.queryByRole('button', { name: 'Arrow 1' }),
  ).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Add arrow' })).toBeEnabled()
})
