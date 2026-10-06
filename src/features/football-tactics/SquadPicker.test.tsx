import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { SquadPicker } from './SquadPicker'

beforeEach(() => {
  vi.useFakeTimers()
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  }
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})
function setup() {
  const load = vi.fn()
  render(<SquadPicker language="en" label="Home" squad={null} onLoad={load} />)
  fireEvent.click(screen.getByRole('button', { name: 'Choose team' }))
  return { load, input: screen.getByRole('searchbox', { name: 'Team search' }) }
}
const teams = { teams: [{ id: 645, name: 'Galatasaray', country: 'Turkey' }] }
it('searches only after three characters and a typing pause, avoiding repeated Enter calls', async () => {
  const fetcher = vi
    .fn()
    .mockImplementation(() =>
      Promise.resolve(new Response(JSON.stringify(teams))),
    )
  vi.stubGlobal('fetch', fetcher)
  const { input } = setup()
  fireEvent.change(input, { target: { value: 'Ga' } })
  await act(() => vi.advanceTimersByTimeAsync(1000))
  expect(fetcher).not.toHaveBeenCalled()
  fireEvent.change(input, { target: { value: 'Gal' } })
  await act(() => vi.advanceTimersByTimeAsync(400))
  fireEvent.change(input, { target: { value: 'Gala' } })
  await act(() => vi.advanceTimersByTimeAsync(599))
  expect(fetcher).not.toHaveBeenCalled()
  await act(() => vi.advanceTimersByTimeAsync(1))
  expect(fetcher).toHaveBeenCalledTimes(1)
  expect(
    screen.getByRole('button', { name: 'Galatasaray · Turkey' }),
  ).toBeInTheDocument()
  fireEvent.submit(input.closest('form')!)
  await act(() => vi.advanceTimersByTimeAsync(1000))
  expect(fetcher).toHaveBeenCalledTimes(1)
})
it('aborts obsolete searches and hides old results while typing, and cancels on dismissal', async () => {
  const fetcher = vi.fn().mockImplementation(() => new Promise(() => {}))
  vi.stubGlobal('fetch', fetcher)
  const { input } = setup()
  fireEvent.change(input, { target: { value: 'Gala' } })
  await act(() => vi.advanceTimersByTimeAsync(600))
  const signal = (fetcher.mock.calls[0][1] as RequestInit).signal!
  fireEvent.change(input, { target: { value: 'Fener' } })
  expect(signal.aborted).toBe(true)
  fireEvent.click(screen.getByRole('button', { name: 'Close team search' }))
  await act(() => vi.advanceTimersByTimeAsync(1000))
  expect(fetcher).toHaveBeenCalledTimes(1)
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})
it('loads a chosen squad and dismisses the popup without assigning board positions', async () => {
  const fetcher = vi.fn().mockImplementation((path: string) =>
    Promise.resolve(
      new Response(
        JSON.stringify(
          path.includes('/teams?')
            ? teams
            : {
                provider: 'API-Football',
                fetchedAt: '2026-10-06T10:00:00Z',
                cached: true,
                team: { id: 645, name: 'Galatasaray' },
                players: [],
              },
        ),
      ),
    ),
  )
  vi.stubGlobal('fetch', fetcher)
  const { load, input } = setup()
  fireEvent.change(input, { target: { value: 'Gala' } })
  await act(() => vi.advanceTimersByTimeAsync(600))
  fireEvent.click(
    within(screen.getByRole('dialog')).getByRole('button', {
      name: 'Galatasaray · Turkey',
    }),
  )
  await act(() => vi.advanceTimersByTimeAsync(0))
  expect(load).toHaveBeenCalledTimes(1)
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

it('ignores a late obsolete response after a newer query has completed', async () => {
  let resolveOld: (response: Response) => void = () => undefined
  const fetcher = vi.fn().mockImplementation((path: string) =>
    path.includes('Gala')
      ? new Promise<Response>((resolve) => {
          resolveOld = resolve
        })
      : Promise.resolve(
          new Response(
            JSON.stringify({
              teams: [{ id: 646, name: 'Fenerbahçe', country: 'Turkey' }],
            }),
          ),
        ),
  )
  vi.stubGlobal('fetch', fetcher)
  const { input } = setup()
  fireEvent.change(input, { target: { value: 'Gala' } })
  await act(() => vi.advanceTimersByTimeAsync(600))
  fireEvent.change(input, { target: { value: 'Fener' } })
  await act(() => vi.advanceTimersByTimeAsync(600))
  expect(
    screen.getByRole('button', { name: 'Fenerbahçe · Turkey' }),
  ).toBeInTheDocument()
  await act(async () => {
    resolveOld(new Response(JSON.stringify(teams)))
    await vi.advanceTimersByTimeAsync(0)
  })
  expect(
    screen.queryByRole('button', { name: 'Galatasaray · Turkey' }),
  ).not.toBeInTheDocument()
  expect(
    screen.getByRole('button', { name: 'Fenerbahçe · Turkey' }),
  ).toBeInTheDocument()
})
