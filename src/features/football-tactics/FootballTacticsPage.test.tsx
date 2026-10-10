import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { FootballTacticsPage } from './FootballTacticsPage'

function setup() {
  render(
    <MemoryRouter>
      <FootballTacticsPage language="en" />
    </MemoryRouter>,
  )
}

describe('football tactics board', () => {
  it('opens a clean streaming view and exits without losing player names', async () => {
    setup()
    await userEvent.type(
      screen.getByRole('textbox', { name: 'Player name' }),
      'Captain',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Streaming' }))
    expect(document.querySelector('.tactics-layout')).toHaveClass(
      'tactics-layout--streaming',
      'tactics-layout--fullscreen',
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Exit streaming' }),
    )
    expect(document.querySelector('.tactics-layout')).not.toHaveClass(
      'tactics-layout--streaming',
    )
    expect(screen.getByRole('textbox', { name: 'Player name' })).toHaveValue(
      'Captain',
    )
  })
  it('toggles streaming with S and exits with Escape', async () => {
    setup()
    await userEvent.keyboard('s')
    expect(
      screen.getByRole('button', { name: 'Exit streaming' }),
    ).toBeInTheDocument()
    expect(document.querySelector('.tactics-layout')).toHaveClass(
      'tactics-layout--fullscreen',
    )
    await userEvent.keyboard('{Escape}')
    expect(
      screen.getByRole('button', { name: 'Streaming' }),
    ).toBeInTheDocument()
  })
  it('translates feedback when the language changes without resetting the board', async () => {
    const view = render(
      <MemoryRouter>
        <FootballTacticsPage language="en" />
      </MemoryRouter>,
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Reset positions' }),
    )
    view.rerender(
      <MemoryRouter>
        <FootballTacticsPage language="tr" />
      </MemoryRouter>,
    )
    expect(
      screen.getByText('İki takım da dizilişine döndü.'),
    ).toBeInTheDocument()
  })
  it('renders both eleven-player teams and independently editable formations', async () => {
    setup()
    expect(
      screen.getAllByRole('button', { name: /^(Home|Away) player/ }),
    ).toHaveLength(22)
    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Home formation' }),
      '3-5-2',
    )
    expect(
      screen.getByRole('combobox', { name: 'Away formation' }),
    ).toHaveValue('4-4-2')
  })
  it('moves with keyboard without sliders, renames and resets without losing the name', async () => {
    setup()
    const player = screen.getByRole('button', { name: 'Home player 1' })
    fireEvent.keyDown(player, { key: 'ArrowUp' })
    expect(screen.queryByRole('slider')).not.toBeInTheDocument()
    expect(player).toHaveStyle({ left: '49%' })
    await userEvent.type(
      screen.getByRole('textbox', { name: 'Player name' }),
      'Keeper',
    )
    expect(player).toHaveAccessibleName('Home player 1, Keeper')
    expect(player).toHaveTextContent('Keeper')
    expect(player.querySelector('.tactics-player-name')).toHaveAttribute(
      'title',
      'Keeper',
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Reset positions' }),
    )
    expect(player).toHaveStyle({ left: '50%' })
    expect(screen.getByRole('textbox', { name: 'Player name' })).toHaveValue(
      'Keeper',
    )
  })
  it('hides the opposition and selects a visible player', async () => {
    setup()
    await userEvent.click(screen.getByText('Board settings'))
    await userEvent.click(screen.getByRole('button', { name: 'Away player 1' }))
    await userEvent.click(
      screen.getByRole('checkbox', { name: 'Show opposition' }),
    )
    expect(
      screen.getAllByRole('button', { name: /^Home player/ }),
    ).toHaveLength(11)
    expect(
      screen.queryByRole('button', { name: /^Away player/ }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Home player 1' }),
    ).toBeInTheDocument()
  })
})

it('offers independent team colors without resetting players', () => {
  setup()
  const player = screen.getByRole('button', { name: 'Home player 1' })
  fireEvent.keyDown(player, { key: 'ArrowUp' })
  fireEvent.change(screen.getByLabelText('Home color'), {
    target: { value: '#0000ff' },
  })
  expect(player).toHaveStyle({
    '--team-color': '#0000ff',
    '--team-foreground': '#ffffff',
    left: '49%',
  })
  expect(screen.getByLabelText('Away color')).toHaveValue('#f17886')
  fireEvent.click(screen.getByRole('button', { name: 'Reset positions' }))
  expect(screen.getByLabelText('Home color')).toHaveValue('#0000ff')
})
