import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { TacticalPitch } from './TacticalPitch'

it('clears arrows with C and supports undo without intercepting typing or copy', async () => {
  const user = userEvent.setup()
  render(
    <TacticalPitch language="en" pitchRef={createRef<HTMLDivElement>()}>
      <input aria-label="Name" />
    </TacticalPitch>,
  )
  await user.keyboard('a')
  await drawArrow(user)
  await user.type(screen.getByRole('textbox', { name: 'Name' }), 'c')
  expect(document.querySelectorAll('.tactics-arrow-line')).toHaveLength(1)
  await user.click(screen.getByRole('button', { name: 'Draw arrows' }))
  await user.keyboard('{Control>}c{/Control}')
  expect(document.querySelectorAll('.tactics-arrow-line')).toHaveLength(1)
  await user.keyboard('c')
  expect(document.querySelectorAll('.tactics-arrow-line')).toHaveLength(0)
  await user.keyboard('{Control>}z{/Control}')
  expect(document.querySelectorAll('.tactics-arrow-line')).toHaveLength(1)
})

it('collapses guidance and removes coordinate entry', async () => {
  const user = userEvent.setup()
  render(
    <TacticalPitch language="tr" pitchRef={createRef<HTMLDivElement>()}>
      Player
    </TacticalPitch>,
  )
  const help = screen.getByText('Nasıl kullanılır?')
  expect(help.closest('details')).not.toHaveAttribute('open')
  await user.click(help)
  expect(help.closest('details')).toHaveAttribute('open')
  await user.click(screen.getByRole('button', { name: 'Ok çiz' }))
  expect(screen.queryByText('Konumlarla çiz')).not.toBeInTheDocument()
  expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument()
})

it('selects arrows directly, moves them with keys and deletes the selected arrow', async () => {
  const user = userEvent.setup()
  render(
    <TacticalPitch language="en" pitchRef={createRef<HTMLDivElement>()}>
      Player
    </TacticalPitch>,
  )
  expect(
    screen.queryByRole('combobox', { name: 'Selected arrow' }),
  ).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Draw arrows' }))
  await drawArrow(user)
  await user.click(screen.getByRole('button', { name: 'Move players' }))
  const arrow = screen.getByRole('button', { name: 'Arrow 1' })
  await user.click(arrow)
  await user.keyboard('{ArrowRight}')
  expect(arrow.querySelector('.tactics-arrow-line')).toHaveAttribute(
    'x1',
    '21.080000000000002',
  )
  await user.click(screen.getByRole('button', { name: 'Move players' }))
  await user.keyboard('{Delete}')
  expect(
    screen.queryByRole('button', { name: 'Arrow 1' }),
  ).not.toBeInTheDocument()
  await user.keyboard('{Control>}z{/Control}')
  expect(screen.getByRole('button', { name: 'Arrow 1' })).toBeInTheDocument()
})

it('toggles drawing with A and undoes additions, deletions and clearing in order', async () => {
  const user = userEvent.setup()
  render(
    <TacticalPitch language="en" pitchRef={createRef<HTMLDivElement>()}>
      Player
    </TacticalPitch>,
  )
  await user.keyboard('a')
  expect(screen.getByRole('button', { name: 'Draw arrows' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await drawArrow(user)
  await user.click(screen.getByRole('button', { name: 'Clear arrows' }))
  await user.keyboard('{Control>}z{/Control}')
  expect(screen.getByRole('button', { name: 'Arrow 1' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Delete arrow' }))
  await user.keyboard('{Control>}z{/Control}')
  expect(screen.getByRole('button', { name: 'Arrow 1' })).toBeInTheDocument()
  await user.keyboard('{Control>}z{/Control}')
  expect(
    screen.queryByRole('button', { name: 'Arrow 1' }),
  ).not.toBeInTheDocument()
  expect(
    screen.getByRole('button', { name: 'Undo arrow change' }),
  ).toBeDisabled()
  await user.keyboard('a')
  expect(screen.getByRole('button', { name: 'Draw arrows' })).toHaveAttribute(
    'aria-pressed',
    'false',
  )
})

it('leaves typing shortcuts alone', async () => {
  const user = userEvent.setup()
  render(
    <TacticalPitch language="en" pitchRef={createRef<HTMLDivElement>()}>
      <input aria-label="Name" />
    </TacticalPitch>,
  )
  await user.type(screen.getByRole('textbox', { name: 'Name' }), 'a')
  expect(screen.getByRole('button', { name: 'Draw arrows' })).toHaveAttribute(
    'aria-pressed',
    'false',
  )
})

it('creates arrows by dragging and deletes them', async () => {
  const user = userEvent.setup()
  render(
    <TacticalPitch language="en" pitchRef={createRef<HTMLDivElement>()}>
      <button>Player</button>
    </TacticalPitch>,
  )
  await user.click(screen.getByRole('button', { name: 'Draw arrows' }))
  await drawArrow(user)
  expect(screen.getByRole('button', { name: 'Arrow 1' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Delete arrow' }))
  expect(
    screen.queryByRole('button', { name: 'Arrow 1' }),
  ).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Delete arrow' })).toBeDisabled()
})

it('caps drawing at thirty arrows and allows drawing again after clearing', async () => {
  const user = userEvent.setup()
  render(
    <TacticalPitch language="en" pitchRef={createRef<HTMLDivElement>()}>
      Player
    </TacticalPitch>,
  )
  await user.click(screen.getByRole('button', { name: 'Draw arrows' }))
  for (let i = 0; i < 31; i++) await drawArrow(user)
  expect(screen.getAllByRole('button', { name: /^Arrow \d+$/ })).toHaveLength(
    30,
  )
  await user.click(screen.getByRole('button', { name: 'Clear arrows' }))
  await drawArrow(user)
  expect(screen.getAllByRole('button', { name: /^Arrow \d+$/ })).toHaveLength(1)
})

async function drawArrow(user: ReturnType<typeof userEvent.setup>) {
  const svg = document.querySelector('.tactics-arrows')!
  vi.spyOn(svg, 'getBoundingClientRect').mockReturnValue({
    x: 0,
    y: 0,
    left: 0,
    top: 0,
    width: 100,
    height: 100,
    right: 100,
    bottom: 100,
    toJSON: () => ({}),
  })
  await user.pointer([
    { target: svg, keys: '[MouseLeft>]', coords: { clientX: 30, clientY: 65 } },
    { target: svg, coords: { clientX: 60, clientY: 35 } },
    { target: svg, keys: '[/MouseLeft]', coords: { clientX: 60, clientY: 35 } },
  ])
}
