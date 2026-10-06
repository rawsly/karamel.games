import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { SquadRail } from './SquadRail'

it('shows only unassigned players and supports selecting a reserve by keyboard', async () => {
  const choose = vi.fn()
  render(
    <SquadRail
      language="en"
      team="home"
      label="Home"
      members={[
        { id: 1, name: 'Assigned', number: 1, position: 'Goalkeeper' },
        { id: 2, name: 'Reserve', number: 18, position: 'Defender' },
      ]}
      used={[1]}
      selected={null}
      onChoose={choose}
      onDrop={vi.fn()}
      onHover={vi.fn()}
    />,
  )
  expect(
    screen.queryByRole('button', { name: /Assigned/ }),
  ).not.toBeInTheDocument()
  const button = screen.getByRole('button', { name: /Reserve/ })
  button.focus()
  await userEvent.keyboard('{Enter}')
  expect(choose).toHaveBeenCalledWith({ team: 'home', id: 2 })
})
