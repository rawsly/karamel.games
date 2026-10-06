import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { PlayerSearch } from './PlayerSearch'
import { parsePlayerSearch } from './squads'
afterEach(() => vi.unstubAllGlobals())
const body = (page = 1, hasMore = false, name = 'Alex Example') => ({
  provider: 'API-Football',
  cached: true,
  fetchedAt: '2026-10-06T10:00:00Z',
  page,
  hasMore,
  players: [{ id: page, name, number: null, position: '' }],
})
const response = (data: unknown) => new Response(JSON.stringify(data))
const setup = () =>
  render(
    <PlayerSearch
      language="en"
      renderPlayers={(players) => (
        <ul>
          {players.map((p) => (
            <li key={p.id}>{p.name}</li>
          ))}
        </ul>
      )}
    />,
  )
it('only searches on submission and explicitly loads the next page', async () => {
  const fetcher = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(response(body(1, true)))
    .mockResolvedValueOnce(response(body(2, false, 'Another Example')))
  vi.stubGlobal('fetch', fetcher)
  setup()
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Exam' } })
  expect(fetcher).not.toHaveBeenCalled()
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Search players' }))
    await Promise.resolve()
  })
  expect(screen.getByText('Alex Example')).toBeVisible()
  expect(fetcher).toHaveBeenCalledTimes(1)
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Load more players' }))
    await Promise.resolve()
  })
  expect(screen.getByText('Alex Example')).toBeVisible()
  expect(screen.getByText('Another Example')).toBeVisible()
  expect(fetcher.mock.calls[1][0]).toContain('page=2')
  expect(screen.queryByRole('button', { name: 'Load more players' })).toBeNull()
})
it('aborts edited and closed searches, ignoring late replies', async () => {
  let resolve!: (value: Response) => void
  const fetcher = vi.fn<typeof fetch>().mockImplementation(
    () =>
      new Promise<Response>((done) => {
        resolve = done
      }),
  )
  vi.stubGlobal('fetch', fetcher)
  const view = setup()
  fireEvent.change(screen.getByRole('searchbox'), {
    target: { value: 'Example' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Search players' }))
  const first = fetcher.mock.calls[0][1]!.signal as AbortSignal
  fireEvent.change(screen.getByRole('searchbox'), {
    target: { value: 'Other' },
  })
  expect(first.aborted).toBe(true)
  await act(async () => {
    resolve(response(body()))
    await Promise.resolve()
  })
  expect(screen.queryByText('Alex Example')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Search players' }))
  const second = fetcher.mock.calls[1][1]!.signal as AbortSignal
  view.unmount()
  expect(second.aborted).toBe(true)
})
it('shows quota errors and accepts an explicit retry', async () => {
  const fetcher = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(new Response('{}', { status: 429 }))
    .mockResolvedValueOnce(response(body()))
  vi.stubGlobal('fetch', fetcher)
  setup()
  fireEvent.change(screen.getByRole('searchbox'), {
    target: { value: 'Example' },
  })
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Search players' }))
    await Promise.resolve()
  })
  expect(screen.getByRole('alert')).toHaveTextContent('Request limit reached')
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Search players' }))
    await Promise.resolve()
  })
  expect(screen.queryByRole('alert')).toBeNull()
  expect(screen.getByText('Alex Example')).toBeVisible()
})
it('rejects malformed metadata and duplicate player identities', () => {
  for (const invalid of [
    { ...body(), page: 0 },
    { ...body(), hasMore: 'true' },
    { ...body(), fetchedAt: 'invalid' },
    { ...body(), players: [...body().players, ...body().players] },
    { ...body(), players: [{ id: 1, name: 'Bad', number: 200, position: '' }] },
  ])
    expect(() => parsePlayerSearch(invalid)).toThrow()
})
