import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { StrictMode } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { RecordPlayerPage } from './RecordPlayerPage'
import { RECORDS } from './records'

const playMock = vi.fn<() => Promise<void>>()
const pauseMock = vi.fn()
afterEach(() => vi.unstubAllGlobals())
beforeEach(() => {
  playMock.mockReset().mockResolvedValue(undefined)
  pauseMock.mockReset()
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(playMock)
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(pauseMock)
  vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {})
})
function setup(language: 'en' | 'tr' = 'en') {
  return render(
    <StrictMode>
      <MemoryRouter>
        <RecordPlayerPage language={language} />
      </MemoryRouter>
    </StrictMode>,
  )
}
it('opens a full-screen workspace without autoplay and restores focus on Escape', async () => {
  setup()
  const record = screen.getByRole('button', { name: /Open The Entertainer/i })
  await userEvent.click(record)
  expect(screen.getByRole('dialog', { name: 'Record player' })).toBeVisible()
  expect(playMock).not.toHaveBeenCalled()
  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(record).toHaveFocus()
})
it('synchronizes spinning with media events, seeks, sets volume and switches records', async () => {
  const { container } = setup()
  await userEvent.click(
    screen.getByRole('button', { name: /Open The Entertainer/i }),
  )
  const audio = container.querySelector('audio')!
  await userEvent.click(screen.getByRole('button', { name: 'Play' }))
  expect(playMock).toHaveBeenCalled()
  fireEvent.playing(audio)
  expect(screen.getByRole('button', { name: 'Pause' })).toBeVisible()
  Object.defineProperty(audio, 'duration', { value: 234, configurable: true })
  fireEvent.loadedMetadata(audio)
  fireEvent.change(screen.getByRole('slider', { name: 'Seek' }), {
    target: { value: '50' },
  })
  expect(audio.currentTime).toBe(50)
  fireEvent.change(screen.getByRole('slider', { name: 'Volume' }), {
    target: { value: '0.3' },
  })
  expect(audio.volume).toBe(0.3)
  await userEvent.click(screen.getByRole('button', { name: 'Next record' }))
  expect(audio.getAttribute('src')).toContain('maple-leaf-rag')
  expect(
    within(screen.getByRole('dialog')).getByRole('heading', {
      name: 'Maple Leaf Rag',
    }),
  ).toBeVisible()
})
it('reports rejected playback and media errors with a retry control', async () => {
  playMock.mockRejectedValue(new Error('blocked'))
  const { container } = setup()
  await userEvent.click(
    screen.getByRole('button', { name: /Open The Entertainer/i }),
  )
  await userEvent.click(screen.getByRole('button', { name: 'Play' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('could not')
  fireEvent.error(container.querySelector('audio')!)
  expect(screen.getByRole('button', { name: 'Retry playback' })).toBeVisible()
})
it('advances at the end and repeats when enabled', async () => {
  const { container } = setup()
  await userEvent.click(
    screen.getByRole('button', { name: /Open The Entertainer/i }),
  )
  const audio = container.querySelector('audio')!
  fireEvent.ended(audio)
  expect(audio.getAttribute('src')).toContain('maple-leaf-rag')
  await userEvent.click(screen.getByRole('button', { name: 'Loop record' }))
  expect(audio.loop).toBe(true)
})

it('marks only the selected record in the listening queue', async () => {
  const { container } = setup()
  await userEvent.click(
    screen.getByRole('button', { name: 'Open The Entertainer' }),
  )
  expect(
    container.querySelectorAll('.record-queue button[aria-current="true"]'),
  ).toHaveLength(1)
  await userEvent.click(
    screen.getByRole('button', { name: 'Select Maple Leaf Rag' }),
  )
  expect(
    screen.getByRole('button', { name: 'Select Maple Leaf Rag' }),
  ).toHaveAttribute('aria-current', 'true')
  expect(
    screen.getByRole('button', { name: 'Select The Entertainer' }),
  ).not.toHaveAttribute('aria-current')
})
it('localizes player controls and pauses on close', async () => {
  setup('tr')
  await userEvent.click(
    screen.getByRole('button', { name: /The Entertainer.*aç/i }),
  )
  expect(screen.getByRole('button', { name: 'Çal' })).toBeVisible()
  await userEvent.click(screen.getByRole('button', { name: 'Koleksiyona dön' }))
  expect(pauseMock).toHaveBeenCalled()
})

it('ignores a rejected play request from the previous record', async () => {
  let rejectOld!: (reason: Error) => void
  playMock.mockImplementationOnce(
    () =>
      new Promise<void>((_, reject) => {
        rejectOld = reject
      }),
  )
  setup()
  await userEvent.click(
    screen.getByRole('button', { name: 'Open The Entertainer' }),
  )
  await userEvent.click(screen.getByRole('button', { name: 'Play' }))
  await userEvent.click(screen.getByRole('button', { name: 'Next record' }))
  await act(async () => {
    rejectOld(new Error('old request interrupted'))
    await Promise.resolve()
  })
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  expect(
    within(screen.getByRole('dialog')).getByRole('heading', {
      name: 'Maple Leaf Rag',
    }),
  ).toBeVisible()
})

it('releases audio on navigation and keeps source set under StrictMode', async () => {
  const { unmount, container } = setup()
  await userEvent.click(
    screen.getByRole('button', { name: 'Open The Entertainer' }),
  )
  const audio = container.querySelector('audio')!
  expect(audio.getAttribute('src')).toContain('the-entertainer')
  unmount()
  expect(audio.getAttribute('src')).toBeNull()
  expect(pauseMock).toHaveBeenCalled()
})

it('shows twenty curated records and no native fullscreen button', async () => {
  setup()
  expect(RECORDS).toHaveLength(20)
  expect(screen.getAllByRole('button', { name: /^Open / })).toHaveLength(20)
  await userEvent.click(
    screen.getByRole('button', { name: 'Open The Entertainer' }),
  )
  expect(
    screen.queryByRole('button', { name: /fullscreen/i }),
  ).not.toBeInTheDocument()
})

it('supports playback, record, volume and search shortcuts without hijacking controls', async () => {
  const { container } = setup()
  await userEvent.click(
    screen.getByRole('button', { name: 'Open The Entertainer' }),
  )
  const dialog = screen.getByRole('dialog')
  fireEvent.keyDown(dialog, { key: ' ', code: 'Space' })
  expect(playMock).toHaveBeenCalledTimes(1)
  fireEvent.keyDown(dialog, { key: 'ArrowRight' })
  expect(container.querySelector('audio')!.getAttribute('src')).toContain(
    'maple-leaf-rag',
  )
  fireEvent.keyDown(dialog, { key: 'ArrowUp' })
  expect(container.querySelector('audio')!.volume).toBeCloseTo(0.75)
  fireEvent.keyDown(dialog, { key: 'ArrowDown', ctrlKey: true })
  expect(container.querySelector('audio')!.volume).toBeCloseTo(0.75)
  fireEvent.keyDown(screen.getByRole('slider', { name: 'Volume' }), {
    key: 'ArrowRight',
  })
  expect(container.querySelector('audio')!.getAttribute('src')).toContain(
    'maple-leaf-rag',
  )
  fireEvent.keyDown(dialog, { key: '/' })
  const search = within(dialog).getByRole('searchbox', {
    name: 'Search records',
  })
  expect(search).toHaveFocus()
  await userEvent.type(search, 'Maple')
  expect(
    within(dialog).queryByRole('button', { name: 'Select AcidJazz' }),
  ).not.toBeInTheDocument()
  expect(
    within(dialog).getByRole('button', { name: 'Select Maple Leaf Rag' }),
  ).toBeVisible()
  expect(
    within(dialog).getByRole('region', { name: 'Keyboard shortcuts' }),
  ).toBeVisible()
})

it('imports private audio files and releases their object URLs on removal and unmount', async () => {
  const createUrl = vi
    .fn()
    .mockReturnValueOnce('blob:private-first')
    .mockReturnValueOnce('blob:private-second')
  const revokeUrl = vi.fn()
  vi.stubGlobal(
    'URL',
    class extends URL {
      static createObjectURL = createUrl
      static revokeObjectURL = revokeUrl
    },
  )
  const { container, unmount } = setup()
  const input = screen.getByLabelText('Add local audio files')
  await userEvent.upload(input, [
    new File(['audio'], 'My song.mp3', { type: 'audio/mpeg' }),
    new File(['audio'], 'Another.ogg', { type: 'audio/ogg' }),
  ])
  await userEvent.click(screen.getByRole('button', { name: 'Open My song' }))
  expect(container.querySelector('audio')!.getAttribute('src')).toBe(
    'blob:private-first',
  )
  expect(
    within(screen.getByRole('dialog')).getByText(/Not uploaded or shared/),
  ).toBeVisible()
  await userEvent.click(
    screen.getByRole('button', { name: 'Back to collection' }),
  )
  await userEvent.click(screen.getByRole('button', { name: 'Remove My song' }))
  expect(revokeUrl).toHaveBeenCalledWith('blob:private-first')
  unmount()
  expect(revokeUrl).toHaveBeenCalledWith('blob:private-second')
  vi.unstubAllGlobals()
})

it('rejects non-audio, empty and oversized files without creating object URLs', () => {
  const createUrl = vi.fn()
  vi.stubGlobal(
    'URL',
    class extends URL {
      static createObjectURL = createUrl
      static revokeObjectURL = vi.fn()
    },
  )
  setup()
  const large = new File(['audio'], 'large.mp3', { type: 'audio/mpeg' })
  Object.defineProperty(large, 'size', { value: 101 * 1024 * 1024 })
  fireEvent.change(screen.getByLabelText('Add local audio files'), {
    target: {
      files: [
        new File(['text'], 'notes.txt', { type: 'text/plain' }),
        new File([], 'empty.mp3', { type: 'audio/mpeg' }),
        large,
      ],
    },
  })
  expect(createUrl).not.toHaveBeenCalled()
  expect(screen.getByRole('status')).toHaveTextContent('3 skipped')
})

it('offers Loop and Shuffle toggles, remembers history and lets loop take priority', async () => {
  vi.spyOn(Math, 'random').mockReturnValue(0.99)
  const { container } = setup()
  await userEvent.click(
    screen.getByRole('button', { name: 'Open The Entertainer' }),
  )
  const audio = container.querySelector('audio')!
  const shuffle = screen.getByRole('button', { name: 'Shuffle records' })
  const loop = screen.getByRole('button', { name: 'Loop record' })
  expect(loop).toHaveTextContent('')
  expect(shuffle).toHaveTextContent('')
  expect(shuffle).toHaveAttribute('aria-pressed', 'false')
  await userEvent.click(shuffle)
  await userEvent.click(screen.getByRole('button', { name: 'Next record' }))
  expect(audio.getAttribute('src')).toContain('off-to-osaka')
  await userEvent.click(screen.getByRole('button', { name: 'Previous record' }))
  expect(audio.getAttribute('src')).toContain('the-entertainer')
  await userEvent.click(loop)
  expect(loop).toHaveAttribute('aria-pressed', 'true')
  expect(audio.loop).toBe(true)
  fireEvent.ended(audio)
  expect(audio.getAttribute('src')).toContain('the-entertainer')
  await userEvent.click(loop)
  fireEvent.ended(audio)
  expect(audio.getAttribute('src')).toContain('off-to-osaka')
})
